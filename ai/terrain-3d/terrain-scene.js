/**
 * Three.js 3D 国家立体地形渲染引擎 (terrain-scene.js)
 * - 精准国界裁切 3D 高程网格 + 立体地质底座侧壁 + 封底（博物馆级浮雕沙盘）
 * - 1024x1024 动态高分辨率贴图（经典分层设色 / 博物馆白模 / 暗夜等高线）
 * - 贴合地形的 3D 河流丝带、可选等高线、可调太阳光影与实时垂直倍率（1x~35x 丝滑无重构更新）
 * - 阻尼轨道/平移/缩放相机 + 聚焦飞行动画 + 射线海拔探针 + 3D 地形剖面光带
 */
window.TerrainScene = (() => {
  const BASE_DEPTH = 0.34;
  const TEX_SIZE = 1536;

  // Color ramp helpers
  function lerp(a, b, t) { return a + (b - a) * t; }
  function lerpColor(c1, c2, t) {
    return [
      Math.round(lerp(c1[0], c2[0], t)),
      Math.round(lerp(c1[1], c2[1], t)),
      Math.round(lerp(c1[2], c2[2], t))
    ];
  }

  // Hypsometric elevation palette (normalized by adaptive relief curve)
  const HYPSO_STOPS = [
    [0.00, [36, 118, 86]],    // fertile alluvial delta / plain
    [0.05, [76, 148, 92]],    // low plain
    [0.14, [138, 174, 102]],  // rolling foothills
    [0.28, [196, 184, 118]],  // uplands / plateau
    [0.46, [194, 144, 92]],   // low mountains
    [0.66, [156, 102, 74]],   // steep mountain ridges
    [0.84, [134, 126, 122]],  // alpine rock
    [1.00, [242, 246, 250]]   // snow peaks
  ];

  const NIGHT_STOPS = [
    [0.00, [14, 28, 42]],
    [0.18, [19, 44, 62]],
    [0.42, [27, 68, 88]],
    [0.68, [48, 98, 118]],
    [0.88, [96, 154, 174]],
    [1.00, [196, 236, 248]]
  ];

  function sampleRamp(stops, t) {
    const clamped = Math.max(0, Math.min(1, t));
    for (let i = 0; i < stops.length - 1; i++) {
      const [t0, c0] = stops[i];
      const [t1, c1] = stops[i + 1];
      if (clamped >= t0 && clamped <= t1) {
        return lerpColor(c0, c1, (clamped - t0) / (t1 - t0 + 1e-9));
      }
    }
    return stops[stops.length - 1][1];
  }

  function createCanvas25DFallbackController(container, callbacks = {}) {
    const canvas = document.createElement('canvas');
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.appendChild(canvas);
    const ctx = canvas.getContext('2d');

    let currentData = null;
    let currentStyle = 'hypsometric';
    let showRivers = true;
    let showContours = true;
    let currentExag = 12;
    let activeProfile = null;
    let rotY = 0.36;
    let tilt = 0.62;
    let zoom = 1.0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(container.clientWidth * dpr));
      canvas.height = Math.max(1, Math.floor(container.clientHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }
    window.addEventListener('resize', resize);

    function project3D(x, y, z) {
      const w = container.clientWidth;
      const h = container.clientHeight;
      const scale = (Math.min(w, h) * 0.082) * zoom;
      const cosR = Math.cos(rotY), sinR = Math.sin(rotY);
      const rx = x * cosR - z * sinR;
      const rz = x * sinR + z * cosR;
      const sy = rz * Math.sin(tilt) - y * Math.cos(tilt);
      return { x: w * 0.5 + rx * scale, y: h * 0.52 + sy * scale, depth: (rz + 10) / 20 };
    }

    function elevToY(elev) {
      if (!currentData) return 0;
      return (Math.max(-250, elev) / 1000 / currentData.proj.kmPerUnit) * currentExag;
    }

    function draw() {
      const w = container.clientWidth;
      const h = container.clientHeight;
      ctx.clearRect(0, 0, w, h);
      if (!currentData) return;

      const N = 84;
      const { spanX, spanZ } = currentData.proj;
      const maxE = Math.max(250, currentData.stats.maxElev);
      const minE = Math.max(0, currentData.stats.minElev);
      const rangeE = Math.max(150, maxE - minE);

      // Painter's order scanlines from back to front
      const cells = [];
      for (let iz = 0; iz < N; iz++) {
        const v = (iz + 0.5) / N;
        for (let ix = 0; ix < N; ix++) {
          const u = (ix + 0.5) / N;
          const [lon, lat] = currentData.proj.uvToLonLat(u, v);
          if (!currentData.isInsideMask(lon, lat)) continue;
          const elev = currentData.sampleElevation(lon, lat);
          const x = (u - 0.5) * spanX;
          const z = (v - 0.5) * spanZ;
          const p = project3D(x, elevToY(elev), z);
          cells.push({ ix, iz, u, v, x, z, elev, depth: p.depth });
        }
      }
      cells.sort((a, b) => a.depth - b.depth);

      const dx = spanX / N;
      const dz = spanZ / N;
      for (const c of cells) {
        const norm = Math.pow(Math.max(0, (c.elev - minE) / rangeE), 0.72);
        const col = currentStyle === 'plaster'
          ? [226 + norm * 24, 223 + norm * 23, 217 + norm * 22]
          : currentStyle === 'night'
          ? sampleRamp(NIGHT_STOPS, norm)
          : sampleRamp(HYPSO_STOPS, norm);
        const yTop = elevToY(c.elev);
        const p0 = project3D(c.x - dx * 0.55, yTop, c.z - dz * 0.55);
        const p1 = project3D(c.x + dx * 0.55, yTop, c.z - dz * 0.55);
        const p2 = project3D(c.x + dx * 0.55, yTop, c.z + dz * 0.55);
        const p3 = project3D(c.x - dx * 0.55, yTop, c.z + dz * 0.55);

        ctx.fillStyle = `rgb(${Math.round(col[0])},${Math.round(col[1])},${Math.round(col[2])})`;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p3.x, p3.y);
        ctx.closePath();
        ctx.fill();
      }

      if (showRivers && currentData.rivers) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (const r of currentData.rivers) {
          if (!r.coords || r.coords.length < 2) continue;
          ctx.beginPath();
          r.coords.forEach(([lon, lat], i) => {
            const [x, z] = currentData.proj.lonLatToXZ(lon, lat);
            const p = project3D(x, elevToY(currentData.sampleElevation(lon, lat)) + 0.02, z);
            if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
          });
          ctx.strokeStyle = currentStyle === 'plaster' ? '#3b82f6' : '#5ac8fa';
          ctx.lineWidth = r.rank === 1 ? 2.4 : 1.3;
          ctx.stroke();
        }
        ctx.restore();
      }

      if (activeProfile && activeProfile.length >= 2) {
        ctx.save();
        ctx.beginPath();
        activeProfile.forEach((s, i) => {
          const [x, z] = currentData.proj.lonLatToXZ(s.lon, s.lat);
          const p = project3D(x, elevToY(s.elev) + 0.04, z);
          if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
        });
        ctx.strokeStyle = '#f5b971';
        ctx.lineWidth = 2.6;
        ctx.stroke();
        ctx.restore();
      }

      if (callbacks.onRender) callbacks.onRender();
    }

    let dragging = false, lx = 0, ly = 0;
    canvas.addEventListener('pointerdown', (e) => { dragging = true; lx = e.clientX; ly = e.clientY; });
    window.addEventListener('pointerup', () => { dragging = false; });
    canvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      rotY += (e.clientX - lx) * 0.008;
      tilt = Math.max(0.25, Math.min(1.45, tilt + (e.clientY - ly) * 0.006));
      lx = e.clientX; ly = e.clientY;
      draw();
    });
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      zoom = Math.max(0.5, Math.min(2.6, zoom * (e.deltaY > 0 ? 0.92 : 1.08)));
      draw();
    }, { passive: false });

    resize();
    return {
      setCountryData(data, exag) { currentData = data; currentExag = exag ?? data.defaultExag ?? 12; draw(); },
      setExaggeration(exag) { currentExag = exag; draw(); },
      setStyle(s) { currentStyle = s; draw(); },
      setLayerVisibility(v) { if (typeof v.rivers === 'boolean') showRivers = v.rivers; if (typeof v.contours === 'boolean') showContours = v.contours; draw(); },
      setSun() { draw(); },
      setTheme() { draw(); },
      setCameraPreset(p) { rotY = p === 'east' ? 1.4 : p === 'top' ? 0 : 0.36; tilt = p === 'top' ? 1.42 : p === 'low' ? 0.35 : 0.62; zoom = 1.0; draw(); },
      flyToLonLat() { zoom = Math.min(1.65, zoom * 1.2); draw(); },
      drawProfileRibbon(s) { activeProfile = s; draw(); },
      clearProfile() { activeProfile = null; draw(); },
      setBeaconAt() {},
      projectLonLatToScreen(lon, lat, elev, yOffset = 0.12) {
        if (!currentData) return null;
        const [x, z] = currentData.proj.lonLatToXZ(lon, lat);
        return project3D(x, elevToY(elev) + yOffset, z);
      },
      computeKmPer100Px() {
        if (!currentData) return 100;
        const scale = Math.min(container.clientWidth, container.clientHeight) * 0.082 * zoom;
        return (100 / Math.max(1, scale)) * currentData.proj.kmPerUnit;
      },
      destroy() { window.removeEventListener('resize', resize); }
    };
  }

  function createController(container, callbacks = {}) {
    const THREE = window.THREE;
    const scene = new THREE.Scene();

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (err) {
      console.warn('[terrain-3d] WebGL unavailable, falling back to Canvas 2.5D renderer:', err);
      return createCanvas25DFallbackController(container, callbacks);
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    container.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(
      38,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.05,
      120
    );

    // Lighting rig
    const hemiLight = new THREE.HemisphereLight(0xdcebff, 0x262b38, 0.72);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff4e0, 1.85);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 42;
    sunLight.shadow.camera.left = -9.5;
    sunLight.shadow.camera.right = 9.5;
    sunLight.shadow.camera.top = 9.5;
    sunLight.shadow.camera.bottom = -9.5;
    sunLight.shadow.bias = -0.0006;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x7aa8ff, 0.42);
    rimLight.position.set(-10, 6, -9);
    scene.add(rimLight);

    // Pedestal / Architectural compass grid
    const pedestalGroup = new THREE.Group();
    scene.add(pedestalGroup);

    const floorGeo = new THREE.PlaneGeometry(42, 42);
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.34 });
    const shadowFloor = new THREE.Mesh(floorGeo, floorMat);
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.y = -BASE_DEPTH - 0.015;
    shadowFloor.receiveShadow = true;
    pedestalGroup.add(shadowFloor);

    // Compass rings + subtle architectural grid
    const gridHelper = new THREE.GridHelper(18, 24, 0x3b4860, 0x1e2534);
    gridHelper.position.y = -BASE_DEPTH - 0.01;
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = 0.35;
    pedestalGroup.add(gridHelper);

    const compassRingGeo = new THREE.RingGeometry(6.35, 6.40, 128);
    const compassRingMat = new THREE.MeshBasicMaterial({
      color: 0x5d7294,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.25
    });
    const compassRing = new THREE.Mesh(compassRingGeo, compassRingMat);
    compassRing.rotation.x = -Math.PI / 2;
    compassRing.position.y = -BASE_DEPTH - 0.008;
    pedestalGroup.add(compassRing);

    // North arrow indicator on pedestal
    const northShape = new THREE.Shape();
    northShape.moveTo(0, 0.32);
    northShape.lineTo(-0.14, 0);
    northShape.lineTo(0, 0.08);
    northShape.lineTo(0.14, 0);
    northShape.closePath();
    const northMesh = new THREE.Mesh(
      new THREE.ShapeGeometry(northShape),
      new THREE.MeshBasicMaterial({ color: 0xf5b971, side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
    );
    northMesh.rotation.x = -Math.PI / 2;
    northMesh.position.set(0, -BASE_DEPTH - 0.005, -6.58);
    pedestalGroup.add(northMesh);

    // Country root group & overlays
    const countryGroup = new THREE.Group();
    scene.add(countryGroup);

    const profileGroup = new THREE.Group();
    scene.add(profileGroup);

    // State
    let currentData = null;
    let currentStyle = 'hypsometric'; // 'hypsometric' | 'plaster' | 'night'
    let showRivers = true;
    let showContours = true;
    let showPedestal = true;
    let currentExag = 12;
    let sunAzimuthDeg = 315;
    let sunElevationDeg = 34;

    let topMesh = null;
    let skirtMesh = null;
    let bottomMesh = null;
    let riverGroup = null;
    let surfaceTexture = null;
    let hoverBeacon = null;

    // Vertex index caches for ultra-fast in-place vertical exaggeration updates
    let topVertElevs = null;   // Float32Array
    let skirtTopRefs = null;   // Array<{ skirtIdx, elev }>
    let riverLineRefs = [];    // Array<{ line, coords, elevs }>

    // Smooth damped spherical camera controller
    const camState = {
      target: new THREE.Vector3(0, 0, 0),
      goalTarget: new THREE.Vector3(0, 0, 0),
      radius: 13.8,
      goalRadius: 13.8,
      theta: 0.42,      // azimuth
      goalTheta: 0.42,
      phi: 0.92,        // polar from +Y
      goalPhi: 0.92
    };

    function updateSun() {
      const az = (sunAzimuthDeg * Math.PI) / 180;
      const el = (sunElevationDeg * Math.PI) / 180;
      const dist = 18;
      sunLight.position.set(
        Math.sin(az) * Math.cos(el) * dist,
        Math.sin(el) * dist,
        Math.cos(az) * Math.cos(el) * dist
      );
    }
    updateSun();

    function elevToWorldY(elevMeters, exag = currentExag) {
      if (!currentData) return 0;
      const clamped = Math.max(-250, elevMeters);
      return (clamped / 1000 / currentData.proj.kmPerUnit) * exag;
    }

    // ---- Surface Canvas Texture Builder (1024x1024) ----
    function buildSurfaceCanvasTexture(data) {
      const canvas = document.createElement('canvas');
      canvas.width = TEX_SIZE;
      canvas.height = TEX_SIZE;
      const ctx = canvas.getContext('2d');
      const img = ctx.createImageData(TEX_SIZE, TEX_SIZE);
      const out = img.data;

      const gridRes = data.gridRes;
      const stride = gridRes + 1;
      const dem = data.demGrid;
      const maxE = Math.max(250, data.stats.maxElev);
      const minE = Math.max(0, data.stats.minElev);
      const rangeE = Math.max(150, maxE - minE);

      // Adaptive contour interval in meters
      const contourStep =
        maxE > 5000 ? 600 : maxE > 2500 ? 350 : maxE > 1200 ? 200 : maxE > 500 ? 100 : 50;

      // Directional micro-hillshade vector (NW key light)
      const lx = -0.58, ly = 0.56, lz = 0.59;
      const cellMetersX = (data.proj.paddedWidthKm * 1000) / TEX_SIZE;
      const cellMetersZ = (data.proj.paddedHeightKm * 1000) / TEX_SIZE;

      function sampleDemBilinear(u, v) {
        const fx = u * gridRes;
        const fz = v * gridRes;
        const x0 = Math.min(gridRes - 1, Math.max(0, Math.floor(fx)));
        const z0 = Math.min(gridRes - 1, Math.max(0, Math.floor(fz)));
        const tx = fx - x0;
        const tz = fz - z0;
        const e00 = dem[z0 * stride + x0];
        const e10 = dem[z0 * stride + x0 + 1];
        const e01 = dem[(z0 + 1) * stride + x0];
        const e11 = dem[(z0 + 1) * stride + x0 + 1];
        return (e00 * (1 - tx) + e10 * tx) * (1 - tz) + (e01 * (1 - tx) + e11 * tx) * tz;
      }

      // Pre-sample elevation buffer for crisp gradients & contour lines
      const elevBuf = new Float32Array(TEX_SIZE * TEX_SIZE);
      for (let y = 0; y < TEX_SIZE; y++) {
        const v = y / (TEX_SIZE - 1);
        for (let x = 0; x < TEX_SIZE; x++) {
          const u = x / (TEX_SIZE - 1);
          elevBuf[y * TEX_SIZE + x] = sampleDemBilinear(u, v);
        }
      }

      const shadeScale = Math.min(8, Math.max(2.2, 4200 / rangeE));

      for (let y = 0; y < TEX_SIZE; y++) {
        const yUp = Math.max(0, y - 1);
        const yDn = Math.min(TEX_SIZE - 1, y + 1);
        for (let x = 0; x < TEX_SIZE; x++) {
          const xLt = Math.max(0, x - 1);
          const xRt = Math.min(TEX_SIZE - 1, x + 1);
          const idx = y * TEX_SIZE + x;
          const e = elevBuf[idx];

          // Perceptual power-curve normalization so plains & hills stay rich alongside tall peaks
          const normLin = Math.max(0, (e - minE) / rangeE);
          const norm = Math.pow(normLin, 0.72);

          // Micro hillshade
          const dzdx = ((elevBuf[y * TEX_SIZE + xRt] - elevBuf[y * TEX_SIZE + xLt]) / (2 * cellMetersX)) * shadeScale;
          const dzdy = ((elevBuf[yDn * TEX_SIZE + x] - elevBuf[yUp * TEX_SIZE + x]) / (2 * cellMetersZ)) * shadeScale;
          const invLen = 1 / Math.sqrt(dzdx * dzdx + dzdy * dzdy + 1);
          const nx = -dzdx * invLen;
          const ny = 1 * invLen;
          const nz = -dzdy * invLen;
          const ndotl = Math.max(0, nx * lx + ny * ly + nz * lz);
          const shade = 0.76 + ndotl * 0.36;

          let r, g, b;
          if (currentStyle === 'plaster') {
            const base = 224 + norm * 24;
            const s = 0.80 + ndotl * 0.28;
            r = Math.min(255, base * s);
            g = Math.min(255, (base - 3) * s);
            b = Math.min(255, (base - 9) * s);
          } else if (currentStyle === 'night') {
            const c = sampleRamp(NIGHT_STOPS, norm);
            r = c[0] * (0.78 + ndotl * 0.36);
            g = c[1] * (0.78 + ndotl * 0.36);
            b = c[2] * (0.78 + ndotl * 0.36);
          } else {
            const c = sampleRamp(HYPSO_STOPS, norm);
            r = Math.min(255, c[0] * shade);
            g = Math.min(255, c[1] * shade);
            b = Math.min(255, c[2] * shade);
          }

          // Contour line detection (band crossing between neighbors)
          if (showContours && e > 15) {
            const band = Math.floor(e / contourStep);
            const bRight = Math.floor(elevBuf[y * TEX_SIZE + xRt] / contourStep);
            const bDown = Math.floor(elevBuf[yDn * TEX_SIZE + x] / contourStep);
            if (band !== bRight || band !== bDown) {
              const isMajor = band % 3 === 0;
              if (currentStyle === 'night') {
                const mix = isMajor ? 0.62 : 0.30;
                r = lerp(r, 94, mix);
                g = lerp(g, 234, mix);
                b = lerp(b, 212, mix);
              } else if (currentStyle === 'plaster') {
                const mix = isMajor ? 0.32 : 0.16;
                r = lerp(r, 128, mix);
                g = lerp(g, 114, mix);
                b = lerp(b, 92, mix);
              } else {
                const mix = isMajor ? 0.26 : 0.12;
                r = lerp(r, 38, mix);
                g = lerp(g, 32, mix);
                b = lerp(b, 26, mix);
              }
            }
          }

          const p = idx * 4;
          out[p] = r;
          out[p + 1] = g;
          out[p + 2] = b;
          out[p + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);

      // Draw draped rivers directly onto high-res texture (hugs terrain valleys with zero parallax doubling)
      if (showRivers && data.rivers && data.rivers.length > 0) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (const river of data.rivers) {
          if (!river.coords || river.coords.length < 2) continue;
          const isMajor = river.rank === 1;
          const pts = river.coords.map(([lon, lat]) => {
            const [u, v] = data.proj.lonLatToUV(lon, lat);
            return [u * (TEX_SIZE - 1), v * (TEX_SIZE - 1)];
          });

          ctx.beginPath();
          ctx.moveTo(pts[0][0], pts[0][1]);
          if (pts.length === 2) {
            ctx.lineTo(pts[1][0], pts[1][1]);
          } else {
            // Smooth quadratic midpoint curve for natural winding rivers
            for (let i = 1; i < pts.length - 1; i++) {
              const mx = (pts[i][0] + pts[i + 1][0]) * 0.5;
              const my = (pts[i][1] + pts[i + 1][1]) * 0.5;
              ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
            }
            const last = pts[pts.length - 1];
            ctx.lineTo(last[0], last[1]);
          }

          // Subtle riverbed bank shadow/halo
          ctx.strokeStyle =
            currentStyle === 'night'
              ? 'rgba(56, 189, 248, 0.32)'
              : currentStyle === 'plaster'
              ? 'rgba(37, 99, 235, 0.22)'
              : 'rgba(16, 78, 138, 0.38)';
          ctx.lineWidth = isMajor ? 5.6 : 3.2;
          ctx.stroke();

          // Luminous river core
          ctx.strokeStyle =
            currentStyle === 'night'
              ? 'rgba(125, 228, 255, 0.92)'
              : currentStyle === 'plaster'
              ? 'rgba(59, 130, 246, 0.85)'
              : 'rgba(84, 186, 246, 0.96)';
          ctx.lineWidth = isMajor ? 2.8 : 1.6;
          ctx.stroke();
        }
        ctx.restore();
      }

      // Draw crisp national border highlight along polygon outline
      ctx.save();
      ctx.strokeStyle =
        currentStyle === 'night'
          ? 'rgba(94, 234, 212, 0.55)'
          : currentStyle === 'plaster'
          ? 'rgba(120, 110, 96, 0.42)'
          : 'rgba(255, 248, 232, 0.45)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      for (const ring of data.polygons) {
        for (let i = 0; i < ring.length; i++) {
          const [u, v] = data.proj.lonLatToUV(ring[i][0], ring[i][1]);
          const px = u * (TEX_SIZE - 1);
          const py = v * (TEX_SIZE - 1);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
      }
      ctx.stroke();
      ctx.restore();

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      tex.needsUpdate = true;
      return tex;
    }

    function disposeGroup(group) {
      while (group.children.length > 0) {
        const obj = group.children[0];
        group.remove(obj);
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
        if (obj.children && obj.children.length > 0) disposeGroup(obj);
      }
    }

    // ---- Build 3D Country Cutout + Skirt + Base + 3D River Ribbons ----
    function setCountryData(data, initialExag) {
      disposeGroup(countryGroup);
      clearProfile();
      if (surfaceTexture) {
        surfaceTexture.dispose();
        surfaceTexture = null;
      }

      currentData = data;
      currentExag = initialExag ?? data.defaultExag ?? 12;

      const N = data.gridRes;
      const stride = N + 1;
      const { spanX, spanZ } = data.proj;
      const maskObj = data.maskObj;
      const dem = data.demGrid;

      // Determine inside cells (N x N)
      const cellInside = new Uint8Array(N * N);
      for (let cz = 0; cz < N; cz++) {
        const v = (cz + 0.5) / N;
        const my = Math.min(maskObj.size - 1, Math.round(v * (maskObj.size - 1)));
        for (let cx = 0; cx < N; cx++) {
          const u = (cx + 0.5) / N;
          const mx = Math.min(maskObj.size - 1, Math.round(u * (maskObj.size - 1)));
          cellInside[cz * N + cx] = maskObj.mask[my * maskObj.size + mx];
        }
      }

      // Build shared vertex pool for top surface
      const vertMap = new Int32Array(stride * stride).fill(-1);
      const topPositions = [];
      const topUVs = [];
      const topElevList = [];
      const topIndices = [];

      function getTopVertex(ix, iz) {
        const key = iz * stride + ix;
        if (vertMap[key] !== -1) return vertMap[key];
        const u = ix / N;
        const v = iz / N;
        const x = (u - 0.5) * spanX;
        const z = (v - 0.5) * spanZ;
        const elev = dem[key];
        const y = elevToWorldY(elev, currentExag);
        const newIdx = topElevList.length;
        vertMap[key] = newIdx;
        topPositions.push(x, y, z);
        topUVs.push(u, 1 - v); // Three.js CanvasTexture flipY=true
        topElevList.push(elev);
        return newIdx;
      }

      // Skirt geometry arrays (non-indexed quads with sharp outward normals)
      const skirtPositions = [];
      const skirtNormals = [];
      const skirtColors = [];
      skirtTopRefs = [];

      const bottomPositions = [];

      function pushSkirtQuad(ax, az, ae, bx, bz, be, nx, nz) {
        const ay = elevToWorldY(ae, currentExag);
        const by = elevToWorldY(be, currentExag);
        const botY = -BASE_DEPTH;

        // Top color vs deep geological base color
        const topCol = currentStyle === 'plaster' ? [0.84, 0.82, 0.78] : currentStyle === 'night' ? [0.16, 0.25, 0.34] : [0.27, 0.31, 0.37];
        const botCol = currentStyle === 'plaster' ? [0.64, 0.62, 0.58] : [0.09, 0.11, 0.15];

        const baseIdx = skirtPositions.length / 3;
        // Tri 1: A_top, A_bot, B_top
        skirtPositions.push(ax, ay, az, ax, botY, az, bx, by, bz);
        skirtNormals.push(nx, 0, nz, nx, 0, nz, nx, 0, nz);
        skirtColors.push(...topCol, ...botCol, ...topCol);
        skirtTopRefs.push({ idx: baseIdx, elev: ae }, { idx: baseIdx + 2, elev: be });

        // Tri 2: B_top, A_bot, B_bot
        skirtPositions.push(bx, by, bz, ax, botY, az, bx, botY, bz);
        skirtNormals.push(nx, 0, nz, nx, 0, nz, nx, 0, nz);
        skirtColors.push(...topCol, ...botCol, ...botCol);
        skirtTopRefs.push({ idx: baseIdx + 3, elev: be });
      }

      for (let cz = 0; cz < N; cz++) {
        for (let cx = 0; cx < N; cx++) {
          if (!cellInside[cz * N + cx]) continue;

          const v00 = getTopVertex(cx, cz);
          const v10 = getTopVertex(cx + 1, cz);
          const v01 = getTopVertex(cx, cz + 1);
          const v11 = getTopVertex(cx + 1, cz + 1);

          // Top surface triangles (CCW looking from +Y)
          topIndices.push(v00, v01, v10);
          topIndices.push(v10, v01, v11);

          // Underside cap triangles (CW looking from +Y -> faces -Y)
          const x0 = (cx / N - 0.5) * spanX;
          const x1 = ((cx + 1) / N - 0.5) * spanX;
          const z0 = (cz / N - 0.5) * spanZ;
          const z1 = ((cz + 1) / N - 0.5) * spanZ;
          bottomPositions.push(
            x0, -BASE_DEPTH, z0, x1, -BASE_DEPTH, z0, x0, -BASE_DEPTH, z1,
            x1, -BASE_DEPTH, z0, x1, -BASE_DEPTH, z1, x0, -BASE_DEPTH, z1
          );

          // Check 4 neighbors for geological border skirt
          const e00 = dem[cz * stride + cx];
          const e10 = dem[cz * stride + cx + 1];
          const e01 = dem[(cz + 1) * stride + cx];
          const e11 = dem[(cz + 1) * stride + cx + 1];

          // North edge (-Z)
          if (cz === 0 || !cellInside[(cz - 1) * N + cx]) {
            pushSkirtQuad(x1, z0, e10, x0, z0, e00, 0, -1);
          }
          // South edge (+Z)
          if (cz === N - 1 || !cellInside[(cz + 1) * N + cx]) {
            pushSkirtQuad(x0, z1, e01, x1, z1, e11, 0, 1);
          }
          // West edge (-X)
          if (cx === 0 || !cellInside[cz * N + (cx - 1)]) {
            pushSkirtQuad(x0, z0, e00, x0, z1, e01, -1, 0);
          }
          // East edge (+X)
          if (cx === N - 1 || !cellInside[cz * N + (cx + 1)]) {
            pushSkirtQuad(x1, z1, e11, x1, z0, e10, 1, 0);
          }
        }
      }

      topVertElevs = new Float32Array(topElevList);

      // Top terrain mesh
      const topGeo = new THREE.BufferGeometry();
      topGeo.setAttribute('position', new THREE.Float32BufferAttribute(topPositions, 3));
      topGeo.setAttribute('uv', new THREE.Float32BufferAttribute(topUVs, 2));
      topGeo.setIndex(topIndices);
      topGeo.computeVertexNormals();

      surfaceTexture = buildSurfaceCanvasTexture(data);
      const topMat = new THREE.MeshStandardMaterial({
        map: surfaceTexture,
        roughness: currentStyle === 'plaster' ? 0.88 : 0.78,
        metalness: currentStyle === 'night' ? 0.14 : 0.04
      });
      topMesh = new THREE.Mesh(topGeo, topMat);
      topMesh.castShadow = true;
      topMesh.receiveShadow = true;
      countryGroup.add(topMesh);

      // Geological skirt mesh
      const skirtGeo = new THREE.BufferGeometry();
      skirtGeo.setAttribute('position', new THREE.Float32BufferAttribute(skirtPositions, 3));
      skirtGeo.setAttribute('normal', new THREE.Float32BufferAttribute(skirtNormals, 3));
      skirtGeo.setAttribute('color', new THREE.Float32BufferAttribute(skirtColors, 3));
      const skirtMat = new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.9,
        metalness: 0.06
      });
      skirtMesh = new THREE.Mesh(skirtGeo, skirtMat);
      skirtMesh.castShadow = true;
      skirtMesh.receiveShadow = true;
      countryGroup.add(skirtMesh);

      // Underside base plate
      const bottomGeo = new THREE.BufferGeometry();
      bottomGeo.setAttribute('position', new THREE.Float32BufferAttribute(bottomPositions, 3));
      bottomGeo.computeVertexNormals();
      const bottomMat = new THREE.MeshStandardMaterial({
        color: currentStyle === 'plaster' ? 0x9b958b : 0x121620,
        roughness: 0.95
      });
      bottomMesh = new THREE.Mesh(bottomGeo, bottomMat);
      countryGroup.add(bottomMesh);

      // Rivers are baked crisply onto the 1536x1536 draped terrain texture
      // (no floating THREE.Line overlay to avoid double-line parallax artifacts)
      riverGroup = null;
      riverLineRefs = [];

      // Hover beacon sphere for elevation probe & profile sync
      hoverBeacon = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xf5b971 })
      );
      hoverBeacon.visible = false;
      countryGroup.add(hoverBeacon);

      // Fit camera nicely for country aspect
      setCameraPreset('default', true);
    }

    function setExaggeration(exag) {
      currentExag = exag;
      if (!currentData || !topMesh || !topVertElevs) return;

      // Update top mesh Y in place
      const topPos = topMesh.geometry.attributes.position.array;
      for (let i = 0; i < topVertElevs.length; i++) {
        topPos[i * 3 + 1] = elevToWorldY(topVertElevs[i], exag);
      }
      topMesh.geometry.attributes.position.needsUpdate = true;
      topMesh.geometry.computeVertexNormals();

      // Update skirt top vertices in place
      if (skirtMesh && skirtTopRefs) {
        const sPos = skirtMesh.geometry.attributes.position.array;
        for (let i = 0; i < skirtTopRefs.length; i++) {
          const ref = skirtTopRefs[i];
          sPos[ref.idx * 3 + 1] = elevToWorldY(ref.elev, exag);
        }
        skirtMesh.geometry.attributes.position.needsUpdate = true;
      }

      // Update 3D river lines
      for (const ref of riverLineRefs) {
        const arr = ref.line.geometry.attributes.position.array;
        for (let i = 0; i < ref.elevs.length; i++) {
          arr[i * 3 + 1] = elevToWorldY(ref.elevs[i], exag) + 0.014;
        }
        ref.line.geometry.attributes.position.needsUpdate = true;
      }

      // Update active profile ribbon if present
      if (activeProfilePoints) {
        drawProfileRibbon(activeProfilePoints);
      }
    }

    function refreshSurfaceStyle() {
      if (!currentData || !topMesh) return;
      if (surfaceTexture) surfaceTexture.dispose();
      surfaceTexture = buildSurfaceCanvasTexture(currentData);
      topMesh.material.map = surfaceTexture;
      topMesh.material.roughness = currentStyle === 'plaster' ? 0.88 : 0.78;
      topMesh.material.metalness = currentStyle === 'night' ? 0.14 : 0.04;
      topMesh.material.needsUpdate = true;

      if (riverGroup) riverGroup.visible = showRivers;

      // Update skirt colors to match material style
      if (skirtMesh) {
        const colors = skirtMesh.geometry.attributes.color.array;
        const topCol = currentStyle === 'plaster' ? [0.84, 0.82, 0.78] : currentStyle === 'night' ? [0.16, 0.25, 0.34] : [0.27, 0.31, 0.37];
        const botCol = currentStyle === 'plaster' ? [0.64, 0.62, 0.58] : [0.09, 0.11, 0.15];
        for (let i = 0; i < colors.length; i += 18) {
          // 6 vertices per quad: T, B, T, T, B, B
          const pattern = [topCol, botCol, topCol, topCol, botCol, botCol];
          for (let v = 0; v < 6; v++) {
            colors[i + v * 3] = pattern[v][0];
            colors[i + v * 3 + 1] = pattern[v][1];
            colors[i + v * 3 + 2] = pattern[v][2];
          }
        }
        skirtMesh.geometry.attributes.color.needsUpdate = true;
      }
    }

    function setStyle(style) {
      currentStyle = style;
      refreshSurfaceStyle();
    }

    function setLayerVisibility({ rivers, contours, pedestal }) {
      let needTex = false;
      if (typeof rivers === 'boolean' && rivers !== showRivers) {
        showRivers = rivers;
        needTex = true;
      }
      if (typeof contours === 'boolean' && contours !== showContours) {
        showContours = contours;
        needTex = true;
      }
      if (typeof pedestal === 'boolean') {
        showPedestal = pedestal;
        pedestalGroup.visible = pedestal;
      }
      if (needTex) refreshSurfaceStyle();
    }

    function setSun(azimuthDeg, elevationDeg) {
      sunAzimuthDeg = azimuthDeg;
      sunElevationDeg = elevationDeg;
      updateSun();
    }

    function setTheme(theme) {
      const isLight = theme === 'light';
      floorMat.opacity = isLight ? 0.16 : 0.36;
      gridHelper.material.opacity = isLight ? 0.22 : 0.35;
      compassRingMat.opacity = isLight ? 0.28 : 0.24;
      hemiLight.intensity = isLight ? 0.92 : 0.72;
    }

    // ---- 3D Cross-Section Profile Ribbon ----
    let activeProfilePoints = null;

    function clearProfile() {
      activeProfilePoints = null;
      disposeGroup(profileGroup);
      if (hoverBeacon) hoverBeacon.visible = false;
    }

    function drawProfileRibbon(samples) {
      activeProfilePoints = samples;
      disposeGroup(profileGroup);
      if (!samples || samples.length < 2) return;

      const linePts = [];
      const wallPos = [];
      for (let i = 0; i < samples.length; i++) {
        const s = samples[i];
        const [x, z] = currentData.proj.lonLatToXZ(s.lon, s.lat);
        const y = elevToWorldY(s.elev, currentExag) + 0.03;
        linePts.push(new THREE.Vector3(x, y, z));
        if (i < samples.length - 1) {
          const ns = samples[i + 1];
          const [nx, nz] = currentData.proj.lonLatToXZ(ns.lon, ns.lat);
          const ny = elevToWorldY(ns.elev, currentExag) + 0.03;
          const by = -0.02;
          wallPos.push(x, y, z, x, by, z, nx, ny, nz, nx, ny, nz, x, by, z, nx, by, nz);
        }
      }

      // Glowing ridge line
      const lineGeo = new THREE.BufferGeometry().setFromPoints(linePts);
      const lineMat = new THREE.LineBasicMaterial({ color: 0xf5b971, linewidth: 2 });
      profileGroup.add(new THREE.Line(lineGeo, lineMat));

      // Semi-transparent vertical curtain
      const wallGeo = new THREE.BufferGeometry();
      wallGeo.setAttribute('position', new THREE.Float32BufferAttribute(wallPos, 3));
      const wallMat = new THREE.MeshBasicMaterial({
        color: 0xf5b971,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      profileGroup.add(new THREE.Mesh(wallGeo, wallMat));

      // Endpoint pins A and B
      const pinGeo = new THREE.SphereGeometry(0.11, 18, 18);
      const pinA = new THREE.Mesh(pinGeo, new THREE.MeshBasicMaterial({ color: 0x5eead4 }));
      pinA.position.copy(linePts[0]);
      const pinB = new THREE.Mesh(pinGeo, new THREE.MeshBasicMaterial({ color: 0xfb7185 }));
      pinB.position.copy(linePts[linePts.length - 1]);
      profileGroup.add(pinA, pinB);
    }

    function setBeaconAt(lon, lat, elev) {
      if (!hoverBeacon || !currentData) return;
      if (lon == null) {
        hoverBeacon.visible = false;
        return;
      }
      const [x, z] = currentData.proj.lonLatToXZ(lon, lat);
      const y = elevToWorldY(elev, currentExag) + 0.06;
      hoverBeacon.position.set(x, y, z);
      hoverBeacon.visible = true;
    }

    // ---- Camera Presets & Fly-To ----
    function setCameraPreset(preset, instant = false) {
      const spanMax = currentData ? Math.max(currentData.proj.spanX, currentData.proj.spanZ) : 10;
      const baseR = spanMax * 1.18;
      if (preset === 'top') {
        camState.goalTarget.set(0, 0, 0);
        camState.goalTheta = 0;
        camState.goalPhi = 0.06;
        camState.goalRadius = baseR * 1.12;
      } else if (preset === 'low') {
        camState.goalTarget.set(0, 0.35, 0);
        camState.goalTheta = 0.72;
        camState.goalPhi = 1.24;
        camState.goalRadius = baseR * 0.96;
      } else if (preset === 'east') {
        camState.goalTarget.set(0, 0.15, 0);
        camState.goalTheta = 1.52;
        camState.goalPhi = 1.02;
        camState.goalRadius = baseR * 1.02;
      } else {
        camState.goalTarget.set(0, 0.1, 0);
        camState.goalTheta = 0.38;
        camState.goalPhi = 0.90;
        camState.goalRadius = baseR;
      }
      if (instant) {
        camState.target.copy(camState.goalTarget);
        camState.theta = camState.goalTheta;
        camState.phi = camState.goalPhi;
        camState.radius = camState.goalRadius;
      }
    }

    function flyToLonLat(lon, lat, elev = 0) {
      if (!currentData) return;
      const [x, z] = currentData.proj.lonLatToXZ(lon, lat);
      const y = elevToWorldY(elev, currentExag);
      camState.goalTarget.set(x, y * 0.65, z);
      camState.goalRadius = Math.min(camState.goalRadius, 6.2);
      camState.goalPhi = Math.min(camState.goalPhi, 0.98);
    }

    // ---- Pointer Interaction (Orbit, Pan, Zoom, Raycast Hover/Click) ----
    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2();
    const dom = renderer.domElement;

    let isDragging = false;
    let dragMoved = false;
    let dragMode = 'orbit'; // 'orbit' | 'pan'
    let lastX = 0, lastY = 0;
    const activePointers = new Map();
    let prevPinchDist = 0;

    function raycastTerrain(clientX, clientY) {
      if (!topMesh || !currentData) return null;
      const rect = dom.getBoundingClientRect();
      pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObject(topMesh, false);
      if (hits.length === 0) return null;
      const pt = hits[0].point;
      const [lon, lat] = currentData.proj.xzToLonLat(pt.x, pt.z);
      const elev = currentData.sampleElevation(lon, lat);
      return { lon, lat, elev, point: pt };
    }

    dom.addEventListener('contextmenu', (e) => e.preventDefault());

    dom.addEventListener('pointerdown', (e) => {
      dom.setPointerCapture(e.pointerId);
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointers.size === 1) {
        isDragging = true;
        dragMoved = false;
        dragMode = e.button === 2 || e.shiftKey ? 'pan' : 'orbit';
        lastX = e.clientX;
        lastY = e.clientY;
      } else if (activePointers.size === 2) {
        const pts = Array.from(activePointers.values());
        prevPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      }
    });

    dom.addEventListener('pointermove', (e) => {
      if (activePointers.has(e.pointerId)) {
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }

      if (activePointers.size === 2) {
        const pts = Array.from(activePointers.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        if (prevPinchDist > 0) {
          const factor = prevPinchDist / Math.max(10, dist);
          camState.goalRadius = Math.max(3.2, Math.min(28, camState.goalRadius * factor));
        }
        prevPinchDist = dist;
        dragMoved = true;
        return;
      }

      if (isDragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        if (Math.abs(dx) + Math.abs(dy) > 2) dragMoved = true;
        lastX = e.clientX;
        lastY = e.clientY;

        if (dragMode === 'orbit') {
          camState.goalTheta -= dx * 0.0065;
          camState.goalPhi = Math.max(0.08, Math.min(1.44, camState.goalPhi - dy * 0.0065));
        } else {
          const panSpeed = camState.goalRadius * 0.0014;
          const forward = new THREE.Vector3();
          camera.getWorldDirection(forward);
          forward.y = 0;
          forward.normalize();
          const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
          camState.goalTarget.addScaledVector(right, -dx * panSpeed);
          camState.goalTarget.addScaledVector(forward, dy * panSpeed);
          camState.goalTarget.x = Math.max(-7, Math.min(7, camState.goalTarget.x));
          camState.goalTarget.z = Math.max(-7, Math.min(7, camState.goalTarget.z));
        }
      } else if (callbacks.onHover) {
        const hit = raycastTerrain(e.clientX, e.clientY);
        callbacks.onHover(hit);
      }
    });

    function endPointer(e) {
      if (isDragging && !dragMoved && e.button === 0 && callbacks.onClick) {
        const hit = raycastTerrain(e.clientX, e.clientY);
        if (hit) callbacks.onClick(hit);
      }
      activePointers.delete(e.pointerId);
      if (activePointers.size === 0) {
        isDragging = false;
      }
    }
    dom.addEventListener('pointerup', endPointer);
    dom.addEventListener('pointercancel', endPointer);
    dom.addEventListener('pointerleave', () => {
      if (callbacks.onHover) callbacks.onHover(null);
    });

    dom.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const factor = e.deltaY > 0 ? 1.09 : 0.92;
        camState.goalRadius = Math.max(3.0, Math.min(28, camState.goalRadius * factor));
      },
      { passive: false }
    );

    // ---- Project 3D (lon, lat, elev) to screen pixels ----
    const projVec = new THREE.Vector3();
    function projectLonLatToScreen(lon, lat, elev, yOffset = 0.14) {
      if (!currentData) return null;
      const [x, z] = currentData.proj.lonLatToXZ(lon, lat);
      const y = elevToWorldY(elev, currentExag) + yOffset;
      projVec.set(x, y, z).project(camera);
      if (projVec.z > 1) return null;
      const w = container.clientWidth;
      const h = container.clientHeight;
      return {
        x: (projVec.x * 0.5 + 0.5) * w,
        y: (-projVec.y * 0.5 + 0.5) * h,
        depth: projVec.z
      };
    }

    /**
     * 计算当前视距下屏幕 100px 对应的真实地面公里数（用于动态比例尺）
     */
    function computeKmPer100Px() {
      if (!currentData) return 100;
      const p1 = new THREE.Vector3(camState.target.x - 0.5, 0, camState.target.z).project(camera);
      const p2 = new THREE.Vector3(camState.target.x + 0.5, 0, camState.target.z).project(camera);
      const dxPx = Math.abs(p2.x - p1.x) * 0.5 * container.clientWidth;
      if (dxPx < 1) return currentData.proj.kmPerUnit;
      return (100 / dxPx) * currentData.proj.kmPerUnit;
    }

    // ---- Animation loop ----
    let rafId = 0;
    function animate() {
      rafId = requestAnimationFrame(animate);
      const damp = 0.12;
      camState.target.lerp(camState.goalTarget, damp);
      camState.theta += (camState.goalTheta - camState.theta) * damp;
      camState.phi += (camState.goalPhi - camState.phi) * damp;
      camState.radius += (camState.goalRadius - camState.radius) * damp;

      const sinPhi = Math.sin(camState.phi);
      camera.position.set(
        camState.target.x + camState.radius * sinPhi * Math.sin(camState.theta),
        camState.target.y + camState.radius * Math.cos(camState.phi),
        camState.target.z + camState.radius * sinPhi * Math.cos(camState.theta)
      );
      camera.lookAt(camState.target);

      renderer.render(scene, camera);
      if (callbacks.onRender) callbacks.onRender();
    }
    animate();

    function onResize() {
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
    window.addEventListener('resize', onResize);

    return {
      setCountryData,
      setExaggeration,
      setStyle,
      setLayerVisibility,
      setSun,
      setTheme,
      setCameraPreset,
      flyToLonLat,
      drawProfileRibbon,
      clearProfile,
      setBeaconAt,
      projectLonLatToScreen,
      computeKmPer100Px,
      destroy() {
        cancelAnimationFrame(rafId);
        window.removeEventListener('resize', onResize);
        renderer.dispose();
      }
    };
  }

  return { createController };
})();

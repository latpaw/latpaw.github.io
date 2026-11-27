/**
 * 地理数据与高程引擎 (geo-engine.js)
 * - 零依赖 TopoJSON 解码（world-atlas@2/countries-50m.json）
 * - 智能本土多边形筛选（过滤极远海外领地，保留群岛国家）
 * - 严格水平等比例投影 + 公里尺度计算
 * - AWS Terrain Tiles (Mapzen Terrarium) 实时全球高程 DEM 加载
 * - 离线/弱网确定性地球物理高程合成回退（保证永不白屏）
 * - Natural Earth 全球河流与城市按需加载 + 内存缓存
 */
window.GeoEngine = (() => {
  const WORLD_ATLAS_URLS = [
    'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json',
    'https://unpkg.com/world-atlas@2/countries-50m.json',
    'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json'
  ];
  const RIVERS_URLS = [
    'https://cdn.jsdelivr.net/gh/nvkelso/natural-earth-vector@master/geojson/ne_50m_rivers_lake_centerlines.geojson'
  ];
  const PLACES_URLS = [
    'https://cdn.jsdelivr.net/gh/nvkelso/natural-earth-vector@master/geojson/ne_50m_populated_places_simple.geojson'
  ];
  const TERRARIUM_URL = (z, x, y) =>
    `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`;

  const cache = {
    worldPolygonsPromise: null,
    worldPolygons: null,
    riversPromise: null,
    riversGeo: null,
    placesPromise: null,
    placesGeo: null,
    demByKey: new Map()
  };

  function fetchWithTimeout(url, ms = 7000) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), ms);
    return fetch(url, { signal: ctrl.signal }).finally(() => clearTimeout(timer));
  }

  // ---- Zero-dependency TopoJSON decoder ----
  function decodeTopojsonCountries(topo) {
    const { scale = [1, 1], translate = [0, 0] } = topo.transform || {};
    const decodedArcs = topo.arcs.map((arc) => {
      let x = 0;
      let y = 0;
      return arc.map(([dx, dy]) => {
        x += dx;
        y += dy;
        return [x * scale[0] + translate[0], y * scale[1] + translate[1]];
      });
    });

    function buildRing(arcIndices) {
      const pts = [];
      for (const idx of arcIndices) {
        const rev = idx < 0;
        const arc = decodedArcs[rev ? ~idx : idx];
        if (!arc) continue;
        const seq = rev ? arc.slice().reverse() : arc;
        for (let i = 0; i < seq.length; i++) {
          if (pts.length > 0 && i === 0) continue;
          pts.push(seq[i]);
        }
      }
      return pts;
    }

    const obj = topo.objects.countries;
    const map = new Map();
    for (const geom of obj.geometries) {
      const id = String(geom.id).padStart(3, '0');
      const outerRings = [];
      if (geom.type === 'Polygon') {
        if (geom.arcs && geom.arcs[0]) outerRings.push(buildRing(geom.arcs[0]));
      } else if (geom.type === 'MultiPolygon') {
        for (const poly of geom.arcs || []) {
          if (poly && poly[0]) outerRings.push(buildRing(poly[0]));
        }
      }
      if (outerRings.length > 0) {
        map.set(id, outerRings);
      }
    }
    // Merge Taiwan (158) polygons into China (156)
    if (map.has('156') && map.has('158')) {
      map.set('156', map.get('156').concat(map.get('158')));
      map.delete('158');
    }
    return map;
  }

  async function fetchFirstOkJson(urls, timeoutMs = 4000) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;
    const attempts = urls.map((url) =>
      fetchWithTimeout(url, timeoutMs).then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
    );
    try {
      return await Promise.any(attempts);
    } catch {
      return null;
    }
  }

  async function loadWorldPolygons() {
    if (cache.worldPolygons) return cache.worldPolygons;
    if (cache.worldPolygonsPromise) return cache.worldPolygonsPromise;

    cache.worldPolygonsPromise = (async () => {
      const topo = await fetchFirstOkJson(WORLD_ATLAS_URLS, 4000);
      if (!topo) return null;
      cache.worldPolygons = decodeTopojsonCountries(topo);
      return cache.worldPolygons;
    })();
    return cache.worldPolygonsPromise;
  }

  async function loadGlobalRivers() {
    if (cache.riversGeo) return cache.riversGeo;
    if (cache.riversPromise) return cache.riversPromise;
    cache.riversPromise = (async () => {
      const geo = await fetchFirstOkJson(RIVERS_URLS, 4500);
      if (geo) cache.riversGeo = geo;
      return cache.riversGeo;
    })();
    return cache.riversPromise;
  }

  async function loadGlobalPlaces() {
    if (cache.placesGeo) return cache.placesGeo;
    if (cache.placesPromise) return cache.placesPromise;
    cache.placesPromise = (async () => {
      const geo = await fetchFirstOkJson(PLACES_URLS, 4500);
      if (geo) cache.placesGeo = geo;
      return cache.placesGeo;
    })();
    return cache.placesPromise;
  }

  // ---- Geometry helpers ----
  function ringStats(ring) {
    let minLon = Infinity, maxLon = -Infinity, minLat = Infinity, maxLat = -Infinity;
    let area = 0;
    let cx = 0, cy = 0;
    const n = ring.length;
    for (let i = 0; i < n; i++) {
      const [x1, y1] = ring[i];
      const [x2, y2] = ring[(i + 1) % n];
      if (x1 < minLon) minLon = x1;
      if (x1 > maxLon) maxLon = x1;
      if (y1 < minLat) minLat = y1;
      if (y1 > maxLat) maxLat = y1;
      area += x1 * y2 - x2 * y1;
      cx += x1;
      cy += y1;
    }
    area = Math.abs(area) * 0.5;
    return { minLon, maxLon, minLat, maxLat, area, cx: cx / n, cy: cy / n };
  }

  /**
   * 过滤过远的海外领地或跨 180° 极端离群岛屿，保留本土及正常群岛。
   */
  function selectPrimaryPolygons(rings, refBbox) {
    if (!rings || rings.length === 0) return [];
    // If refBbox is available, prefer rings intersecting an expanded reference bbox
    if (refBbox) {
      const [rMinLon, rMinLat, rMaxLon, rMaxLat] = refBbox;
      const padLon = Math.max(2.5, (rMaxLon - rMinLon) * 0.14);
      const padLat = Math.max(2.0, (rMaxLat - rMinLat) * 0.14);
      const insideRef = rings.filter((ring) => {
        const s = ringStats(ring);
        return (
          s.maxLon >= rMinLon - padLon &&
          s.minLon <= rMaxLon + padLon &&
          s.maxLat >= rMinLat - padLat &&
          s.minLat <= rMaxLat + padLat
        );
      });
      if (insideRef.length > 0) return insideRef;
    }

    const withStats = rings.map((ring) => ({ ring, ...ringStats(ring) }));
    withStats.sort((a, b) => b.area - a.area);
    const primary = withStats[0];
    const totalArea = withStats.reduce((acc, s) => acc + s.area, 0) || 1;
    const maxDist = Math.max(18, (primary.maxLon - primary.minLon) * 1.4, (primary.maxLat - primary.minLat) * 1.4);

    return withStats
      .filter((s, idx) => {
        if (idx === 0) return true;
        const dist = Math.hypot(s.cx - primary.cx, s.cy - primary.cy);
        if (dist > Math.min(48, maxDist)) return false;
        return s.area / totalArea > 0.0025 || dist < 10;
      })
      .map((s) => s.ring);
  }

  function makeProceduralFallbackPolygon(bbox, seedNum) {
    const [minLon, minLat, maxLon, maxLat] = bbox;
    const cx = (minLon + maxLon) * 0.5;
    const cy = (minLat + maxLat) * 0.5;
    const rx = (maxLon - minLon) * 0.44;
    const ry = (maxLat - minLat) * 0.44;
    const pts = [];
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * Math.PI * 2;
      const wobble =
        1 +
        0.13 * Math.sin(t * 3 + seedNum * 1.7) +
        0.08 * Math.cos(t * 5 - seedNum * 0.9) +
        0.04 * Math.sin(t * 9 + seedNum * 2.3);
      pts.push([cx + Math.cos(t) * rx * wobble, cy + Math.sin(t) * ry * wobble]);
    }
    return [pts];
  }

  function pointInRing(lon, lat, ring) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const xi = ring[i][0], yi = ring[i][1];
      const xj = ring[j][0], yj = ring[j][1];
      const intersect = ((yi > lat) !== (yj > lat)) &&
        (lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-12) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function pointInPolygons(lon, lat, polygons) {
    for (const ring of polygons) {
      if (pointInRing(lon, lat, ring)) return true;
    }
    return false;
  }

  function computePolygonsBbox(polygons) {
    let minLon = Infinity, maxLon = -Infinity, minLat = Infinity, maxLat = -Infinity;
    for (const ring of polygons) {
      for (const [lon, lat] of ring) {
        if (lon < minLon) minLon = lon;
        if (lon > maxLon) maxLon = lon;
        if (lat < minLat) minLat = lat;
        if (lat > maxLat) maxLat = lat;
      }
    }
    return [minLon, minLat, maxLon, maxLat];
  }

  /**
   * 构造严格水平等比例投影器
   * 将国家映射至 3D 舞台坐标系：
   *   X ∈ [-spanX/2, +spanX/2], Z ∈ [-spanZ/2, +spanZ/2]
   *   其中 max(spanX, spanZ) = STAGE_SIZE (10.0)
   *   aspectX : aspectZ === widthKm : heightKm
   */
  function createProjection(bbox, stageSize = 10.0) {
    const [rawMinLon, rawMinLat, rawMaxLon, rawMaxLat] = bbox;
    const latMid = (rawMinLat + rawMaxLat) * 0.5;
    const cosLat = Math.max(0.18, Math.cos((latMid * Math.PI) / 180));

    // Exact ground span of raw country bounds
    const rawWidthKm = Math.max(10, (rawMaxLon - rawMinLon) * 111.32 * cosLat);
    const rawHeightKm = Math.max(10, (rawMaxLat - rawMinLat) * 111.32);

    // Add 5% breathing padding around country while keeping exact km proportion
    const padLon = (rawMaxLon - rawMinLon) * 0.05;
    const padLat = (rawMaxLat - rawMinLat) * 0.05;
    const minLon = Math.max(-179.9, rawMinLon - padLon);
    const maxLon = Math.min(179.9, rawMaxLon + padLon);
    const minLat = Math.max(-82, rawMinLat - padLat);
    const maxLat = Math.min(82, rawMaxLat + padLat);

    const paddedWidthKm = (maxLon - minLon) * 111.32 * cosLat;
    const paddedHeightKm = (maxLat - minLat) * 111.32;
    const maxKm = Math.max(paddedWidthKm, paddedHeightKm);
    const kmPerUnit = maxKm / stageSize;

    const spanX = paddedWidthKm / kmPerUnit;
    const spanZ = paddedHeightKm / kmPerUnit;

    function lonLatToUV(lon, lat) {
      const u = (lon - minLon) / (maxLon - minLon);
      const v = (maxLat - lat) / (maxLat - minLat); // north = 0, south = 1
      return [u, v];
    }

    function uvToLonLat(u, v) {
      const lon = minLon + u * (maxLon - minLon);
      const lat = maxLat - v * (maxLat - minLat);
      return [lon, lat];
    }

    function lonLatToXZ(lon, lat) {
      const [u, v] = lonLatToUV(lon, lat);
      return [(u - 0.5) * spanX, (v - 0.5) * spanZ];
    }

    function xzToLonLat(x, z) {
      const u = x / spanX + 0.5;
      const v = z / spanZ + 0.5;
      return uvToLonLat(u, v);
    }

    return {
      minLon, maxLon, minLat, maxLat,
      latMid, cosLat,
      widthKm: rawWidthKm,
      heightKm: rawHeightKm,
      paddedWidthKm,
      paddedHeightKm,
      kmPerUnit,
      spanX,
      spanZ,
      stageSize,
      lonLatToUV,
      uvToLonLat,
      lonLatToXZ,
      xzToLonLat
    };
  }

  function haversineKm(lon1, lat1, lon2, lat2) {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
  }

  // ---- Mask rasterization (512x512) + approximate inward distance field ----
  function buildCountryMask(polygons, proj, maskSize = 512) {
    const canvas = document.createElement('canvas');
    canvas.width = maskSize;
    canvas.height = maskSize;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.clearRect(0, 0, maskSize, maskSize);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    for (const ring of polygons) {
      for (let i = 0; i < ring.length; i++) {
        const [u, v] = proj.lonLatToUV(ring[i][0], ring[i][1]);
        const px = u * (maskSize - 1);
        const py = v * (maskSize - 1);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    }
    ctx.fill();

    const data = ctx.getImageData(0, 0, maskSize, maskSize).data;
    const mask = new Uint8Array(maskSize * maskSize);
    for (let i = 0; i < mask.length; i++) {
      mask[i] = data[i * 4 + 3] > 100 ? 1 : 0;
    }

    // Fast 2-pass Chamfer distance transform (distance from border inside mask, normalized 0..1)
    const dist = new Float32Array(maskSize * maskSize);
    const INF = 1e6;
    for (let i = 0; i < mask.length; i++) {
      dist[i] = mask[i] ? INF : 0;
    }
    for (let y = 0; y < maskSize; y++) {
      for (let x = 0; x < maskSize; x++) {
        const idx = y * maskSize + x;
        if (dist[idx] === 0) continue;
        let d = dist[idx];
        if (x > 0) d = Math.min(d, dist[idx - 1] + 1);
        if (y > 0) d = Math.min(d, dist[idx - maskSize] + 1);
        if (x > 0 && y > 0) d = Math.min(d, dist[idx - maskSize - 1] + 1.414);
        if (x < maskSize - 1 && y > 0) d = Math.min(d, dist[idx - maskSize + 1] + 1.414);
        dist[idx] = d;
      }
    }
    let maxD = 1;
    for (let y = maskSize - 1; y >= 0; y--) {
      for (let x = maskSize - 1; x >= 0; x--) {
        const idx = y * maskSize + x;
        if (dist[idx] === 0) continue;
        let d = dist[idx];
        if (x < maskSize - 1) d = Math.min(d, dist[idx + 1] + 1);
        if (y < maskSize - 1) d = Math.min(d, dist[idx + maskSize] + 1);
        if (x < maskSize - 1 && y < maskSize - 1) d = Math.min(d, dist[idx + maskSize + 1] + 1.414);
        if (x > 0 && y < maskSize - 1) d = Math.min(d, dist[idx + maskSize - 1] + 1.414);
        dist[idx] = d;
        if (d > maxD && d < INF * 0.5) maxD = d;
      }
    }
    for (let i = 0; i < dist.length; i++) {
      dist[i] = dist[i] >= INF * 0.5 ? 0 : dist[i] / maxD;
    }

    return { size: maskSize, mask, dist };
  }

  // ---- AWS Terrarium DEM tile loader ----
  function lonToTileXFloat(lon, z) {
    return ((lon + 180) / 360) * Math.pow(2, z);
  }
  function latToTileYFloat(lat, z) {
    const rad = (lat * Math.PI) / 180;
    return ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * Math.pow(2, z);
  }

  function pickDemZoom(proj) {
    for (let z = 8; z >= 3; z--) {
      const x0 = Math.floor(lonToTileXFloat(proj.minLon, z));
      const x1 = Math.floor(lonToTileXFloat(proj.maxLon, z));
      const y0 = Math.floor(latToTileYFloat(proj.maxLat, z));
      const y1 = Math.floor(latToTileYFloat(proj.minLat, z));
      const count = (x1 - x0 + 1) * (y1 - y0 + 1);
      if (count <= 25) return { z, x0, x1, y0, y1 };
    }
    return {
      z: 3,
      x0: Math.floor(lonToTileXFloat(proj.minLon, 3)),
      x1: Math.floor(lonToTileXFloat(proj.maxLon, 3)),
      y0: Math.floor(latToTileYFloat(proj.maxLat, 3)),
      y1: Math.floor(latToTileYFloat(proj.minLat, 3))
    };
  }

  function loadImageCORS(url, timeoutMs = 4500) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      const timer = setTimeout(() => {
        img.src = '';
        reject(new Error('timeout'));
      }, timeoutMs);
      img.onload = () => {
        clearTimeout(timer);
        resolve(img);
      };
      img.onerror = () => {
        clearTimeout(timer);
        reject(new Error('load error'));
      };
      img.src = url;
    });
  }

  async function fetchRealDemGrid(proj, gridRes) {
    const { z, x0, x1, y0, y1 } = pickDemZoom(proj);
    const cols = x1 - x0 + 1;
    const rows = y1 - y0 + 1;
    const nTiles = Math.pow(2, z);
    const tileSize = 256;

    const tasks = [];
    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        const wx = ((tx % nTiles) + nTiles) % nTiles;
        const wy = Math.max(0, Math.min(nTiles - 1, ty));
        tasks.push(
          loadImageCORS(TERRARIUM_URL(z, wx, wy))
            .then((img) => ({ tx, ty, img }))
            .catch(() => null)
        );
      }
    }

    const tiles = await Promise.all(tasks);
    const okTiles = tiles.filter(Boolean);
    if (okTiles.length < Math.ceil(tasks.length * 0.5)) {
      return null;
    }

    const canvas = document.createElement('canvas');
    canvas.width = cols * tileSize;
    canvas.height = rows * tileSize;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    // Fill sea-level Terrarium neutral (RGB 128,0,0 -> 0m)
    ctx.fillStyle = 'rgb(128,0,0)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (const t of okTiles) {
      ctx.drawImage(t.img, (t.tx - x0) * tileSize, (t.ty - y0) * tileSize);
    }

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const cw = canvas.width;
    const ch = canvas.height;

    function sampleTerrariumPx(px, py) {
      const cx = Math.max(0, Math.min(cw - 1, px));
      const cy = Math.max(0, Math.min(ch - 1, py));
      const idx = (cy * cw + cx) * 4;
      return imgData[idx] * 256 + imgData[idx + 1] + imgData[idx + 2] / 256 - 32768;
    }

    const stride = gridRes + 1;
    const grid = new Float32Array(stride * stride);

    for (let iz = 0; iz <= gridRes; iz++) {
      const v = iz / gridRes;
      for (let ix = 0; ix <= gridRes; ix++) {
        const u = ix / gridRes;
        const [lon, lat] = proj.uvToLonLat(u, v);
        const fx = (lonToTileXFloat(lon, z) - x0) * tileSize;
        const fy = (latToTileYFloat(lat, z) - y0) * tileSize;
        const xA = Math.floor(fx);
        const yA = Math.floor(fy);
        const tx = fx - xA;
        const ty = fy - yA;

        const e00 = sampleTerrariumPx(xA, yA);
        const e10 = sampleTerrariumPx(xA + 1, yA);
        const e01 = sampleTerrariumPx(xA, yA + 1);
        const e11 = sampleTerrariumPx(xA + 1, yA + 1);
        const elev =
          (e00 * (1 - tx) + e10 * tx) * (1 - ty) +
          (e01 * (1 - tx) + e11 * tx) * ty;
        grid[iz * stride + ix] = Math.max(-420, elev);
      }
    }

    // Very light ridge-preserving smooth only on high zoom; keep sharp peaks on continental scales
    if (z <= 5) {
      return { grid, zoom: z, source: 'live-dem' };
    }
    const smoothed = new Float32Array(grid.length);
    for (let iz = 0; iz <= gridRes; iz++) {
      for (let ix = 0; ix <= gridRes; ix++) {
        let sum = 0, wsum = 0;
        for (let dz = -1; dz <= 1; dz++) {
          const nz = iz + dz;
          if (nz < 0 || nz > gridRes) continue;
          for (let dx = -1; dx <= 1; dx++) {
            const nx = ix + dx;
            if (nx < 0 || nx > gridRes) continue;
            const w = dx === 0 && dz === 0 ? 10 : dx === 0 || dz === 0 ? 1.5 : 0.5;
            sum += grid[nz * stride + nx] * w;
            wsum += w;
          }
        }
        smoothed[iz * stride + ix] = sum / wsum;
      }
    }

    return { grid: smoothed, zoom: z, source: 'live-dem' };
  }

  // ---- Deterministic Geophysical Offline Fallback Synthesizer ----
  function hash2(x, y, seed) {
    let n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
    return n - Math.floor(n);
  }
  function valueNoise2D(x, y, seed) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = hash2(ix, iy, seed);
    const b = hash2(ix + 1, iy, seed);
    const c = hash2(ix, iy + 1, seed);
    const d = hash2(ix + 1, iy + 1, seed);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }
  function ridgedFbm(x, y, seed) {
    let amp = 0.55, freq = 1.0, sum = 0, norm = 0;
    for (let o = 0; o < 5; o++) {
      const n = valueNoise2D(x * freq, y * freq, seed + o * 19.3);
      const ridge = 1 - Math.abs(n * 2 - 1);
      sum += ridge * ridge * amp;
      norm += amp;
      freq *= 2.08;
      amp *= 0.5;
    }
    return sum / norm;
  }

  function pointToSegmentDistSq(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    let t = lenSq > 0 ? ((px - x1) * dx + (py - y1) * dy) / lenSq : 0;
    t = Math.max(0, Math.min(1, t));
    const cx = x1 + t * dx, cy = y1 + t * dy;
    return (px - cx) * (px - cx) + (py - cy) * (py - cy);
  }

  function synthesizeOfflineDemGrid(country, featured, proj, maskObj, gridRes) {
    const stride = gridRes + 1;
    const grid = new Float32Array(stride * stride);
    const seed = parseInt(country.id, 10) || 42;
    const maxTarget = Math.max(250, (featured && featured.maxElev) || country.maxElev || 1800);
    const spanDeg = Math.max(proj.maxLon - proj.minLon, proj.maxLat - proj.minLat);

    const peaks = (featured && featured.peaks) || [];
    const mountains = (featured && featured.mountains) || [];
    const plains = (featured && featured.plains) || [];
    const rivers = (featured && featured.rivers) || [];

    for (let iz = 0; iz <= gridRes; iz++) {
      const v = iz / gridRes;
      const my = Math.min(maskObj.size - 1, Math.round(v * (maskObj.size - 1)));
      for (let ix = 0; ix <= gridRes; ix++) {
        const u = ix / gridRes;
        const mx = Math.min(maskObj.size - 1, Math.round(u * (maskObj.size - 1)));
        const [lon, lat] = proj.uvToLonLat(u, v);

        const inland = maskObj.dist[my * maskObj.size + mx];
        const ridge = ridgedFbm(u * 4.4, v * 4.4, seed);
        const detail = ridgedFbm(u * 12.0, v * 12.0, seed + 101);

        let elev = 0;
        if (featured) {
          // Base gentle continental relief
          elev = (inland * 0.45 + 0.1) * ridge * maxTarget * 0.28 + detail * maxTarget * 0.06;

          // Mountain ranges (broad ridged spines)
          for (const m of mountains) {
            const d = Math.hypot((lon - m.lon) / (spanDeg * 0.22), (lat - m.lat) / (spanDeg * 0.22));
            if (d < 2.2) {
              const w = Math.exp(-d * d * 1.15);
              elev = Math.max(elev, m.elev * w * (0.55 + 0.45 * ridge));
            }
          }

          // Specific peaks (sharp alpine massifs)
          for (const p of peaks) {
            const d = Math.hypot((lon - p.lon) / (spanDeg * 0.085), (lat - p.lat) / (spanDeg * 0.085));
            if (d < 2.6) {
              const w = Math.exp(-d * d * 1.35);
              elev = Math.max(elev, p.elev * w * (0.72 + 0.28 * detail));
            }
          }

          // Plains / Plateaus (pull smoothly toward characteristic elevation)
          for (const pl of plains) {
            const radius = pl.elev > 1500 ? 0.26 : 0.16;
            const d = Math.hypot((lon - pl.lon) / (spanDeg * radius), (lat - pl.lat) / (spanDeg * radius));
            if (d < 2.1) {
              const w = Math.exp(-d * d * 1.6);
              const target = pl.elev + detail * Math.min(180, Math.max(8, pl.elev * 0.12));
              elev = elev * (1 - w * 0.85) + target * (w * 0.85);
            }
          }

          // River valleys (subtle erosion along river courses)
          for (const r of rivers) {
            const coords = r.coords;
            let minDSq = Infinity;
            for (let k = 0; k < coords.length - 1; k++) {
              const dSq = pointToSegmentDistSq(
                lon, lat,
                coords[k][0], coords[k][1],
                coords[k + 1][0], coords[k + 1][1]
              );
              if (dSq < minDSq) minDSq = dSq;
            }
            const distNorm = Math.sqrt(minDSq) / (spanDeg * 0.032);
            if (distNorm < 2.5) {
              const carve = Math.exp(-distNorm * distNorm * 1.8);
              elev *= 1 - carve * 0.45;
            }
          }
        } else {
          // Generic country geophysical synthesis
          const coastFactor = Math.pow(Math.min(1, inland * 1.5), 0.72);
          const spine = Math.pow(ridge, 1.35);
          elev = maxTarget * (0.04 + 0.86 * coastFactor * spine + 0.10 * detail * coastFactor);
        }

        // Smooth shoreline drop near boundary
        const edgeFade = Math.min(1, inland * 8.0 + 0.15);
        grid[iz * stride + ix] = Math.max(2, elev * edgeFade);
      }
    }
    return { grid, zoom: 0, source: 'offline-synth' };
  }

  // ---- Clip live Natural Earth rivers & places to selected country ----
  function clipGlobalRiversToCountry(riversGeo, polygons, bbox) {
    if (!riversGeo || !riversGeo.features) return [];
    const [minLon, minLat, maxLon, maxLat] = bbox;
    const result = [];

    for (const f of riversGeo.features) {
      if (!f.geometry) continue;
      const lines =
        f.geometry.type === 'LineString'
          ? [f.geometry.coordinates]
          : f.geometry.type === 'MultiLineString'
          ? f.geometry.coordinates
          : [];
      const props = f.properties || {};
      const name = props.name_zh || props.name || '';
      const rank = Number(props.scalerank || 5) <= 3 ? 1 : 2;

      for (const line of lines) {
        // Quick bbox reject
        let hitsBbox = false;
        for (const [lon, lat] of line) {
          if (lon >= minLon && lon <= maxLon && lat >= minLat && lat <= maxLat) {
            hitsBbox = true;
            break;
          }
        }
        if (!hitsBbox) continue;

        // Split segments inside country polygons (with small tolerance)
        let current = [];
        for (const pt of line) {
          const inside =
            pt[0] >= minLon &&
            pt[0] <= maxLon &&
            pt[1] >= minLat &&
            pt[1] <= maxLat &&
            pointInPolygons(pt[0], pt[1], polygons);
          if (inside) {
            current.push(pt);
          } else {
            if (current.length >= 2) {
              result.push({ zh: name, en: props.name || '', rank, coords: current });
            }
            current = [];
          }
        }
        if (current.length >= 2) {
          result.push({ zh: name, en: props.name || '', rank, coords: current });
        }
      }
    }
    return result;
  }

  function clipGlobalPlacesToCountry(placesGeo, polygons, bbox, existingCities) {
    if (!placesGeo || !placesGeo.features) return [];
    const [minLon, minLat, maxLon, maxLat] = bbox;
    const found = [];

    for (const f of placesGeo.features) {
      if (!f.geometry || f.geometry.type !== 'Point') continue;
      const [lon, lat] = f.geometry.coordinates;
      if (lon < minLon || lon > maxLon || lat < minLat || lat > maxLat) continue;
      if (!pointInPolygons(lon, lat, polygons)) continue;

      const props = f.properties || {};
      const pop = Number(props.pop_max || 0);
      const isCap = Number(props.adm0cap || 0) === 1;
      // Skip if very close to an already curated city
      const duplicate = existingCities.some(
        (c) => Math.hypot(c.lon - lon, c.lat - lat) < 0.45
      );
      if (duplicate) continue;

      found.push({
        zh: props.name_zh || props.name || '',
        en: props.name || '',
        lon,
        lat,
        capital: isCap,
        pop,
        note: isCap ? '国家首都' : pop > 0 ? `主要城市 · 约 ${Math.round(pop / 10000)} 万人` : '主要城市'
      });
    }

    found.sort((a, b) => (b.capital ? 1e9 : 0) + b.pop - ((a.capital ? 1e9 : 0) + a.pop));
    return found.slice(0, 7);
  }

  // ---- Main Country Loader ----
  async function loadCountryTerrain(countryId, options = {}) {
    const gridRes = options.gridRes || 192;
    const meta = window.WORLD_COUNTRY_BY_ID[countryId];
    if (!meta) throw new Error(`Unknown country id: ${countryId}`);
    const featured = window.FEATURED_COUNTRIES[countryId] || null;

    // 1. Load exact country borders (live 50m world-atlas with instant fallback)
    let polygons = null;
    let borderSource = 'fallback';
    const worldMap = await loadWorldPolygons();
    if (worldMap && worldMap.has(countryId)) {
      const rawRings = worldMap.get(countryId);
      const selected = selectPrimaryPolygons(rawRings, featured ? featured.bbox : meta.bbox);
      if (selected.length > 0) {
        polygons = selected;
        borderSource = 'world-atlas-50m';
      }
    }
    if (!polygons) {
      polygons = featured
        ? featured.fallbackPolygons
        : makeProceduralFallbackPolygon(meta.bbox, parseInt(countryId, 10) || 7);
    }

    const bbox = computePolygonsBbox(polygons);
    const proj = createProjection(bbox, 10.0);
    const maskObj = buildCountryMask(polygons, proj, 512);

    // 2. Load real AWS Terrarium DEM (cached per countryId)
    let dem = cache.demByKey.get(countryId) || null;
    if (!dem) {
      dem = await fetchRealDemGrid(proj, gridRes);
      if (dem) {
        cache.demByKey.set(countryId, dem);
      } else {
        dem = synthesizeOfflineDemGrid(meta, featured, proj, maskObj, gridRes);
      }
    }

    // 3. Compute exact stats inside mask & locate highest DEM point
    const stride = gridRes + 1;
    let minElev = Infinity;
    let maxElev = -Infinity;
    let sumElev = 0;
    let countIn = 0;
    let peakLon = meta.capital.lon;
    let peakLat = meta.capital.lat;

    for (let iz = 0; iz <= gridRes; iz++) {
      const v = iz / gridRes;
      const my = Math.min(maskObj.size - 1, Math.round(v * (maskObj.size - 1)));
      for (let ix = 0; ix <= gridRes; ix++) {
        const u = ix / gridRes;
        const mx = Math.min(maskObj.size - 1, Math.round(u * (maskObj.size - 1)));
        if (!maskObj.mask[my * maskObj.size + mx]) continue;
        const e = dem.grid[iz * stride + ix];
        if (e < minElev) minElev = e;
        if (e > maxElev) {
          maxElev = e;
          const [plon, plat] = proj.uvToLonLat(u, v);
          peakLon = plon;
          peakLat = plat;
        }
        sumElev += e;
        countIn++;
      }
    }
    if (!isFinite(minElev)) minElev = 0;
    if (!isFinite(maxElev)) maxElev = meta.maxElev || 1000;
    const meanElev = countIn > 0 ? sumElev / countIn : 0;

    // 4. Assemble rivers, cities, peaks, mountains, plains
    const curatedRivers = featured ? featured.rivers.slice() : [];
    let rivers = [];
    let riverLabels = [];
    let cities = featured
      ? featured.cities.slice()
      : [{ ...meta.capital, capital: true, note: '国家首都' }];

    // Enhance with live Natural Earth meandering rivers & cities
    const [globalRivers, globalPlaces] = await Promise.all([
      loadGlobalRivers(),
      featured ? Promise.resolve(null) : loadGlobalPlaces()
    ]);

    if (globalRivers) {
      const neRivers = clipGlobalRiversToCountry(globalRivers, polygons, bbox);
      if (neRivers.length > 0) {
        // Use real high-precision Natural Earth meandering rivers exclusively for drawing
        // (never overlap coarse hand-drawn polylines on top of real rivers!)
        rivers = neRivers;

        if (curatedRivers.length > 0) {
          // Snap curated Chinese river labels to the nearest real Natural Earth river vertex
          const allNePts = [];
          for (const nr of neRivers) {
            for (const pt of nr.coords) allNePts.push(pt);
          }
          for (const cr of curatedRivers) {
            if (!cr.zh || !cr.coords || cr.coords.length < 2) continue;
            const mid = cr.coords[Math.floor(cr.coords.length * 0.5)];
            let bestPt = mid;
            let bestD = Infinity;
            for (const pt of allNePts) {
              const d = Math.hypot(pt[0] - mid[0], pt[1] - mid[1]);
              if (d < bestD) {
                bestD = d;
                bestPt = pt;
              }
            }
            const anchor = bestD < 2.2 ? bestPt : mid;
            riverLabels.push({
              zh: cr.zh,
              en: cr.en || '',
              rank: cr.rank || 1,
              lon: anchor[0],
              lat: anchor[1]
            });
          }
        } else {
          // Auto-label top distinct Natural Earth rivers for non-featured countries
          const seen = new Set();
          for (const nr of neRivers) {
            if (!nr.zh || seen.has(nr.zh) || nr.coords.length < 2) continue;
            seen.add(nr.zh);
            const mid = nr.coords[Math.floor(nr.coords.length * 0.5)];
            riverLabels.push({ zh: nr.zh, en: nr.en || '', rank: nr.rank || 2, lon: mid[0], lat: mid[1] });
          }
        }
      }
    }

    // Fallback to curated polylines ONLY when live Natural Earth rivers are unavailable (offline)
    if (rivers.length === 0 && curatedRivers.length > 0) {
      rivers = curatedRivers;
      for (const cr of curatedRivers) {
        if (!cr.zh || !cr.coords || cr.coords.length < 2) continue;
        const mid = cr.coords[Math.floor(cr.coords.length * 0.5)];
        riverLabels.push({ zh: cr.zh, en: cr.en || '', rank: cr.rank || 1, lon: mid[0], lat: mid[1] });
      }
    }

    if (!featured && globalPlaces) {
      const extraCities = clipGlobalPlacesToCountry(globalPlaces, polygons, bbox, cities);
      cities = cities.concat(extraCities);
    }

    const peaks = featured
      ? featured.peaks.slice()
      : [
          {
            zh: meta.peakZh || '最高高地',
            en: 'Highest Point',
            lon: peakLon,
            lat: peakLat,
            elev: Math.round(Math.max(maxElev, meta.maxElev || maxElev)),
            note: `${meta.zh}境内最高海拔区域`
          }
        ];

    const mountains = featured ? featured.mountains.slice() : [];
    const plains = featured ? featured.plains.slice() : [];

    // Compute smart default vertical exaggeration so peaks sculpt prominently around ~1.65 stage units
    const effectiveMaxKm = Math.max(0.3, Math.max(maxElev, 250) / 1000);
    const trueMaxUnits = effectiveMaxKm / proj.kmPerUnit;
    const computedExag = Math.max(1, Math.min(100, Math.round((1.65 / Math.max(0.01, trueMaxUnits)) * 2) / 2));
    const defaultExag = featured ? featured.defaultExag : computedExag;

    // Helper: bilinear sample elevation from dem.grid at any (lon, lat)
    function sampleElevation(lon, lat) {
      const [u, v] = proj.lonLatToUV(lon, lat);
      if (u < 0 || u > 1 || v < 0 || v > 1) return 0;
      const fx = u * gridRes;
      const fz = v * gridRes;
      const x0 = Math.min(gridRes - 1, Math.max(0, Math.floor(fx)));
      const z0 = Math.min(gridRes - 1, Math.max(0, Math.floor(fz)));
      const tx = fx - x0;
      const tz = fz - z0;
      const e00 = dem.grid[z0 * stride + x0];
      const e10 = dem.grid[z0 * stride + x0 + 1];
      const e01 = dem.grid[(z0 + 1) * stride + x0];
      const e11 = dem.grid[(z0 + 1) * stride + x0 + 1];
      return (e00 * (1 - tx) + e10 * tx) * (1 - tz) + (e01 * (1 - tx) + e11 * tx) * tz;
    }

    function isInsideMask(lon, lat) {
      const [u, v] = proj.lonLatToUV(lon, lat);
      if (u < 0 || u > 1 || v < 0 || v > 1) return false;
      const mx = Math.min(maskObj.size - 1, Math.max(0, Math.round(u * (maskObj.size - 1))));
      const my = Math.min(maskObj.size - 1, Math.max(0, Math.round(v * (maskObj.size - 1))));
      return maskObj.mask[my * maskObj.size + mx] === 1;
    }

    return {
      id: countryId,
      meta,
      featured,
      polygons,
      bbox,
      proj,
      maskObj,
      gridRes,
      demGrid: dem.grid,
      demSource: dem.source,
      demZoom: dem.zoom,
      borderSource,
      stats: {
        minElev: Math.round(minElev),
        maxElev: Math.round(maxElev),
        meanElev: Math.round(meanElev),
        widthKm: Math.round(proj.widthKm),
        heightKm: Math.round(proj.heightKm),
        areaKm2: meta.areaKm2
      },
      defaultExag,
      peaks,
      mountains,
      plains,
      rivers,
      riverLabels,
      cities,
      presetProfile: featured ? featured.presetProfile : null,
      sampleElevation,
      isInsideMask
    };
  }

  function classifyLandform(elev) {
    if (elev < 0) return '低洼盆地 / 海面以下';
    if (elev < 150) return '冲积平原 / 沿海低地';
    if (elev < 500) return '丘陵 / 台地';
    if (elev < 1500) return '低山 / 高原';
    if (elev < 3000) return '中山 / 高原山地';
    if (elev < 4500) return '高山带';
    return '极高山 / 雪峰冰川带';
  }

  return {
    loadCountryTerrain,
    haversineKm,
    classifyLandform
  };
})();

/**
 * 世界国家 3D 地形沙盘 — 交互控制器 (app.js)
 */
(() => {
  const DEFAULT_COUNTRY_ID = '704'; // 越南 Vietnam
  const FEATURED_ORDER = ['704', '156', '392', '756', '380', '524', '604', '352'];

  // DOM Elements
  const canvasHost = document.getElementById('canvasHost');
  const markersLayer = document.getElementById('markersLayer');
  const loadingOverlay = document.getElementById('loadingOverlay');
  const loadingTitle = document.getElementById('loadingTitle');
  const loadingSub = document.getElementById('loadingSub');

  const countryTrigger = document.getElementById('countryTrigger');
  const ctBadge = document.getElementById('ctBadge');
  const ctName = document.getElementById('ctName');
  const ctEn = document.getElementById('ctEn');
  const featuredStrip = document.getElementById('featuredStrip');
  const sourcePill = document.getElementById('sourcePill');
  const openCatalogBtn = document.getElementById('openCatalogBtn');
  const themeBtn = document.getElementById('themeBtn');

  const infoPanel = document.getElementById('infoPanel');
  const controlPanel = document.getElementById('controlPanel');
  const toggleInfoBtn = document.getElementById('toggleInfoBtn');
  const toggleCtrlBtn = document.getElementById('toggleCtrlBtn');

  const infoArchetype = document.getElementById('infoArchetype');
  const infoTitleZh = document.getElementById('infoTitleZh');
  const infoTitleEn = document.getElementById('infoTitleEn');
  const infoSummary = document.getElementById('infoSummary');
  const statWidth = document.getElementById('statWidth');
  const statHeight = document.getElementById('statHeight');
  const statMaxElev = document.getElementById('statMaxElev');
  const statArea = document.getElementById('statArea');
  const legendRange = document.getElementById('legendRange');
  const legendBar = document.getElementById('legendBar');
  const landmarkList = document.getElementById('landmarkList');

  const styleSeg = document.getElementById('styleSeg');
  const exagSlider = document.getElementById('exagSlider');
  const exagValue = document.getElementById('exagValue');
  const btnRealScale = document.getElementById('btnRealScale');
  const btnDefaultScale = document.getElementById('btnDefaultScale');
  const btnMaxScale = document.getElementById('btnMaxScale');
  const sunAzSlider = document.getElementById('sunAzSlider');
  const sunAzVal = document.getElementById('sunAzVal');
  const sunElSlider = document.getElementById('sunElSlider');
  const sunElVal = document.getElementById('sunElVal');

  const layerPeaks = document.getElementById('layerPeaks');
  const layerRivers = document.getElementById('layerRivers');
  const layerPlains = document.getElementById('layerPlains');
  const layerCities = document.getElementById('layerCities');
  const layerContours = document.getElementById('layerContours');
  const layerPedestal = document.getElementById('layerPedestal');

  const btnPresetProfile = document.getElementById('btnPresetProfile');
  const btnCustomProfile = document.getElementById('btnCustomProfile');
  const pickBanner = document.getElementById('pickBanner');
  const pickBannerText = document.getElementById('pickBannerText');
  const pickCancelBtn = document.getElementById('pickCancelBtn');

  const landmarkToast = document.getElementById('landmarkToast');
  const ltType = document.getElementById('ltType');
  const ltTitle = document.getElementById('ltTitle');
  const ltMeta = document.getElementById('ltMeta');
  const ltNote = document.getElementById('ltNote');
  const ltClose = document.getElementById('ltClose');

  const probeCoord = document.getElementById('probeCoord');
  const probeElev = document.getElementById('probeElev');
  const probeClass = document.getElementById('probeClass');
  const scaleBar = document.getElementById('scaleBar');
  const scaleLabel = document.getElementById('scaleLabel');

  const profileDrawer = document.getElementById('profileDrawer');
  const profileTitle = document.getElementById('profileTitle');
  const profileStats = document.getElementById('profileStats');
  const profileSvg = document.getElementById('profileSvg');
  const profileTooltip = document.getElementById('profileTooltip');
  const profileCloseBtn = document.getElementById('profileCloseBtn');

  const catalogModal = document.getElementById('catalogModal');
  const closeCatalogBtn = document.getElementById('closeCatalogBtn');
  const catalogSearch = document.getElementById('catalogSearch');
  const regionTabs = document.getElementById('regionTabs');
  const catalogGrid = document.getElementById('catalogGrid');

  // App State
  let currentData = null;
  let loadSeq = 0;
  let markerItems = [];
  let pickState = null; // null | { step: 'A' | 'B', pointA: [lon, lat] }
  let activeProfileSamples = null;
  let activeRegion = '精选';

  // ---- Init 3D Scene ----
  const sceneCtrl = window.TerrainScene.createController(canvasHost, {
    onRender: () => {
      updateMarkersProjection();
      updateDynamicScaleBar();
    },
    onHover: (hit) => {
      if (!hit) {
        probeCoord.textContent = '移动鼠标探测海拔';
        probeElev.textContent = '--';
        probeClass.textContent = '--';
        if (!activeProfileSamples) sceneCtrl.setBeaconAt(null);
        return;
      }
      const lonStr = `${Math.abs(hit.lon).toFixed(2)}°${hit.lon >= 0 ? 'E' : 'W'}`;
      const latStr = `${Math.abs(hit.lat).toFixed(2)}°${hit.lat >= 0 ? 'N' : 'S'}`;
      probeCoord.textContent = `${latStr}, ${lonStr}`;
      probeElev.textContent = `${Math.round(hit.elev).toLocaleString()} m`;
      probeClass.textContent = window.GeoEngine.classifyLandform(hit.elev);
      if (!activeProfileSamples) {
        sceneCtrl.setBeaconAt(hit.lon, hit.lat, hit.elev);
      }
    },
    onClick: (hit) => {
      if (!pickState || !hit) return;
      if (pickState.step === 'A') {
        pickState.pointA = [hit.lon, hit.lat];
        pickState.step = 'B';
        pickBannerText.innerHTML = '已选起点 A，请点击 <strong>终点 B</strong> 生成海拔剖面';
        sceneCtrl.setBeaconAt(hit.lon, hit.lat, hit.elev);
      } else {
        const ptA = pickState.pointA;
        const ptB = [hit.lon, hit.lat];
        exitPickMode();
        showCrossSection('自定义地形剖面 (A → B)', ptA, ptB);
      }
    }
  });

  // ---- Theme ----
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    sceneCtrl.setTheme(theme);
    try { localStorage.setItem('terrain3d-theme', theme); } catch {}
  }
  try {
    const saved = localStorage.getItem('terrain3d-theme');
    if (saved === 'light' || saved === 'dark') applyTheme(saved);
  } catch {}
  themeBtn.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    applyTheme(next);
  });

  // Collapse panels on narrow screens initially
  if (window.innerWidth <= 820) {
    infoPanel.classList.add('is-collapsed');
    controlPanel.classList.add('is-collapsed');
    toggleInfoBtn.textContent = '+';
    toggleCtrlBtn.textContent = '+';
  }
  toggleInfoBtn.addEventListener('click', () => {
    const c = infoPanel.classList.toggle('is-collapsed');
    toggleInfoBtn.textContent = c ? '+' : '−';
  });
  toggleCtrlBtn.addEventListener('click', () => {
    const c = controlPanel.classList.toggle('is-collapsed');
    toggleCtrlBtn.textContent = c ? '+' : '−';
  });

  // ---- Featured Top Bar Pills ----
  function renderFeaturedStrip() {
    featuredStrip.innerHTML = '';
    for (const id of FEATURED_ORDER) {
      const f = window.FEATURED_COUNTRIES[id];
      if (!f) continue;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'feat-pill';
      btn.dataset.id = id;
      btn.textContent = `${f.flag} ${f.zh}`;
      btn.addEventListener('click', () => selectCountry(id));
      featuredStrip.appendChild(btn);
    }
  }
  renderFeaturedStrip();

  // ---- Build 3D Markers ----
  function rebuildMarkers(data) {
    markersLayer.innerHTML = '';
    markerItems = [];

    const addMarker = (opts) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = `geo-marker type-${opts.type}${opts.capital ? ' is-capital' : ''}`;
      const pill = document.createElement('span');
      pill.className = 'geo-marker-pill';
      pill.innerHTML = opts.html;
      const pin = document.createElement('span');
      pin.className = 'geo-marker-pin';
      const dot = document.createElement('span');
      dot.className = 'geo-marker-dot';
      el.append(pill, pin, dot);

      el.addEventListener('click', (e) => {
        e.stopPropagation();
        sceneCtrl.flyToLonLat(opts.lon, opts.lat, opts.elev);
        showLandmarkToast(opts);
      });

      markersLayer.appendChild(el);
      markerItems.push({ ...opts, el });
    };

    // 1. Peaks (highest priority)
    for (const p of data.peaks) {
      const elev = Math.max(p.elev || 0, Math.round(data.sampleElevation(p.lon, p.lat)));
      addMarker({
        type: 'peak',
        layer: 'peaks',
        priority: 100,
        title: p.zh,
        meta: `${p.elev.toLocaleString()} m`,
        note: p.note || `${p.en || ''} · 海拔 ${p.elev} 米`,
        lon: p.lon,
        lat: p.lat,
        elev,
        yOffset: 0.14,
        html: `▲ ${escapeHtml(p.zh)} <span class="m-sub">${p.elev.toLocaleString()}m</span>`
      });
    }

    // 2. Mountain ranges
    for (const m of data.mountains) {
      const elev = Math.max(data.sampleElevation(m.lon, m.lat), (m.elev || 1000) * 0.65);
      addMarker({
        type: 'mountain',
        layer: 'peaks',
        priority: 72,
        title: m.zh,
        meta: m.en || '山脉',
        note: m.note || '',
        lon: m.lon,
        lat: m.lat,
        elev,
        yOffset: 0.12,
        html: `${escapeHtml(m.zh)}`
      });
    }

    // 3. Cities (capital top priority)
    for (const c of data.cities) {
      const elev = data.sampleElevation(c.lon, c.lat);
      addMarker({
        type: 'city',
        layer: 'cities',
        capital: Boolean(c.capital),
        priority: c.capital ? 95 : 75,
        title: c.zh || c.en,
        meta: c.capital ? '首都' : '主要城市',
        note: c.note || `${c.en || ''} · 海拔约 ${Math.round(elev)} 米`,
        lon: c.lon,
        lat: c.lat,
        elev,
        yOffset: 0.08,
        html: `${c.capital ? '★ ' : ''}${escapeHtml(c.zh || c.en)}`
      });
    }

    // 4. Plains / Plateaus / Deltas
    for (const pl of data.plains) {
      const elev = data.sampleElevation(pl.lon, pl.lat);
      addMarker({
        type: 'plain',
        layer: 'plains',
        priority: 82,
        title: pl.zh,
        meta: pl.elev > 800 ? '高原' : '平原/三角洲',
        note: pl.note || '',
        lon: pl.lon,
        lat: pl.lat,
        elev,
        yOffset: 0.08,
        html: `${escapeHtml(pl.zh)}`
      });
    }

    // 5. Named Rivers (from snapped riverLabels, deduplicated by name)
    const seenRiverNames = new Set();
    const rLabels = data.riverLabels || [];
    for (const r of rLabels) {
      if (!r.zh || seenRiverNames.has(r.zh)) continue;
      seenRiverNames.add(r.zh);
      const elev = data.sampleElevation(r.lon, r.lat);
      addMarker({
        type: 'river',
        layer: 'rivers',
        priority: r.rank === 1 ? 66 : 48,
        title: r.zh,
        meta: r.en || '河流',
        note: `主要水系 · 沿途海拔约 ${Math.round(elev)} 米`,
        lon: r.lon,
        lat: r.lat,
        elev,
        yOffset: 0.05,
        html: `〰 ${escapeHtml(r.zh)}`
      });
    }
  }

  function isLayerOn(layerName) {
    if (layerName === 'peaks') return layerPeaks.checked;
    if (layerName === 'rivers') return layerRivers.checked;
    if (layerName === 'plains') return layerPlains.checked;
    if (layerName === 'cities') return layerCities.checked;
    return true;
  }

  // Project markers every frame with lightweight screen-space collision avoidance
  function updateMarkersProjection() {
    if (!currentData || markerItems.length === 0) return;
    const placed = [];
    // Sort by priority desc so capitals & highest peaks always win over nearby minor labels
    const sorted = markerItems.slice().sort((a, b) => b.priority - a.priority);

    for (const item of sorted) {
      if (!isLayerOn(item.layer)) {
        item.el.style.display = 'none';
        continue;
      }
      const pos = sceneCtrl.projectLonLatToScreen(item.lon, item.lat, item.elev, item.yOffset);
      if (!pos || pos.x < -60 || pos.x > window.innerWidth + 60 || pos.y < 52 || pos.y > window.innerHeight - 36) {
        item.el.style.display = 'none';
        continue;
      }
      item.el.style.display = 'flex';
      item.el.style.transform = `translate(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px) translate(-50%, -100%)`;
      item.el.style.zIndex = String(Math.round((1 - pos.depth) * 100));

      // Simple bounding collision check
      let overlaps = false;
      for (const p of placed) {
        if (Math.abs(pos.x - p.x) < 76 && Math.abs(pos.y - p.y) < 28) {
          overlaps = true;
          break;
        }
      }
      item.el.classList.toggle('is-faded', overlaps);
      if (!overlaps) placed.push(pos);
    }
  }

  // ---- Dynamic True Km Scale Bar ----
  const NICE_KM = [1, 2, 5, 10, 20, 50, 100, 200, 300, 500, 1000, 2000];
  let lastScaleText = '';
  function updateDynamicScaleBar() {
    if (!currentData) return;
    const kmPer100 = sceneCtrl.computeKmPer100Px();
    let bestKm = NICE_KM[0];
    for (const k of NICE_KM) {
      if (k <= kmPer100 * 1.25) bestKm = k;
    }
    const widthPx = Math.max(42, Math.min(132, (bestKm / kmPer100) * 100));
    const txt = `${bestKm.toLocaleString()} km`;
    scaleBar.style.width = `${widthPx.toFixed(0)}px`;
    if (txt !== lastScaleText) {
      scaleLabel.textContent = txt;
      lastScaleText = txt;
    }
  }

  // ---- Landmark Toast ----
  const TYPE_LABELS = {
    peak: '高峰',
    mountain: '山脉',
    plain: '平原 / 高原',
    river: '主要河流',
    city: '主要城市'
  };
  function showLandmarkToast(item) {
    ltType.textContent = item.capital ? '首都' : TYPE_LABELS[item.type] || '地标';
    ltTitle.textContent = item.title;
    ltMeta.textContent = item.meta || '';
    ltNote.textContent = item.note || `${item.lat.toFixed(2)}°N, ${item.lon.toFixed(2)}°E`;
    landmarkToast.hidden = false;
  }
  ltClose.addEventListener('click', () => { landmarkToast.hidden = true; });

  // ---- Info Panel Population ----
  function populateInfoPanel(data) {
    const { meta, featured, stats } = data;
    ctBadge.textContent = meta.iso2;
    ctName.textContent = meta.zh;
    ctEn.textContent = meta.en;

    infoArchetype.textContent = featured ? featured.archetype : `${meta.region} · 真实等比例地形`;
    infoTitleZh.textContent = meta.zh;
    infoTitleEn.textContent = meta.en;
    infoSummary.textContent = featured
      ? featured.summary
      : `${meta.zh}（${meta.en}）位于${meta.region}，首都为${meta.capital.zh}。国土东西跨度约 ${stats.widthKm.toLocaleString()} 公里、南北约 ${stats.heightKm.toLocaleString()} 公里，最高海拔约 ${Math.max(stats.maxElev, meta.maxElev || 0).toLocaleString()} 米。`;

    statWidth.textContent = `${stats.widthKm.toLocaleString()} km`;
    statHeight.textContent = `${stats.heightKm.toLocaleString()} km`;
    statMaxElev.textContent = `${Math.max(stats.maxElev, meta.maxElev || 0).toLocaleString()} m`;
    statArea.textContent =
      stats.areaKm2 >= 10000
        ? `${(stats.areaKm2 / 10000).toFixed(1)} 万 km²`
        : `${stats.areaKm2.toLocaleString()} km²`;

    legendRange.textContent = `${Math.max(0, stats.minElev)}m — ${stats.maxElev.toLocaleString()}m`;

    // Data source badge
    if (data.demSource === 'live-dem') {
      sourcePill.textContent = `🛰️ 实时卫星 DEM (z${data.demZoom})`;
      sourcePill.classList.remove('is-offline');
    } else {
      sourcePill.textContent = '⚡ 离线地形模型';
      sourcePill.classList.add('is-offline');
    }

    // Landmark quick-jump list
    landmarkList.innerHTML = '';
    const quickItems = [];
    for (const p of data.peaks.slice(0, 3)) {
      quickItems.push({ cls: 't-peak', tag: '峰', name: p.zh, meta: `${p.elev.toLocaleString()}m`, lon: p.lon, lat: p.lat, elev: p.elev, type: 'peak', note: p.note });
    }
    for (const pl of data.plains.slice(0, 3)) {
      quickItems.push({ cls: 't-plain', tag: pl.elev > 800 ? '原' : '平', name: pl.zh, meta: `${pl.elev}m`, lon: pl.lon, lat: pl.lat, elev: pl.elev, type: 'plain', note: pl.note });
    }
    for (const r of (data.riverLabels || []).slice(0, 2)) {
      quickItems.push({ cls: 't-river', tag: '河', name: r.zh, meta: '水系', lon: r.lon, lat: r.lat, elev: data.sampleElevation(r.lon, r.lat), type: 'river', note: `${r.zh} (${r.en || ''})` });
    }
    for (const c of data.cities.slice(0, 4)) {
      quickItems.push({ cls: 't-city', tag: c.capital ? '都' : '城', name: c.zh || c.en, meta: c.capital ? '首都' : '城市', lon: c.lon, lat: c.lat, elev: data.sampleElevation(c.lon, c.lat), type: 'city', capital: c.capital, note: c.note });
    }

    for (const q of quickItems) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lm-item';
      btn.innerHTML = `<span class="lm-tag ${q.cls}">${q.tag}</span><span class="lm-name">${escapeHtml(q.name)}</span><span class="lm-meta">${escapeHtml(q.meta)}</span>`;
      btn.addEventListener('click', () => {
        sceneCtrl.flyToLonLat(q.lon, q.lat, q.elev);
        showLandmarkToast({ ...q, title: q.name });
      });
      landmarkList.appendChild(btn);
    }

    // Preset cross-section availability
    if (data.presetProfile) {
      btnPresetProfile.disabled = false;
      btnPresetProfile.textContent = '📐 经典地形剖面';
      btnPresetProfile.title = data.presetProfile.name;
    } else {
      btnPresetProfile.disabled = false;
      btnPresetProfile.textContent = '📐 自动东西剖面';
      btnPresetProfile.title = '自动沿国境中线生成东西向海拔剖面';
    }

    // Highlight active featured pill
    featuredStrip.querySelectorAll('.feat-pill').forEach((p) => {
      p.classList.toggle('is-active', p.dataset.id === data.id);
    });
  }

  // ---- Load & Switch Country ----
  async function selectCountry(countryId) {
    const seq = ++loadSeq;
    const meta = window.WORLD_COUNTRY_BY_ID[countryId];
    if (!meta) return;

    closeCatalog();
    closeProfile();
    exitPickMode();
    landmarkToast.hidden = true;

    loadingTitle.textContent = `正在生成 ${meta.zh} (${meta.en}) 3D 地形…`;
    loadingSub.textContent = '加载高精度国界轮廓、河流与 AWS 卫星高程 DEM';
    loadingOverlay.hidden = false;

    try {
      const data = await window.GeoEngine.loadCountryTerrain(countryId, { gridRes: 240 });
      if (seq !== loadSeq) return; // superseded by newer selection

      currentData = data;
      const exag = data.defaultExag;
      exagSlider.value = String(exag);
      exagValue.textContent = `${Number(exag).toFixed(1)}×`;

      sceneCtrl.setCountryData(data, exag);
      populateInfoPanel(data);
      rebuildMarkers(data);

      try {
        history.replaceState(null, '', `#${meta.iso2}`);
      } catch {}
    } catch (err) {
      console.error(err);
      loadingTitle.textContent = '加载失败，请重试';
      loadingSub.textContent = err.message || '网络异常';
      setTimeout(() => { loadingOverlay.hidden = true; }, 1600);
      return;
    }

    loadingOverlay.hidden = true;
  }

  // ---- Studio Control Bindings ----
  styleSeg.addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    const style = btn.dataset.style;
    styleSeg.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
    legendBar.className = `legend-bar style-${style}`;
    sceneCtrl.setStyle(style);
  });

  function updateExag(val) {
    const num = Math.max(1, Math.min(100, Number(val)));
    exagSlider.value = String(num);
    exagValue.textContent = num === 1 ? '1.0× (真实)' : `${num.toFixed(1)}×`;
    sceneCtrl.setExaggeration(num);
  }
  exagSlider.addEventListener('input', (e) => updateExag(e.target.value));
  btnRealScale.addEventListener('click', () => updateExag(1));
  btnDefaultScale.addEventListener('click', () => {
    if (currentData) updateExag(currentData.defaultExag);
  });
  btnMaxScale.addEventListener('click', () => updateExag(100));

  function syncSun() {
    const az = Number(sunAzSlider.value);
    const el = Number(sunElSlider.value);
    sunAzVal.textContent = `${az}°`;
    sunElVal.textContent = `${el}°`;
    sceneCtrl.setSun(az, el);
  }
  sunAzSlider.addEventListener('input', syncSun);
  sunElSlider.addEventListener('input', syncSun);

  layerRivers.addEventListener('change', () => sceneCtrl.setLayerVisibility({ rivers: layerRivers.checked }));
  layerContours.addEventListener('change', () => sceneCtrl.setLayerVisibility({ contours: layerContours.checked }));
  layerPedestal.addEventListener('change', () => sceneCtrl.setLayerVisibility({ pedestal: layerPedestal.checked }));

  document.querySelectorAll('[data-cam]').forEach((btn) => {
    btn.addEventListener('click', () => sceneCtrl.setCameraPreset(btn.dataset.cam));
  });

  // ---- Interactive Cross-Section Profile ----
  function exitPickMode() {
    pickState = null;
    pickBanner.hidden = true;
    canvasHost.classList.remove('is-picking');
  }

  function closeProfile() {
    activeProfileSamples = null;
    profileDrawer.hidden = true;
    sceneCtrl.clearProfile();
  }

  btnCustomProfile.addEventListener('click', () => {
    if (!currentData) return;
    closeProfile();
    pickState = { step: 'A', pointA: null };
    pickBannerText.innerHTML = '请在 3D 地形上点击 <strong>起点 A</strong>';
    pickBanner.hidden = false;
    canvasHost.classList.add('is-picking');
  });
  pickCancelBtn.addEventListener('click', exitPickMode);
  profileCloseBtn.addEventListener('click', closeProfile);

  btnPresetProfile.addEventListener('click', () => {
    if (!currentData) return;
    exitPickMode();
    if (currentData.presetProfile) {
      showCrossSection(
        currentData.presetProfile.name,
        currentData.presetProfile.from,
        currentData.presetProfile.to
      );
    } else {
      // Auto West -> East midline profile inside country bounds
      const [minLon, minLat, maxLon, maxLat] = currentData.bbox;
      const midLat = (minLat + maxLat) * 0.5;
      const lonA = minLon + (maxLon - minLon) * 0.14;
      const lonB = maxLon - (maxLon - minLon) * 0.14;
      showCrossSection(`${currentData.meta.zh} · 东西向中线海拔剖面`, [lonA, midLat], [lonB, midLat]);
    }
  });

  function showCrossSection(title, ptA, ptB) {
    if (!currentData) return;
    const totalKm = window.GeoEngine.haversineKm(ptA[0], ptA[1], ptB[0], ptB[1]);
    const steps = 110;
    const samples = [];
    let minE = Infinity, maxE = -Infinity, gain = 0;

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const lon = ptA[0] + (ptB[0] - ptA[0]) * t;
      const lat = ptA[1] + (ptB[1] - ptA[1]) * t;
      const elev = Math.max(0, currentData.sampleElevation(lon, lat));
      if (elev < minE) minE = elev;
      if (elev > maxE) maxE = elev;
      if (i > 0 && elev > samples[i - 1].elev) gain += elev - samples[i - 1].elev;
      samples.push({ distKm: totalKm * t, lon, lat, elev });
    }

    activeProfileSamples = samples;
    sceneCtrl.drawProfileRibbon(samples);

    profileTitle.textContent = title;
    profileStats.innerHTML =
      `<span>跨度 ${totalKm.toFixed(0)} km</span>` +
      `<span>最高 ${Math.round(maxE).toLocaleString()} m</span>` +
      `<span>最低 ${Math.round(minE).toLocaleString()} m</span>` +
      `<span>累计爬升 +${Math.round(gain).toLocaleString()} m</span>`;

    renderProfileSvg(samples, totalKm, Math.max(100, maxE));
    profileDrawer.hidden = false;
  }

  function renderProfileSvg(samples, totalKm, maxElev) {
    const W = 760, H = 156;
    const padL = 48, padR = 16, padT = 16, padB = 26;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;
    const topVal = Math.ceil((maxElev * 1.12) / 100) * 100;

    const coords = samples.map((s) => {
      const x = padL + (s.distKm / Math.max(1, totalKm)) * innerW;
      const y = padT + innerH - (s.elev / Math.max(1, topVal)) * innerH;
      return [x, y];
    });

    const lineD = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c[0].toFixed(1)},${c[1].toFixed(1)}`).join(' ');
    const areaD = `${lineD} L${(padL + innerW).toFixed(1)},${padT + innerH} L${padL},${padT + innerH} Z`;

    let gridLines = '';
    for (let i = 0; i <= 3; i++) {
      const frac = i / 3;
      const y = padT + innerH * (1 - frac);
      const val = Math.round(topVal * frac);
      gridLines += `<line x1="${padL}" y1="${y}" x2="${padL + innerW}" y2="${y}" stroke="currentColor" stroke-opacity="0.12" stroke-dasharray="3 4"/>`;
      gridLines += `<text x="${padL - 8}" y="${y + 3}" text-anchor="end" fill="currentColor" fill-opacity="0.55" font-size="10" font-family="monospace">${val}m</text>`;
    }
    for (let i = 0; i <= 4; i++) {
      const frac = i / 4;
      const x = padL + innerW * frac;
      const km = Math.round(totalKm * frac);
      gridLines += `<text x="${x}" y="${H - 7}" text-anchor="middle" fill="currentColor" fill-opacity="0.55" font-size="10" font-family="monospace">${km} km</text>`;
    }

    profileSvg.innerHTML = `
      <defs>
        <linearGradient id="profFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f5b971" stop-opacity="0.48"/>
          <stop offset="100%" stop-color="#5eead4" stop-opacity="0.04"/>
        </linearGradient>
      </defs>
      ${gridLines}
      <path d="${areaD}" fill="url(#profFill)"/>
      <path d="${lineD}" fill="none" stroke="#f5b971" stroke-width="2.2" stroke-linejoin="round"/>
      <circle cx="${coords[0][0]}" cy="${coords[0][1]}" r="4.5" fill="#5eead4"/>
      <circle cx="${coords[coords.length - 1][0]}" cy="${coords[coords.length - 1][1]}" r="4.5" fill="#fb7185"/>
      <line id="profCursorLine" x1="0" y1="${padT}" x2="0" y2="${padT + innerH}" stroke="#f5b971" stroke-width="1" stroke-dasharray="2 2" visibility="hidden"/>
      <circle id="profCursorDot" cx="0" cy="0" r="4.5" fill="#f5b971" stroke="#fff" stroke-width="1.5" visibility="hidden"/>
    `;

    const cursorLine = profileSvg.querySelector('#profCursorLine');
    const cursorDot = profileSvg.querySelector('#profCursorDot');

    profileSvg.onpointermove = (e) => {
      const rect = profileSvg.getBoundingClientRect();
      const svgX = ((e.clientX - rect.left) / rect.width) * W;
      const frac = Math.max(0, Math.min(1, (svgX - padL) / innerW));
      const idx = Math.round(frac * (samples.length - 1));
      const s = samples[idx];
      const [cx, cy] = coords[idx];
      cursorLine.setAttribute('x1', cx);
      cursorLine.setAttribute('x2', cx);
      cursorLine.setAttribute('visibility', 'visible');
      cursorDot.setAttribute('cx', cx);
      cursorDot.setAttribute('cy', cy);
      cursorDot.setAttribute('visibility', 'visible');

      profileTooltip.hidden = false;
      profileTooltip.textContent = `${s.distKm.toFixed(0)} km · 海拔 ${Math.round(s.elev).toLocaleString()} m`;
      const tipLeft = Math.max(8, Math.min(rect.width - 170, ((cx / W) * rect.width) - 70));
      profileTooltip.style.left = `${tipLeft}px`;
      sceneCtrl.setBeaconAt(s.lon, s.lat, s.elev);
    };
    profileSvg.onpointerleave = () => {
      cursorLine.setAttribute('visibility', 'hidden');
      cursorDot.setAttribute('visibility', 'hidden');
      profileTooltip.hidden = true;
      sceneCtrl.setBeaconAt(null);
    };
  }

  // ---- Global Country Catalog Modal (175+ Countries) ----
  const REGIONS = ['精选', '全部', '亚洲', '欧洲', '北美洲', '南美洲', '非洲', '大洋洲'];

  function renderRegionTabs() {
    regionTabs.innerHTML = '';
    for (const r of REGIONS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `reg-tab${r === activeRegion ? ' is-active' : ''}`;
      btn.textContent = r === '精选' ? `★ 深度定制 (${FEATURED_ORDER.length})` : r;
      btn.addEventListener('click', () => {
        activeRegion = r;
        renderRegionTabs();
        renderCatalogGrid();
      });
      regionTabs.appendChild(btn);
    }
  }

  function renderCatalogGrid() {
    const q = catalogSearch.value.trim().toLowerCase();
    let list = window.WORLD_COUNTRIES;
    if (q) {
      list = list.filter(
        (c) =>
          c.zh.toLowerCase().includes(q) ||
          c.en.toLowerCase().includes(q) ||
          c.iso2.toLowerCase() === q ||
          c.capital.zh.toLowerCase().includes(q) ||
          c.capital.en.toLowerCase().includes(q)
      );
    } else if (activeRegion === '精选') {
      list = FEATURED_ORDER.map((id) => window.WORLD_COUNTRY_BY_ID[id]).filter(Boolean);
    } else if (activeRegion !== '全部') {
      list = list.filter((c) => c.region === activeRegion);
    }

    catalogGrid.innerHTML = '';
    for (const c of list) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cat-item${currentData && currentData.id === c.id ? ' is-selected' : ''}`;
      const badge = c.featured ? '<span class="cat-badge">深度定制</span>' : '';
      btn.innerHTML =
        `<div class="cat-top"><span class="cat-zh">${escapeHtml(c.zh)}</span>${badge}</div>` +
        `<div class="cat-en">${escapeHtml(c.en)} · ${escapeHtml(c.capital.zh)}</div>` +
        `<div class="cat-meta">最高 ${c.maxElev.toLocaleString()}m · ${c.region}</div>`;
      btn.addEventListener('click', () => selectCountry(c.id));
      catalogGrid.appendChild(btn);
    }

    if (list.length === 0) {
      catalogGrid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:36px;color:var(--muted)">未找到匹配国家，试试搜索中文或英文名</div>';
    }
  }

  function openCatalog() {
    catalogModal.hidden = false;
    countryTrigger.setAttribute('aria-expanded', 'true');
    renderRegionTabs();
    renderCatalogGrid();
    setTimeout(() => catalogSearch.focus(), 40);
  }
  function closeCatalog() {
    catalogModal.hidden = true;
    countryTrigger.setAttribute('aria-expanded', 'false');
  }

  countryTrigger.addEventListener('click', openCatalog);
  openCatalogBtn.addEventListener('click', openCatalog);
  closeCatalogBtn.addEventListener('click', closeCatalog);
  catalogModal.addEventListener('click', (e) => {
    if (e.target === catalogModal) closeCatalog();
  });
  catalogSearch.addEventListener('input', renderCatalogGrid);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!catalogModal.hidden) closeCatalog();
      else if (pickState) exitPickMode();
      else if (!profileDrawer.hidden) closeProfile();
    }
  });

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ---- Boot from URL hash (e.g. #VN, #CN, #CH) or default Vietnam ----
  function resolveInitialCountryId() {
    const hash = (window.location.hash || '').replace('#', '').trim().toUpperCase();
    if (hash) {
      if (hash === 'TW' || hash === '158') return '156';
      const byIso = window.WORLD_COUNTRIES.find((c) => c.iso2 === hash || c.id === hash);
      if (byIso) return byIso.id;
    }
    return DEFAULT_COUNTRY_ID;
  }

  selectCountry(resolveInitialCountryId());
})();

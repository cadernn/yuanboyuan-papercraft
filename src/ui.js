// 纸艺园博苑 — Diegetic Paper UI: Hand-Inked Ground Click Ring, Discovery Sparks,
// Fold-Out Cardstock Guide Sheet (游园手账), Postcard Stamp Strip, & Optional Felt-Piano Music.
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { synthFeltPiano, makeHallIR } from 'papercraft/lib/paper-music.js';
import { C, ISLANDS, SWAN_LAKE, JIANGNAN_POND, HANGZHOU_POND, AXIS_START, AXIS_END, BRIDGES, MOON_JETTY, EAST_PIER, LANDMARKS, MOOD_ORDER, SEASON_ORDER, WEATHER_ORDER, ROUTES } from './palette.js';

// ---- 1. Hand-Inked 3D Ground Click-Target Ring (paper-ui.md section 2) ----
export function createInkRing(scene) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const cx = 128, cy = 128, r = 92;
  const rnd = P2.rng(42);
  g.strokeStyle = '#3c2516';
  g.lineCap = 'round';
  g.lineJoin = 'round';
  // 9 uneven hand-inked dashes
  for (let i = 0; i < 9; i++) {
    const a0 = (i / 9) * Math.PI * 2 + (rnd() - 0.5) * 0.12;
    const span = ((Math.PI * 2) / 9) * (0.52 + rnd() * 0.14);
    g.lineWidth = (0.75 + rnd() * 0.5) * 8.5;
    g.globalAlpha = 0.55;
    g.beginPath();
    for (let s = 0; s <= 3; s++) {
      const a = a0 + (span * s) / 3;
      const rr = r * (0.97 + rnd() * 0.06);
      const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr;
      if (s === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.stroke();
  }
  // Small hand-inked center cross (two strokes of unequal width)
  const cr = 18;
  g.lineWidth = 7; g.globalAlpha = 0.58;
  g.beginPath(); g.moveTo(cx - cr, cy - cr * 0.8); g.lineTo(cx + cr, cy + cr * 0.9); g.stroke();
  g.lineWidth = 5;
  g.beginPath(); g.moveTo(cx + cr * 0.9, cy - cr); g.lineTo(cx - cr * 0.8, cy + cr * 0.85); g.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({
    map: tex, transparent: true, opacity: 0, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -2,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.visible = false;
  scene.add(mesh);

  let mode = 'idle'; // 'in' | 'hold' | 'out' | 'idle'
  let t = 0;

  return {
    show(x, y, z) {
      mesh.position.set(x, y + 0.06, z);
      mesh.rotation.z = ((Math.sin(x * 12.9 + z * 78.2) * 43758.5) % 1) * Math.PI * 2;
      mesh.visible = true;
      mode = 'in';
      t = 0;
    },
    fadeOut() {
      if (mode === 'in' || mode === 'hold') { mode = 'out'; t = 0; }
    },
    update(dt) {
      if (mode === 'idle') return;
      t += dt;
      if (mode === 'in') {
        mat.opacity = Math.min(0.82, (t / 0.12) * 0.82);
        if (t >= 0.12) mode = 'hold';
      } else if (mode === 'out') {
        mat.opacity = Math.max(0, 0.82 * (1 - t / 0.85));
        if (t >= 0.85) { mode = 'idle'; mesh.visible = false; }
      }
    },
  };
}

// ---- 2. Paper Discovery Sparks (paper-ui.md section 2) ----
export function createPaperSparks(scene) {
  const geo = new THREE.PlaneGeometry(0.28, 0.22);
  const sparks = [];
  const rnd = P2.rng(88);

  return {
    burst(x, y, z, color = '#ffc860', count = 9) {
      for (let i = 0; i < count; i++) {
        const mat = new THREE.MeshBasicMaterial({
          color: i % 3 === 0 ? '#f6e7c4' : color,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.95,
        });
        const m = new THREE.Mesh(geo, mat);
        const ang = (i / count) * Math.PI * 2 + rnd() * 0.5;
        const spd = 0.7 + rnd() * 1.1;
        m.position.set(x + Math.cos(ang) * 0.3, y, z + Math.sin(ang) * 0.3);
        m.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
        scene.add(m);
        sparks.push({
          m, mat,
          vx: Math.cos(ang) * spd,
          vy: 2.2 + rnd() * 1.6,
          vz: Math.sin(ang) * spd,
          life: 0,
          maxLife: 0.9 + rnd() * 0.45,
          phase: rnd() * 6.28,
        });
      }
    },
    update(dt) {
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          scene.remove(s.m);
          s.mat.dispose();
          sparks.splice(i, 1);
          continue;
        }
        const u = s.life / s.maxLife;
        s.m.position.x += s.vx * dt;
        s.m.position.y += s.vy * (1 - u * 0.55) * dt;
        s.m.position.z += s.vz * dt;
        s.m.rotation.y += dt * 4.5;
        s.m.scale.x = 0.55 + 0.45 * Math.abs(Math.sin(s.life * 9 + s.phase));
        s.mat.opacity = Math.max(0, 1 - u * u);
      }
    },
  };
}

// ---- 3. Multi-Track Traditional Chinese Storybook Music (梁祝为主 · 随机循环, paper-music.js felt piano) ----
export function createCoastalMusic() {
  let ctx = null, playing = false, master = null, notes = new Map();
  let beatDur = 0.95;                 // ~63 bpm，抒情慢板（梁祝更舒缓）
  let beatN = 0, trackIdx = 0, timer = 0;   // 默认第一首 = 梁祝
  let onChange = null;

  // 宫商角徵羽 = do re mi so la (major pentatonic), tonic 用 宫 的 MIDI (octave 4)
  const DEG = [0, 2, 4, 7, 9];
  const midi = (tonic, deg, oct) => tonic + DEG[deg] + 12 * (oct - 4);

  // 曲库: 梁祝权重最高（园博苑听得最多），其余传统名曲随机循环。
  const TRACKS = [
    { name: '梁祝', tonic: 62, weight: 3, mel: [
      // 第一乐句: 3 5 6 1̇ | 2̇—— 1̇ 6 | 5—— 3 5 | 6 5 3 2 | 1———
      [2,4,1],[3,4,1],[4,4,1],[0,5,1], [1,5,2],[0,5,1],[4,4,1], [3,4,2],[2,4,1],[3,4,1], [4,4,1],[3,4,1],[2,4,1],[1,4,1], [0,4,3],
      // 第二乐句（变尾）: 3 5 6 1̇ | 2̇—— 1̇ 6 | 5—— 3 5 | 6 5 3 2 | 1———
      [2,4,1],[3,4,1],[4,4,1],[0,5,1], [1,5,2],[0,5,1],[4,4,1], [3,4,2],[2,4,1],[3,4,1], [4,4,1],[3,4,1],[2,4,1],[0,4,4],
    ] },
    { name: '茉莉花', tonic: 67, weight: 2, mel: [
      [2,4,1],[2,4,1],[3,4,1],[4,4,1],[0,5,1],[4,4,1],[3,4,1],[4,4,1],
      [3,4,1],[2,4,1],[3,4,1],[2,4,1],[1,4,1],[0,4,2],
      [2,4,1],[2,4,1],[3,4,1],[4,4,1],[0,5,1],[4,4,1],[3,4,1],[4,4,1],
      [3,4,1],[2,4,1],[1,4,1],[0,4,2],
    ] },
    { name: '康定情歌', tonic: 62, weight: 1, mel: [
      [0,4,1],[1,4,1],[2,4,1],[3,4,1],[4,4,1],[3,4,1],[2,4,1],[1,4,1],
      [0,4,1],[1,4,1],[2,4,1],[3,4,1],[4,4,1],[3,4,1],[2,4,1],[0,4,2],
      [0,4,1],[1,4,1],[2,4,1],[3,4,1],[4,4,1],[3,4,1],[2,4,1],[1,4,1],
      [0,4,1],[1,4,1],[2,4,1],[3,4,2],[0,4,2],
    ] },
    { name: '紫竹调', tonic: 67, weight: 1, mel: [
      [2,4,1],[3,4,1],[4,4,1],[3,4,1],[2,4,1],[1,4,1],[0,4,1],[1,4,1],
      [2,4,1],[2,4,1],[3,4,1],[4,4,1],[0,5,1],[4,4,1],[3,4,1],[2,4,2],
      [2,4,1],[3,4,1],[4,4,1],[3,4,1],[2,4,1],[1,4,1],[0,4,1],[1,4,1],
      [3,4,1],[2,4,1],[1,4,1],[0,4,2],
    ] },
    { name: '渔舟唱晚', tonic: 62, weight: 1, mel: [
      [0,5,1],[4,4,1],[3,4,1],[4,4,1],[0,5,1],[4,4,1],[3,4,2],
      [2,4,1],[3,4,1],[2,4,1],[1,4,1],[0,4,2],
      [0,5,1],[4,4,1],[3,4,1],[4,4,1],[0,5,1],[4,4,1],[3,4,1],[2,4,1],
      [1,4,1],[0,4,2],
    ] },
    { name: '彩云追月', tonic: 67, weight: 1, mel: [
      [3,4,1],[4,4,1],[0,5,1],[1,5,1],[0,5,1],[4,4,1],[3,4,2],
      [2,4,1],[3,4,1],[2,4,1],[1,4,1],[0,4,2],
      [3,4,1],[4,4,1],[0,5,1],[1,5,1],[0,5,1],[4,4,1],[3,4,1],[2,4,1],
      [1,4,1],[0,4,2],
    ] },
    { name: '月光下的凤尾竹', tonic: 62, weight: 1, mel: [
      [0,5,1],[1,5,1],[0,5,1],[4,4,1],[3,4,2],
      [2,4,1],[3,4,1],[2,4,1],[1,4,2],
      [0,5,1],[1,5,1],[0,5,1],[4,4,1],[3,4,1],[2,4,1],[1,4,1],[0,4,2],
    ] },
    { name: '高山流水', tonic: 69, weight: 1, mel: [
      [0,4,1],[1,4,1],[2,4,1],[3,4,2],[2,4,1],[1,4,1],[0,4,2],
      [1,4,1],[2,4,1],[3,4,1],[4,4,2],[3,4,1],[2,4,1],[1,4,2],
      [0,4,1],[1,4,1],[2,4,1],[3,4,2],[2,4,1],[1,4,1],[0,4,2],
    ] },
  ];

  function ensureInit() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.34;
    const conv = ctx.createConvolver();
    conv.buffer = makeHallIR(ctx, { duration: 2.2, seed: 23, lpHz: 2100 });
    const dry = ctx.createGain(); dry.gain.value = 0.8;
    const wet = ctx.createGain(); wet.gain.value = 0.34;
    master.connect(dry); dry.connect(ctx.destination);
    master.connect(wet); wet.connect(conv); conv.connect(ctx.destination);
  }

  function playNote(midiNote, vel = 0.22, delay = 0) {
    if (!ctx) return;
    let buf = notes.get(midiNote);
    if (!buf) {
      const pcm = synthFeltPiano(midiNote, 17 + midiNote, ctx.sampleRate, { warmth: 1.18 });
      buf = ctx.createBuffer(1, pcm.length, ctx.sampleRate);
      buf.copyToChannel(pcm, 0);
      notes.set(midiNote, buf);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.value = vel;
    src.connect(g); g.connect(master);
    src.start(ctx.currentTime + delay);
  }

  function pickTrack() {
    let total = 0;
    for (const t of TRACKS) total += t.weight;
    let r = Math.random() * total, idx = 0;
    for (let i = 0; i < TRACKS.length; i++) { r -= TRACKS[i].weight; if (r <= 0) { idx = i; break; } }
    if (idx === trackIdx && TRACKS.length > 1) idx = (idx + 1) % TRACKS.length;
    return idx;
  }

  function tick() {
    if (!playing || !ctx) return;
    const track = TRACKS[trackIdx];
    // 旋律：按当前拍子上方匹配起始音符
    let acc = 0;
    for (const [deg, oct, beats] of track.mel) {
      if (Math.abs(acc - beatN) < 0.01) playNote(midi(track.tonic, deg, oct), 0.32, 0);
      acc += beats;
    }
    const totalBeats = track.mel.reduce((s, [, , b]) => s + b, 0);
    // 低音与五声音阶分解和弦伴奏（柔和不压主旋律）
    if (beatN % 4 === 0) {
      playNote(track.tonic - 12, 0.14, 0);
      [0, 2, 4].forEach((d, i) => playNote(midi(track.tonic, d, 4) - 12, 0.07, 0.05 + i * 0.11));
    } else if (beatN % 2 === 0) {
      playNote(track.tonic + 7 - 12, 0.09, 0);
    }
    beatN++;
    if (beatN >= totalBeats) {
      trackIdx = pickTrack();
      beatN = 0;
      onChange?.(TRACKS[trackIdx].name);
    }
    timer = window.setTimeout(tick, beatDur * 1000);
  }

  document.addEventListener('visibilitychange', () => {
    if (!playing) return;
    if (document.hidden) {
      clearTimeout(timer);
    } else if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      clearTimeout(timer);
      timer = window.setTimeout(tick, 220);
    }
  });

  return {
    get playing() { return playing; },
    get currentTrack() { return trackIdx >= 0 ? TRACKS[trackIdx].name : ''; },
    set onChange(fn) { onChange = fn; },
    toggle() {
      ensureInit();
      if (ctx.state === 'suspended') ctx.resume();
      playing = !playing;
      if (playing) {
        if (trackIdx < 0) trackIdx = 0;   // 默认梁祝
        beatN = 0;
        onChange?.(TRACKS[trackIdx].name);
        clearTimeout(timer);
        tick();
      } else {
        clearTimeout(timer);
      }
      return playing;
    },
    next() {   // 手动切下一曲（可选）
      if (!playing) return;
      trackIdx = pickTrack(); beatN = 0; clearTimeout(timer); tick();
      onChange?.(TRACKS[trackIdx].name);
    },
    // 强制开始（默认梁祝，供首次手势/演示视频调用）
    play() {
      if (playing) return playing;
      ensureInit();
      if (ctx.state === 'suspended') ctx.resume();
      playing = true;
      if (trackIdx < 0) trackIdx = 0;
      beatN = 0;
      onChange?.(TRACKS[trackIdx].name);
      clearTimeout(timer);
      tick();
      return playing;
    },
    chime() {
      if (!ctx || ctx.state !== 'running') return;
      playNote(76, 0.22, 0);
      playNote(81, 0.2, 0.13);
      playNote(84, 0.24, 0.27);
    },
    /** A single felt-piano note on demand (踏琴键 / 鱼食 / 任何世界内互动): works even while the BGM is muted. */
    playMidi(midiNote, vel = 0.28) {
      ensureInit();
      if (ctx.state === 'suspended') ctx.resume();
      playNote(midiNote, vel, 0);
    },
  };
}

// ---- 4. Fold-Out Cream Cardstock Guide Sheet (游园手账), Postcard Strip & 3D Overview Pins ----
export function createPaperUI({
  onSelectLandmark, onCycleMood, onCycleSeason, onCycleWeather, onCycleOutfit, onCycleQuality, onToggleFly,
  onToggleFold, onToggleOverview, onOverviewZoom, onOverviewReset, onInteract, onRouteChange, takePostcard,
  getHeroPos, isCapture,
}) {
  const root = document.getElementById('paper-ui');
  if (isCapture && root) {
    root.style.display = 'none';
    return {
      markVisited() {},
      updateMoodLabel() {},
      updateSeasonLabel() {},
      updateWeatherLabel() {},
      updateOutfitLabel() {},
      updateQualityLabel() {},
      updateFlyLabel() {},
      updateFoldLabel() {},
      setOverviewActive() {},
      updateOverviewPins() {},
      updateCoords() {},
      hideHint() {},
      setRouteActive() {},
      getRouteActive: () => null,
      getRouteNextStop: () => null,
      isVisited: () => false,
      showStampCard() {},
      isSheetOpen: () => false,
    };
  }

  const STORAGE_KEY = 'yby_stamps_v1';
  const visited = new Set();
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (Array.isArray(raw)) raw.forEach((id) => { if (typeof id === 'string') visited.add(id); });
  } catch {}
  const saveVisited = () => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...visited])); } catch {}
  };
  const music = createCoastalMusic();
  let sheetOpen = false;
  let overviewActive = false;
  let postcardTimer = 0;

  const els = {
    hint:         document.getElementById('hint'),
    menuDock:     document.getElementById('menu-dock'),
    menuToggle:   document.getElementById('btn-menu-toggle'),
    flyBtn:       document.getElementById('btn-fly'),
    overviewBtn:  document.getElementById('btn-overview'),
    guideBtn:     document.getElementById('btn-guide'),
    stampBadge:   document.getElementById('stamp-count'),
    moodBtn:      document.getElementById('btn-mood'),
    seasonBtn:    document.getElementById('btn-season'),
    weatherBtn:   document.getElementById('btn-weather'),
    outfitBtn:    document.getElementById('btn-outfit'),
    qualityBtn:   document.getElementById('btn-quality'),
    photoBtn:     document.getElementById('btn-photo'),
    routeTabs:    document.getElementById('route-tabs'),
    foldBtn:      document.getElementById('btn-fold'),
    musicBtn:     document.getElementById('btn-music'),
    sheetWrap:    document.getElementById('guide-sheet-wrap'),
    sheetClose:   document.getElementById('btn-sheet-close'),
    mapCanvas:    document.getElementById('guide-map-canvas'),
    stampList:    document.getElementById('stamp-list'),
    postcard:     document.getElementById('postcard'),
    pcSeal:       document.getElementById('pc-seal'),
    pcTitle:      document.getElementById('pc-title'),
    pcIsland:     document.getElementById('pc-island'),
    pcDesc:       document.getElementById('pc-desc'),
    ovPins:       document.getElementById('overview-pins'),
    ovBar:        document.getElementById('overview-bar'),
    ovZoomIn:     document.getElementById('btn-ov-in'),
    ovZoomOut:    document.getElementById('btn-ov-out'),
    ovReset:      document.getElementById('btn-ov-reset'),
    ovExit:       document.getElementById('btn-ov-exit'),
    coordHero:    document.getElementById('coord-hero'),
    coordZone:    document.getElementById('coord-zone'),
    coordCopy:    document.getElementById('btn-coord-copy'),
  };
  let lastCoordText = '';
  let copyTimer = 0;
  let menuOpen = false;

  const setMenuOpen = (open) => {
    menuOpen = !!open;
    els.menuDock?.classList.toggle('open', menuOpen);
  };
  const setTabText = (btn, label, keyText) => {
    if (!btn) return;
    btn.innerHTML = `<span>${label}</span><span class="k-tag">${keyText}</span>`;
  };

  els.menuToggle?.addEventListener('click', (e) => { e.stopPropagation(); setMenuOpen(!menuOpen); });
  window.addEventListener('pointerdown', (e) => {
    if (menuOpen && els.menuDock && !els.menuDock.contains(e.target)) setMenuOpen(false);
  });

  function copyCurrentCoord() {
    if (!lastCoordText) return;
    navigator.clipboard?.writeText(lastCoordText).catch(() => {});
    if (els.coordCopy) {
      els.coordCopy.textContent = '已复制';
      clearTimeout(copyTimer);
      copyTimer = window.setTimeout(() => { els.coordCopy.textContent = '复制'; }, 1400);
    }
  }
  els.coordCopy?.addEventListener('click', (e) => { e.stopPropagation(); copyCurrentCoord(); });

  // Pre-generate cream cardstock texture once for the map sheet
  const stockCanvas = P2.paperSheet({ size: 256, color: '#efe2c7', seed: 19, fibres: 1.2, mottle: 0.06 });

  // Build floating 3D paper pin elements for all 18 landmarks (shown ONLY in 3D Overview Mode!)
  const pinEls = LANDMARKS.map((lm) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = visited.has(lm.id) ? 'ov-pin stamped' : 'ov-pin';
    btn.innerHTML = `<span class="ov-seal">${lm.stamp}</span><span class="ov-name">${lm.name.split(' · ')[0]}</span>`;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      onSelectLandmark?.(lm);
    });
    els.ovPins?.appendChild(btn);
    return { lm, el: btn };
  });

  // ---- 精选路线：手账顶部标签 + 地图连线 + 3D 纸箭头指引 ----
  let activeRouteId = null;
  const activeRoute = () => ROUTES.find((r) => r.id === activeRouteId) || null;
  const routeNextStop = () => {
    const r = activeRoute();
    if (!r) return null;
    for (const id of r.stops) if (!visited.has(id)) return LANDMARKS.find((lm) => lm.id === id) || null;
    return null;
  };
  function paintRoutePins() {
    const r = activeRoute();
    const stops = new Set(r ? r.stops : []);
    const next = routeNextStop();
    for (const p of pinEls) {
      const el = p.el;
      el.classList.toggle('route-stop', stops.has(p.lm.id));
      el.classList.toggle('route-next', !!next && next.id === p.lm.id);
      el.classList.toggle('stamped', visited.has(p.lm.id));
    }
  }
  function renderRouteTabs() {
    if (!els.routeTabs) return;
    els.routeTabs.innerHTML = '';
    const mk = (id, label) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `route-tab${activeRouteId === id ? ' on' : ''}`;
      b.textContent = label;
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        setRouteActive(activeRouteId === id ? null : id);
      });
      els.routeTabs.appendChild(b);
    };
    for (const r of ROUTES) mk(r.id, r.label);
    if (activeRouteId) mk(null, '清除路线');
  }
  function setRouteActive(id) {
    activeRouteId = ROUTES.some((r) => r.id === id) ? id : null;
    renderRouteTabs();
    paintRoutePins();
    renderStampList();
    if (sheetOpen) drawGuideMap();
    onRouteChange?.(activeRoute());
    const next = routeNextStop();
    if (activeRouteId && !next) music.chime();
  }
  paintRoutePins();
  renderRouteTabs();

  const _proj = new THREE.Vector3();
  let cachedCanvasRect = null, cachedCanvasEl = null;
  window.addEventListener('resize', () => { cachedCanvasRect = null; });

  // World -> guide map canvas projection (covers all 6 true-proportion real islands at 1:12.5, NO East Peninsula!)
  const MAP_BOUNDS = { x0: -116, x1: 66, z0: -110, z1: 102 };
  const mapProject = (wx, wz, W, H) => {
    const pad = 22;
    const u = (wx - MAP_BOUNDS.x0) / (MAP_BOUNDS.x1 - MAP_BOUNDS.x0);
    const v = (wz - MAP_BOUNDS.z0) / (MAP_BOUNDS.z1 - MAP_BOUNDS.z0);
    return [pad + u * (W - pad * 2), pad + v * (H - pad * 2)];
  };

  function drawGuideMap() {
    const canvas = els.mapCanvas;
    if (!canvas) return;
    const W = canvas.width, H = canvas.height;
    const g = canvas.getContext('2d');
    const rnd = P2.rng(77);

    // 1. Cream cardstock base
    g.fillStyle = '#efe2c7';
    g.fillRect(0, 0, W, H);

    // 2. Subtle graticule & coastal bay wash
    g.fillStyle = 'rgba(106, 164, 180, 0.34)';
    g.fillRect(16, 16, W - 32, H - 32);
    g.strokeStyle = 'rgba(90, 58, 40, 0.08)';
    g.lineWidth = 1;
    for (let x = 40; x < W - 20; x += 48) { g.beginPath(); g.moveTo(x, 16); g.lineTo(x, H - 16); g.stroke(); }
    for (let y = 40; y < H - 20; y += 48) { g.beginPath(); g.moveTo(16, y); g.lineTo(W - 16, y); g.stroke(); }

    // 3. Draw all 5 walkable islands as torn cream/sage watercolor shapes
    for (const isl of ISLANDS) {
      if (isl.decorative) continue;
      g.beginPath();
      isl.poly.forEach(([px, pz], idx) => {
        const [mx, my] = mapProject(px, pz, W, H);
        if (idx === 0) g.moveTo(mx, my); else g.lineTo(mx, my);
      });
      g.closePath();
      g.fillStyle = '#d8dcc0';
      g.fill();
      g.strokeStyle = 'rgba(72, 52, 34, 0.55)';
      g.lineWidth = 1.6;
      g.stroke();

      // Island name in hand-printed serif
      const [cx, cy] = mapProject(isl.cx, isl.cz, W, H);
      g.fillStyle = 'rgba(72, 48, 30, 0.58)';
      g.font = '600 12px "Songti SC","Noto Serif SC",Georgia,serif';
      g.textAlign = 'center';
      g.fillText(isl.name, cx, cy + 4);
    }

    // 3b. Draw Swan Café Pond, Jiangnan Pond & Hangzhou Three-Pools Pond
    for (const lake of [SWAN_LAKE, JIANGNAN_POND, HANGZHOU_POND]) {
      g.beginPath();
      lake.poly.forEach(([px, pz], idx) => {
        const [mx, my] = mapProject(px, pz, W, H);
        if (idx === 0) g.moveTo(mx, my); else g.lineTo(mx, my);
      });
      g.closePath();
      g.fillStyle = 'rgba(86, 150, 188, 0.72)';
      g.fill();
      g.strokeStyle = 'rgba(72, 52, 34, 0.45)';
      g.lineWidth = 1.1;
      g.stroke();
    }

    // 3c. Faint dashed ceremonial straight axis line (南门 -> 海上月光环)
    {
      const [ax0, ay0] = mapProject(AXIS_START[0], AXIS_START[1], W, H);
      const [ax1, ay1] = mapProject(AXIS_END[0], AXIS_END[1], W, H);
      g.save();
      g.strokeStyle = 'rgba(138, 66, 36, 0.42)';
      g.lineWidth = 1.6;
      g.setLineDash([4, 3]);
      g.beginPath(); g.moveTo(ax0, ay0); g.lineTo(ax1, ay1); g.stroke();
      g.restore();
    }

    // 4. Draw the 4 arch bridges & Moon Viewing Jetty
    g.strokeStyle = '#6c4930';
    g.lineWidth = 4;
    for (const b of BRIDGES) {
      const dx = Math.sin(b.yaw) * (b.span * 0.5);
      const dz = Math.cos(b.yaw) * (b.span * 0.5);
      const [x0, y0] = mapProject(b.x - dx, b.z - dz, W, H);
      const [x1, y1] = mapProject(b.x + dx, b.z + dz, W, H);
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      g.strokeStyle = '#f3ebd8'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      g.strokeStyle = '#6c4930'; g.lineWidth = 4;
    }
    const [jx0, jy0] = mapProject(MOON_JETTY.x, MOON_JETTY.z, W, H);
    const [jx1, jy1] = mapProject(MOON_JETTY.endX, MOON_JETTY.endZ, W, H);
    g.strokeStyle = '#7c4e2e'; g.lineWidth = 3.5;
    g.beginPath(); g.moveTo(jx0, jy0); g.lineTo(jx1, jy1); g.stroke();
    const [ex0, ey0] = mapProject(EAST_PIER.xStart, EAST_PIER.z, W, H);
    const [ex1, ey1] = mapProject(EAST_PIER.xEnd, EAST_PIER.z, W, H);
    g.beginPath(); g.moveTo(ex0, ey0); g.lineTo(ex1, ey1); g.stroke();

    // 5. Landmark pins (collected = vermilion ink seal; unvisited = soft blind-print ring)
    for (const lm of LANDMARKS) {
      const [lx, ly] = mapProject(lm.x, lm.z, W, H);
      const ok = visited.has(lm.id);
      g.beginPath();
      g.arc(lx, ly, ok ? 10.5 : 8.5, 0, Math.PI * 2);
      g.fillStyle = ok ? 'rgba(196, 62, 46, 0.88)' : 'rgba(244, 234, 212, 0.85)';
      g.fill();
      g.strokeStyle = ok ? '#7d2016' : 'rgba(90, 58, 40, 0.55)';
      g.lineWidth = 1.6;
      g.stroke();

      g.fillStyle = ok ? '#fbf3e0' : 'rgba(72, 46, 30, 0.72)';
      g.font = '700 9px "Songti SC","Noto Serif SC",Georgia,serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(lm.stamp.slice(0, 1), lx, ly + 0.5);
    }

    // 6. Live 黄未宝 pin
    const hp = getHeroPos?.();
    if (hp) {
      const [hx, hy] = mapProject(hp.x, hp.z, W, H);
      g.beginPath();
      g.arc(hx, hy, 6.5, 0, Math.PI * 2);
      g.fillStyle = '#3d6ea4';
      g.fill();
      g.strokeStyle = '#fbf6ea';
      g.lineWidth = 2.2;
      g.stroke();
    }

    // 6b. 当前精选路线：朱红虚线串起打卡点，下一个未打卡点画成圆环
    const rNow = activeRoute();
    if (rNow) {
      const pts = rNow.stops.map((id) => LANDMARKS.find((lm) => lm.id === id)).filter(Boolean);
      g.save();
      g.strokeStyle = 'rgba(184, 59, 44, 0.82)';
      g.lineWidth = 2.4;
      g.setLineDash([7, 6]);
      g.beginPath();
      pts.forEach((lm, i) => {
        const [px, py] = mapProject(lm.x, lm.z, W, H);
        if (i) g.lineTo(px, py); else g.moveTo(px, py);
      });
      g.stroke();
      g.setLineDash([]);
      const nx = routeNextStop();
      if (nx) {
        const [px, py] = mapProject(nx.x, nx.z, W, H);
        g.strokeStyle = '#b83b2c';
        g.lineWidth = 2.2;
        g.beginPath(); g.arc(px, py, 15, 0, Math.PI * 2); g.stroke();
      }
      g.restore();
    }

    // 7. Atlas neatline frame + compass rose
    g.strokeStyle = 'rgba(78, 50, 32, 0.72)';
    g.lineWidth = 1.8;
    g.strokeRect(10, 10, W - 20, H - 20);
    g.strokeStyle = 'rgba(78, 50, 32, 0.42)';
    g.lineWidth = 0.9;
    g.strokeRect(15, 15, W - 30, H - 30);

    // Compass N
    const cx = W - 40, cy = 42;
    g.strokeStyle = '#5a3a28'; g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(cx, cy - 12); g.lineTo(cx, cy + 12); g.moveTo(cx - 10, cy); g.lineTo(cx + 10, cy); g.stroke();
    g.fillStyle = '#b84232';
    g.beginPath(); g.moveTo(cx, cy - 14); g.lineTo(cx - 4, cy - 3); g.lineTo(cx + 4, cy - 3); g.closePath(); g.fill();
    g.font = '700 10px Georgia, serif'; g.textAlign = 'center'; g.fillText('N', cx, cy - 19);

    // Multiply cardstock fibres over the entire map print!
    g.save();
    g.globalCompositeOperation = 'multiply';
    g.globalAlpha = 0.52;
    g.fillStyle = g.createPattern(stockCanvas, 'repeat');
    g.fillRect(0, 0, W, H);
    g.restore();
    void rnd;
  }

  function renderStampList() {
    if (!els.stampList) return;
    els.stampList.innerHTML = '';
    for (const lm of LANDMARKS) {
      const ok = visited.has(lm.id);
      const item = document.createElement('button');
      item.type = 'button';
      item.className = `stamp-item${ok ? ' stamped' : ''}`;
      item.innerHTML = `
        <span class="seal-chip">${lm.stamp}</span>
        <span class="stamp-meta">
          <strong>${lm.name}</strong>
          <small>${lm.island}${ok ? ' · 已打卡' : ' · 点击前往'}</small>
        </span>
      `;
      item.addEventListener('click', () => {
        setSheet(false);
        onSelectLandmark?.(lm);
      });
      els.stampList.appendChild(item);
    }
    if (els.stampBadge) els.stampBadge.textContent = `${visited.size}/${LANDMARKS.length}`;
  }

  function setSheet(open) {
    sheetOpen = open;
    if (els.sheetWrap) els.sheetWrap.classList.toggle('open', open);
    if (open) {
      renderStampList();
      drawGuideMap();
    }
  }

  // Click directly on a landmark pin inside the hand-inked map canvas!
  els.mapCanvas?.addEventListener('click', (e) => {
    const rect = els.mapCanvas.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * els.mapCanvas.width;
    const my = ((e.clientY - rect.top) / rect.height) * els.mapCanvas.height;
    let best = null, bestD = 26;
    for (const lm of LANDMARKS) {
      const [lx, ly] = mapProject(lm.x, lm.z, els.mapCanvas.width, els.mapCanvas.height);
      const d = Math.hypot(mx - lx, my - ly);
      if (d < bestD) { bestD = d; best = lm; }
    }
    if (best) {
      setSheet(false);
      onSelectLandmark?.(best);
    }
  });

  function showPostcard(lm, isNew) {
    if (!els.postcard) return;
    els.pcSeal.textContent = lm.stamp;
    els.pcTitle.textContent = lm.name;
    els.pcIsland.textContent = `${lm.island} · ${isNew ? '新收集纸艺印章' : '重游印记'} (${visited.size}/${LANDMARKS.length})`;
    els.pcDesc.textContent = lm.desc;
    els.postcard.classList.add('show');
    clearTimeout(postcardTimer);
    postcardTimer = window.setTimeout(() => els.postcard.classList.remove('show'), 5200);
  }

  // Wire buttons
  els.flyBtn?.addEventListener('click', (e) => { e.stopPropagation(); onToggleFly?.(); });
  els.overviewBtn?.addEventListener('click', (e) => { e.stopPropagation(); onToggleOverview?.(); });
  els.ovZoomIn?.addEventListener('click', (e) => { e.stopPropagation(); onOverviewZoom?.(0.82); });
  els.ovZoomOut?.addEventListener('click', (e) => { e.stopPropagation(); onOverviewZoom?.(1.22); });
  els.ovReset?.addEventListener('click', (e) => { e.stopPropagation(); onOverviewReset?.(); });
  els.ovExit?.addEventListener('click', (e) => { e.stopPropagation(); onToggleOverview?.(false); });
  els.guideBtn?.addEventListener('click', (e) => { e.stopPropagation(); setMenuOpen(false); setSheet(!sheetOpen); });
  els.sheetClose?.addEventListener('click', () => setSheet(false));
  els.sheetWrap?.addEventListener('click', (e) => { if (e.target === els.sheetWrap) setSheet(false); });
  els.moodBtn?.addEventListener('click', (e) => { e.stopPropagation(); onCycleMood?.(); });
  els.seasonBtn?.addEventListener('click', (e) => { e.stopPropagation(); onCycleSeason?.(); });
  els.weatherBtn?.addEventListener('click', (e) => { e.stopPropagation(); onCycleWeather?.(); });
  els.outfitBtn?.addEventListener('click', (e) => { e.stopPropagation(); onCycleOutfit?.(); });
  els.qualityBtn?.addEventListener('click', (e) => { e.stopPropagation(); onCycleQuality?.(); });
  els.photoBtn?.addEventListener('click', (e) => { e.stopPropagation(); setMenuOpen(false); takePostcard?.(); });
  els.foldBtn?.addEventListener('click', (e) => { e.stopPropagation(); onToggleFold?.(); });
  const toggleMusicUI = () => {
    const on = music.toggle();
    try { localStorage.setItem('yby_music_muted', on ? '0' : '1'); } catch {}
    setTabText(els.musicBtn, on ? `琴音 · ${music.currentTrack}` : '琴音 · 关', 'B');
  };
  els.musicBtn?.addEventListener('click', (e) => { e.stopPropagation(); toggleMusicUI(); });

  // 曲名实时显示（随机切到梁祝/茉莉花等传统名曲时同步更新按钮文字）
  music.onChange = (name) => {
    if (music.playing) setTabText(els.musicBtn, `琴音 · ${name}`, 'B');
  };

  // 默认开启 BGM：首次任意交互（点击/按键）即自动播放梁祝（若用户上次手动静音则尊重偏好）
  let userMuted = false;
  try { userMuted = localStorage.getItem('yby_music_muted') === '1'; } catch {}
  const autoStartMusic = () => {
    if (!userMuted && !music.playing) {
      music.play();
      if (music.playing) setTabText(els.musicBtn, `琴音 · ${music.currentTrack}`, 'B');
    }
    window.removeEventListener('pointerdown', autoStartMusic);
    window.removeEventListener('keydown', autoStartMusic);
  };
  window.addEventListener('pointerdown', autoStartMusic);
  window.addEventListener('keydown', autoStartMusic);
  // 供演示视频/调试脚本直接访问
  window.__papercraftMusic = music;

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code === 'KeyV') { if (sheetOpen) setSheet(false); setMenuOpen(false); onToggleOverview?.(); }
    else if (e.code === 'KeyM') { setMenuOpen(false); setSheet(!sheetOpen); }
    else if (e.code === 'Escape') {
      if (sheetOpen) setSheet(false);
      else if (menuOpen) setMenuOpen(false);
      else if (overviewActive) onToggleOverview?.(false);
    }
    else if (e.code === 'KeyF') { onToggleFly?.(); }
    else if (e.code === 'KeyT') { onCycleMood?.(); }
    else if (e.code === 'KeyJ') { onCycleSeason?.(); }
    else if (e.code === 'KeyR') { onCycleWeather?.(); }
    else if (e.code === 'KeyP') { onCycleOutfit?.(); }
    else if (e.code === 'KeyK') { takePostcard?.(); }
    else if (e.code === 'KeyE') { onInteract?.(); }
    else if (e.code === 'KeyC') { copyCurrentCoord(); }
    else if (e.code === 'Space') { e.preventDefault(); onToggleFold?.(); }
    else if (overviewActive && (e.key === '=' || e.key === '+')) { onOverviewZoom?.(0.82); }
    else if (overviewActive && (e.key === '-' || e.key === '_')) { onOverviewZoom?.(1.22); }
    else if (e.code === 'KeyB' || (e.code === 'KeyS' && e.shiftKey)) {
      toggleMusicUI();
    }
  });

  renderStampList();

  return {
    markVisited(lm) {
      const isNew = !visited.has(lm.id);
      if (isNew) { visited.add(lm.id); saveVisited(); }
      renderStampList();
      for (const p of pinEls) {
        if (p.lm.id === lm.id) p.el.classList.add('stamped');
      }
      if (sheetOpen) drawGuideMap();
      showPostcard(lm, isNew);
      if (isNew) music.chime();
      return isNew;
    },
    updateMoodLabel(moodId) {
      const info = MOOD_ORDER.find((m) => m.id === moodId) || MOOD_ORDER[0];
      setTabText(els.moodBtn, `天色 · ${info.label}`, 'T');
    },
    updateSeasonLabel(seasonId) {
      const info = SEASON_ORDER.find((s) => s.id === seasonId) || SEASON_ORDER[1];
      setTabText(els.seasonBtn, `季节 · ${info.label}`, 'J');
    },
    updateWeatherLabel(weatherId) {
      const info = WEATHER_ORDER.find((w) => w.id === weatherId) || WEATHER_ORDER[0];
      setTabText(els.weatherBtn, `天气 · ${info.label}`, 'R');
    },
    updateOutfitLabel(label) {
      setTabText(els.outfitBtn, `造型 · ${label}`, 'P');
    },
    updateQualityLabel(mode) {
      const label = mode === 'high' ? '精致' : mode === 'eco' ? '省电' : '标准';
      setTabText(els.qualityBtn, `画质 · ${label}`, 'HD');
    },
    updateFlyLabel(isFlying) {
      if (els.flyBtn) {
        els.flyBtn.classList.toggle('active-tab', !!isFlying);
        setTabText(els.flyBtn, isFlying ? '降落漫步' : '御风飞行', 'F');
      }
    },
    updateFoldLabel(allOpen) {
      setTabText(els.foldBtn, allOpen ? '全园展开' : '漫步唤醒', 'Space');
    },
    updateCoords({ hero, heroZone, zone }) {
      if (hero && els.coordHero) {
        els.coordHero.textContent = `(${hero.x.toFixed(1)}, ${hero.z.toFixed(1)})`;
        const zName = heroZone || zone || '';
        lastCoordText = `(${hero.x.toFixed(1)}, ${hero.z.toFixed(1)}) ${zName}`.trim();
        if (zName && els.coordZone) els.coordZone.textContent = zName;
      }
    },
    setOverviewActive(active) {
      overviewActive = !!active;
      if (els.overviewBtn) {
        els.overviewBtn.classList.toggle('active-tab', overviewActive);
        setTabText(els.overviewBtn, overviewActive ? '退出俯瞰' : '俯瞰全图', 'V');
      }
      if (els.ovPins) els.ovPins.classList.toggle('show', overviewActive);
      if (els.ovBar) els.ovBar.classList.toggle('show', overviewActive);
    },
    updateOverviewPins(camera, canvasEl) {
      if (!overviewActive || !els.ovPins) return;
      if (!cachedCanvasRect || cachedCanvasEl !== canvasEl) {
        cachedCanvasEl = canvasEl;
        cachedCanvasRect = canvasEl.getBoundingClientRect();
      }
      const rect = cachedCanvasRect;
      for (const { lm, el } of pinEls) {
        const yOff = lm.id === 'xinglin' ? 8.8 : lm.id === 'moonring' ? 6.4 : 4.2;
        _proj.set(lm.x, yOff, lm.z).project(camera);
        const visible = _proj.z < 1 && _proj.x > -1.06 && _proj.x < 1.06 && _proj.y > -1.06 && _proj.y < 1.06;
        if (!visible) {
          el.style.display = 'none';
          continue;
        }
        el.style.display = '';
        const sx = rect.left + (_proj.x * 0.5 + 0.5) * rect.width;
        const sy = rect.top + (-_proj.y * 0.5 + 0.5) * rect.height;
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
      }
    },
    hideHint() {
      els.hint?.classList.add('faded');
    },
    isSheetOpen: () => sheetOpen,
    refreshMap: () => { if (sheetOpen) drawGuideMap(); },
    setRouteActive,
    getRouteActive: () => activeRoute(),
    getRouteNextStop: () => routeNextStop(),
    isVisited: (id) => visited.has(id),
    showStampCard: (lm) => showPostcard(lm, true),
  };
}

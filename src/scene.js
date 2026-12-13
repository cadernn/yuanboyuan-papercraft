// 纸艺园博苑 — True-Proportion 6-Island Real Map with Iconic Straight Ceremonial Axis (南门 -> 海上月光环)
// Straight main avenue & 3 aligned arch bridges + viewing jetty; Fountain Plaza ON the axis with Swan Lake on its left;
// compact Jiangnan Garden slightly to the right; 19 proportionally scaled landmarks & eco GPU optimization.
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { clusterLayout, prismFold, crossDarkMaterials } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';
import {
  C, MODEL_SCALE as MS, AXIS_START, AXIS_END, AXIS_ROT, axisAt,
  PARK_MOODS, MOOD_ORDER, SEASON_ORDER, WEATHER_ORDER, ISLANDS, SWAN_LAKE, SWAN_COVE, JIANGNAN_POND, HANGZHOU_POND,
  BRIDGES, MOON_JETTY, EAST_PIER, LANDMARKS, HERO_START, ROUTES,
  pointInPoly, inSwanLake, inJiangnanPond, inHangzhouPond, onWalkableIsland, onBridgeCorridor,
} from './palette.js';
import {
  shapeBanyan, paintBanyan, shapePalm, paintPalm, shapeCypress, paintCypress,
  paintBougainvillea, paintFloralHill, paintCoastalRock, shapeSampan, paintSampan,
  shapeEgret, paintEgret, shapeCat, paintCat, shapeBench, paintBench, shapeSignpost, paintSignpost,
  shapeLamp, paintLamp, paintSlateRoof, paintGraniteStone, paintTangBathhouse,
} from './prints.js';
import { buildWeibaoHero } from './hero.js';
import {
  buildSouthGate, buildMainHall, buildFountain, buildJiangnanPavilion, buildWindmill,
  buildDrumTower, buildHotSpringHouse, buildXinglinPavilion, buildMinnanHouse,
  buildXinglinAcademy, buildMoonRing, buildMoonJetty, buildSwanLakeSwans, buildSwanCafe,
  buildStoneArchBridge, buildStampLantern, buildNorthernPavilion, buildLingnanGarden,
  buildBeachCove, buildEduSquare, buildKidsPark, buildWetlandPavilion, buildMoonNorthPlaza,
  buildSucculentDome, buildMacauRuins, buildCypressGrove, buildBashuGarden,
  buildXianGate, buildWuhanTower, buildFossilWoodGarden,
  buildTaiwanGarden, buildHongKongPlaza,
  buildBeijingTemple, buildFujianTulou, buildOceanLighthouse, buildHangzhouThreePools,
  buildFrenchArch, buildBritishGarden, buildXiamenPianoGarden, buildZenGarden,
  buildNanjingGarden, buildSuzhouGarden, buildJinanSpring, buildShanghaiShikumen,
  buildQingdaoVilla, buildHarbinOnionDome, buildChongqingStilt, buildGuangzhouFiveGoats,
  buildSunsetSwing, buildMangroveBoardwalk, buildScholarParade,
} from './landmarks.js';
import { createInkRing, createPaperSparks, createPaperUI } from './ui.js';
import { batchStaticCards } from './batch.js';

// ---- 1. Harness Setup (Eco GPU defaults + Hero 2.0 units proportional to 1:12.5 park) ----
const H = createHarness({
  bounds: { x0: -175, x1: 125, z0: -155, z1: 155 },
  ground: C.bayLight,
  stock: '#f6efe0',
  view: { pitch: 47, dist: 46, target: [23.8, 1.0, 68.5], fov: 26, follow: [0, -3.2] },
  testView: { dist: 24, target: [24.0, 1.2, 70.0] },
  heroHeight: 2.0,
  walk: { step: 0.55, radius: 0.42 },
  focus: [24.2, 1.4, 71.0],
  subject: HERO_START,
  light: {
    key: '#ffdcb2', keyIntensity: 3.0, keyDir: [-0.8, 0.95, 0.55],
    fill: '#f2e0ca', fillIntensity: 0.8, fillDir: [0.45, 0.5, 1.0],
    sky: '#fff2df', ground: '#9e937d', skyIntensity: 0.42,
    leak: C.shadowLeak, shadowExtent: 42, distance: 120, mapSize: 1536,
    softness: 0.26, maxPenumbra: 1.15, blockerSamples: 6, filterSamples: 8,
  },
  lens: {
    haze: C.hazeDay, hazeStart: 32, hazeEnd: 96, hazeAmount: 0.22,
    focusBand: 0.32, ramp: 0.3, maxBlur: 16,
    taps: 16, dofScale: 0.5, samples: 2,   // 24 taps / MSAA 4x 只在 ?hq 或「画质 · 精致」下开（填充率翻倍）
    greenDesat: 0.08, aoTint: '#52341c', ao: 1.55, aoRadius: 1.45,
    exposure: 0.82, contrast: 1.16, saturation: 0.98, sharpen: 0.30,
    edgeLine: 0.42, edgeLineColor: '#4a301e',
  },
  moods: PARK_MOODS,
  play: true,
  autoOpen: false,
  walkArea: { x0: -110, x1: 58, z0: -98, z1: 95 },
});

const { walk, flags } = H;

// ---- 2. Printed Ground: Xinglin Bay + 6 Real Islands + Straight Axis + Swan Lake (25.2, 66.6) + Jiangnan Water Town ----
const [fpX, fpZ] = axisAt(0.185); // 音乐喷泉广场 dead-center ON the straight ceremonial axis north of Swan Lake!
const PONDS = [
  { id: 'fountain-pool',  x: fpX,   z: fpZ,   rx: 2.1, rz: 2.1, built: true },
  { id: 'hotspring-pool', x: -24.5, z: -13.0, rx: 3.2, rz: 2.2, hot: true },
  { id: 'wetland-marsh-n',x: -96.0, z: -59.5, rx: 4.2, rz: 2.2, marsh: true },
  { id: 'wetland-marsh-s',x: -94.0, z: -67.5, rx: 4.2, rz: 2.2, marsh: true },
];

const inPond = (x, z, pad = 0) => PONDS.some(
  (p) => ((x - p.x) / (p.rx + pad)) ** 2 + ((z - p.z) / (p.rz + pad)) ** 2 < 1,
);

// Straight ceremonial axis land segments (unbroken straight ceremonial boulevard from 南门 -> 观月栈桥!)
const AXIS_SEGMENTS = [
  [axisAt(-0.025), axisAt(0.51)],  // 主展岛: 南门 -> 音乐喷泉广场 -> 空明桥南岸
  [axisAt(0.575),  axisAt(0.655)], // 温泉岛: 空明桥北岸 -> 清远桥南岸
  [axisAt(0.70),   axisAt(0.79)],  // 闽台岛: 清远桥北岸 -> 皓洁桥南岸
  [axisAt(0.84),   axisAt(0.905)], // 教育岛: 皓洁桥北岸 -> 观月栈桥岸头
];

// Secondary curved garden branches off the straight central axis (connecting ALL 29 landmarks!)
const PATH_LINES = [
  ...AXIS_SEGMENTS.map(([a, b]) => P2.pathLine([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b])),
  // West branch: 南门/中轴 -> 天鹅湖咖啡馆(16.6,81.5) -> 蕴珍桥(9.4,69.4) -> 天鹅湖景桥(8.4,64.4)-(4.7,62.3) -> 天鹅湖岸
  P2.pathLine([axisAt(0.04), [20.4, 81.0], [16.5, 74.0], [10.0, 69.4]]),
  P2.pathLine([[16.5, 74.0], [11.5, 67.0], [8.4, 64.4]]),
  P2.pathLine([[4.7, 62.3], [3.5, 55.0], [6.2, 47.0]]),
  P2.pathLine([axisAt(0.18), [12.2, 57.5], [11.5, 67.0]]),
  // East branch: 中轴 -> 厦门园钢琴(35.5,66.5) -> 主展览馆(31.8,53.6) -> 岭南园 & 东码头 -> 民族风情园 -> 西安园 -> 北方园 -> 北京园 -> 杭州园 -> 中轴
  P2.pathLine([axisAt(0.11), [32.0, 66.5], [28.0, 55.6], [36.0, 41.0], [48.2, 41.0]]),
  P2.pathLine([axisAt(0.24), [25.5, 44.5], [36.0, 41.0]]),
  P2.pathLine([[36.0, 41.0], [34.0, 24.0], [28.2, 11.6], [18.2, 14.5], [13.4, 20.5], [18.6, 25.8], axisAt(0.35)]),
  // 主展岛 west branch: Axis -> Succulent Dome -> Bashu -> British/French Gardens -> Fossil Wood -> Windmill -> Axis
  P2.pathLine([axisAt(0.24), [9.8, 46.8], [6.2, 47.0]]),
  P2.pathLine([[9.8, 46.8], [10.6, 28.5], [6.6, 20.5], [0.5, 19.8], [-0.5, 25.0]]),
  P2.pathLine([[0.5, 19.8], [5.6, 13.8], axisAt(0.48)]),
  // 主展岛西北园林支线: 中轴 -> 南京园 -> 苏州园 -> 济南园 -> 哈尔滨园 -> 国际园
  P2.pathLine([axisAt(0.3), [8.0, 31.0], [29.6, 21.0], [13.4, 20.5]]),
  P2.pathLine([[8.0, 31.0], [8.4, 10.5], [6.4, 8.8], axisAt(0.48)]),
  // 主展岛东岸名园支线: 中轴 -> 广州园五羊 -> 青岛园 -> 上海园 -> 游船码头
  P2.pathLine([axisAt(0.2), [33.0, 37.5], [36.8, 33.5], [39.6, 48.0], [41.0, 56.0]]),
  // 重庆园吊脚楼支线（与巴蜀园/木化石园相连）
  P2.pathLine([[10.6, 28.5], [6.8, 24.5], [-0.2, 21.5], [-0.5, 25.0]]),
  // 温泉岛 west branch: Axis -> Tang Hot Spring Bathhouse -> Zen Stone Garden
  P2.pathLine([axisAt(0.61), [-9.0, -12.0], [-19.2, -1.5], [-14.0, -16.5], axisAt(0.64)]),
  // 闽台岛 east & west branches: Axis -> Xinglin -> Minnan -> Fujian Tulou -> Flower Bridge + Taiwan Garden
  P2.pathLine([axisAt(0.73), [2.5, -36.5], [14.5, -32.2], [10.0, -41.5], [8.8, -45.8]]),
  P2.pathLine([axisAt(0.75), [-5.2, -36.5]]),
  // 海洋岛 loop: Flower Bridge -> Flower Sea -> Red-White Lighthouse -> Golden Sand Beach -> Sunset Swing
  P2.pathLine([[19.5, -61.2], [21.0, -74.5], [17.5, -84.0], [32.8, -70.5], [37.6, -70.0]]),
  // 中华教育岛 west spine (含状元游街雕塑)
  P2.pathLine([axisAt(0.865), [-14.5, -49.8], [-13.5, -54.5], [-25.8, -55.5], [-32.5, -57.8], [-49.5, -61.5], [-64.3, -58.2]]),
  // D岛湿地 trail (含红树林栈道)
  P2.pathLine([[-76.3, -62.8], [-85.0, -62.5], [-88.4, -66.0], [-89.5, -62.5]]),
];

const pathDist = (x, z) => {
  let d = 1e9;
  for (const pl of PATH_LINES) d = Math.min(d, pl.dist(x, z));
  return d;
};

H.printGround(({ g, ppu, X, Z, rnd, washes, torn, bandOf, line, drifts }) => {
  // 1. Xinglin Bay watercolor washes
  washes([C.bayLight, C.bayDeep, C.bayLight, C.bayShoal, C.bayDeep], {
    scales: [[110, 220, 520, 0.32], [300, 60, 170, 0.22], [820, 12, 40, 0.12]],
  });

  // 2. Coastal shoals & cream foam dashes around all 6 real islands
  for (const isl of ISLANDS) {
    const scalePoly = (k) => isl.poly.map(([px, pz]) => [isl.cx + (px - isl.cx) * k, isl.cz + (pz - isl.cz) * k]);
    torn(scalePoly(1.045), P2.rgba(C.bayShoal, 0.55), 'rgba(240,232,214,0.32)');
    g.save();
    g.strokeStyle = P2.rgba(C.bayFoam, 0.72);
    g.lineWidth = 0.18 * ppu;
    g.setLineDash([1.2 * ppu, 0.85 * ppu]);
    g.beginPath();
    scalePoly(1.028).forEach(([px, pz], i) => (i ? g.lineTo(X(px), Z(pz)) : g.moveTo(X(px), Z(pz))));
    g.closePath();
    g.stroke();
    g.restore();
  }

  // 3. Drifting wave ripples across Xinglin Bay
  for (let k = 0; k < 920; k++) {
    const rx = H.bounds.x0 + rnd() * (H.bounds.x1 - H.bounds.x0);
    const rz = H.bounds.z0 + rnd() * (H.bounds.z1 - H.bounds.z0);
    if (ISLANDS.some((isl) => pointInPoly(rx, rz, isl.poly))) continue;
    const len = (1.1 + rnd() * 2.0) * ppu;
    const pale = k % 3 !== 0;
    g.strokeStyle = pale ? P2.rgba(C.bayFoam, 0.68) : P2.rgba(C.bayDeep, 0.55);
    g.lineWidth = (pale ? 0.14 : 0.1) * ppu;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(X(rx) - len / 2, Z(rz));
    g.quadraticCurveTo(X(rx), Z(rz) - 0.15 * ppu, X(rx) + len / 2, Z(rz));
    g.stroke();
  }

  // 4. Printed Moon Ring reflection glow on Xinglin Bay
  {
    const mx = X(AXIS_END[0]), mz = Z(AXIS_END[1] + 2.0);
    const gr = g.createRadialGradient(mx, mz, 0.6 * ppu, mx, mz, 6.8 * ppu);
    gr.addColorStop(0, 'rgba(255, 232, 168, 0.55)');
    gr.addColorStop(0.55, 'rgba(180, 224, 228, 0.25)');
    gr.addColorStop(1, 'rgba(86, 150, 188, 0)');
    g.fillStyle = gr;
    g.beginPath();
    g.ellipse(mx, mz, 6.8 * ppu, 4.6 * ppu, 0, 0, Math.PI * 2);
    g.fill();
  }

  // 5. Torn-paper real 6 islands
  for (const isl of ISLANDS) {
    const rimPoly = isl.poly.map(([px, pz]) => [isl.cx + (px - isl.cx) * 1.012, isl.cz + (pz - isl.cz) * 1.012]);
    torn(rimPoly, C.granitePath, 'rgba(255,248,232,0.8)');
    torn(isl.poly, isl.id === 'wetland' ? '#c2cda8' : C.islandBase, 'rgba(255,248,232,0.65)');
    const inner = isl.poly.map(([px, pz]) => [isl.cx + (px - isl.cx) * 0.86, isl.cz + (pz - isl.cz) * 0.86]);
    torn(inner, P2.rgba(isl.id === 'wetland' ? '#aebc96' : C.islandWashA, 0.45), 'rgba(0,0,0,0)');
  }

  const ellipsePoly = (cx, cz, rx, rz, n = 28) => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return [cx + Math.cos(a) * rx, cz + Math.sin(a) * rz];
  });

  // 6. SWAN CAFÉ POND, COMPACT JIANGNAN POND & HANGZHOU THREE-POOLS POND!
  for (const [lake, hasLotus] of [[SWAN_LAKE, false], [JIANGNAN_POND, true], [HANGZHOU_POND, true]]) {
    const scaleL = (k) => lake.poly.map(([px, pz]) => [lake.cx + (px - lake.cx) * k, lake.cz + (pz - lake.cz) * k]);
    torn(scaleL(1.1), C.granitePath, 'rgba(255,248,232,0.75)');
    torn(lake.poly, C.pondWater, 'rgba(250,244,228,0.45)');
    torn(scaleL(0.65), P2.rgba(C.pondDeep, 0.55), 'rgba(0,0,0,0)');
    for (let k = 0; k < 28; k++) {
      const lx = lake.cx + (rnd() - 0.5) * 9;
      const lz = lake.cz + (rnd() - 0.5) * 12;
      if (!pointInPoly(lx, lz, lake.poly)) continue;
      const len = (0.5 + rnd() * 0.9) * ppu;
      g.strokeStyle = P2.rgba(C.bayFoam, 0.72);
      g.lineWidth = 0.1 * ppu;
      g.beginPath(); g.moveTo(X(lx) - len / 2, Z(lz)); g.lineTo(X(lx) + len / 2, Z(lz)); g.stroke();
    }
    if (hasLotus) {
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * 6.28 + rnd() * 0.3, r = 0.35 + rnd() * 0.45;
        const lx = lake.cx + Math.cos(a) * 4.2 * r, lz = lake.cz + Math.sin(a) * 3.2 * r;
        const rr = (0.35 + rnd() * 0.2) * ppu;
        g.fillStyle = '#568854';
        g.beginPath(); g.moveTo(X(lx), Z(lz)); g.arc(X(lx), Z(lz), rr, a, a + 5.5); g.closePath(); g.fill();
        if (k % 2 === 0) {
          g.fillStyle = C.lotusPink;
          g.beginPath(); g.arc(X(lx) + rr * 0.25, Z(lz) - rr * 0.2, rr * 0.34, 0, Math.PI * 2); g.fill();
        }
      }
    }
  }

  // 7. Ocean Island Golden Sand Cove & Education Island Large Children's Park Sandpit (with wooden rim!)
  torn(ellipsePoly(36.5, -69.5, 7.6, 4.6), C.sandCove, 'rgba(255,248,230,0.75)');
  torn(ellipsePoly(-53.5, -60.0, 7.2, 5.2), C.cedarWood, 'rgba(255,248,230,0.7)');
  torn(ellipsePoly(-53.5, -60.0, 6.6, 4.6), C.sandCove, 'rgba(255,248,230,0.75)');

  // 7b. Japanese Zen Raked White-Gravel Stone Garden (温泉岛 · 枯山水白砂涟漪庭院)
  {
    const zx = -23.5, zz = -1.5;
    torn(ellipsePoly(zx, zz, 4.4, 3.6), C.cedarWood, 'rgba(255,248,230,0.65)');
    torn(ellipsePoly(zx, zz, 3.9, 3.1), '#efe8d8', 'rgba(255,250,238,0.8)');
    g.strokeStyle = 'rgba(130, 118, 98, 0.36)';
    g.lineWidth = 0.08 * ppu;
    for (let r = 0.9; r <= 3.3; r += 0.55) {
      g.beginPath();
      g.ellipse(X(zx), Z(zz), r * ppu, r * 0.78 * ppu, 0, 0, Math.PI * 2);
      g.stroke();
    }
  }

  // 8. Granite ceremonial plazas: 音乐喷泉广场 ON THE STRAIGHT AXIS, 圣贤广场, 北岸圆月广场
  torn(ellipsePoly(fpX, fpZ, 6.4, 6.4), C.granitePath, 'rgba(255,248,232,0.75)');
  torn(ellipsePoly(fpX, fpZ, 4.6, 4.6), P2.rgba('#f4eddc', 0.68), 'rgba(180,165,140,0.45)');
  torn(ellipsePoly(-18.5, -55.0, 5.8, 4.0), C.granitePath, 'rgba(255,248,232,0.68)');
  torn(ellipsePoly(-24.0, -98.0, 8.4, 4.2), C.granitePath, 'rgba(255,248,232,0.72)');

  // 9. Straight Ceremonial Axis Promenade (wide & crisp!) + curved garden branches
  PATH_LINES.forEach((pl, idx) => {
    const isMainAxis = idx < AXIS_SEGMENTS.length;
    torn(bandOf(pl.pts, isMainAxis ? 1.85 : 1.15), C.granitePath, 'rgba(255,248,230,0.7)');
    line(pl.pts, isMainAxis ? 0.85 : 0.45, P2.rgba('#f7f0e0', 0.55));
  });

  // 10. Printed fountain basin, hot-spring pool & wetland marshes
  for (const p of PONDS) {
    const rim = ellipsePoly(p.x, p.z, p.rx * 1.14, p.rz * 1.14, 24);
    const body = ellipsePoly(p.x, p.z, p.rx, p.rz, 24);
    const deep = ellipsePoly(p.x, p.z, p.rx * 0.62, p.rz * 0.62, 20);
    torn(rim, p.built ? C.whiteGranite : '#e5d8be', 'rgba(70,50,32,0.35)');
    torn(body, p.hot ? C.hotSpring : p.marsh ? C.marshWater : C.pondWater, 'rgba(250,244,228,0.4)');
    torn(deep, P2.rgba(p.hot ? '#4e9aa0' : C.pondDeep, 0.52), 'rgba(0,0,0,0)');
  }

  // 11. Botanical grass ticks & petals on land only
  drifts((px, py) => {
    const wx = H.bounds.x0 + px / ppu;
    const wz = H.bounds.z0 + py / ppu;
    if (!onWalkableIsland(wx, wz) || inSwanLake(wx, wz) || inJiangnanPond(wx, wz) || inHangzhouPond(wx, wz) || inPond(wx, wz, 0.5) || pathDist(wx, wz) < 1.8) return;
    if (rnd() < 0.76) {
      g.strokeStyle = P2.rgba(rnd() < 0.5 ? '#6e8c58' : '#89a268', 0.72);
      g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(px, py); g.lineTo(px + (rnd() - 0.5) * 2.8, py - 3.2 - rnd() * 3.5); g.stroke();
    } else {
      g.fillStyle = rnd() < 0.45 ? C.flameRed : rnd() < 0.75 ? C.bougainvillea : '#f6ecd4';
      for (let q = 0; q < 4; q++) {
        const t = (q / 4) * 6.283;
        g.beginPath(); g.arc(px + Math.cos(t) * 1.6, py + Math.sin(t) * 1.6, 1.2, 0, Math.PI * 2); g.fill();
      }
    }
  }, { n: 15000 });
}, { ppu: 9 });

// ---- 3. Hero (黄未宝, facing straight north-northwest along the ceremonial axis!) ----
const heroNode = buildWeibaoHero(H);
const heroHandle = H.popup(null, null, {
  node: heroNode, height: 2.0, x: HERO_START[0], z: HERO_START[1], yaw: Math.PI + AXIS_ROT, level: true, sight: false,
});
H.setHero(heroHandle, {
  stride: heroNode.userData.stride,
  fly: heroNode.userData.setFly,
  surface: (x, z, s) => {
    if (s && s.y > 0.12) return 'wood';
    if (pathDist(x, z) < 2.0) return 'stone';
    return 'grass';
  },
});

// ---- 4. ?test Material Proof Branch ----
if (flags.TEST) {
  const rndT = P2.rng(7);
  H.popup(shapeBanyan(rndT, { w: 6.4, h: 7.8 }), paintBanyan({ leaf: C.banyanLeaf, blossom: C.flameRed }), {
    x: 20.5, z: 71.0, cross: true, scale: MS,
  });
  buildMainHall(H, 24.6, 65.0, 120);
  H.cue(0.01, () => H.setOpen(true));
  H.start();
} else {
  // ---- 5. WalkField Water, Swan Lake, Jiangnan/Hangzhou Ponds & Marsh Constraints ----
  walk.block((x, z) => (
    (!onWalkableIsland(x, z) || inSwanLake(x, z) || inJiangnanPond(x, z) || inHangzhouPond(x, z)) && !onBridgeCorridor(x, z)
  ) || inPond(x, z, 0.2));

  // ---- 6. Build ALL 5 Cross-Island Bridges (3 Core Straight-Axis Bridges!) & Straight Moon Jetty FIRST ----
  BRIDGES.forEach((b, idx) => buildStoneArchBridge(H, b, 400 + idx * 30));
  buildMoonJetty(H, MOON_JETTY, 360);

  // ---- 7. Build ALL 50 Distinctive Papercraft Landmarks ----
  const keepOut = [];
  const mark = (x, z, r) => keepOut.push([x, z, r]);

  // 主展岛 (20 landmarks!)
  buildSouthGate(H, AXIS_START[0], AXIS_START[1], 101);           mark(AXIS_START[0], AXIS_START[1], 4.0);
  buildSwanCafe(H, 16.6, 81.5, 875);                              mark(16.6, 81.5, 3.8);
  buildSwanLakeSwans(H, SWAN_LAKE.cx, SWAN_LAKE.cz, 855, 4);      mark(SWAN_LAKE.cx, SWAN_LAKE.cz, 3.4);
  buildSwanLakeSwans(H, SWAN_COVE.cx, SWAN_COVE.cz, 860, 7);      mark(SWAN_COVE.cx, SWAN_COVE.cz, 4.4);
  buildMainHall(H, 31.8, 53.6, 120);                              mark(31.8, 53.6, 4.6);
  buildXiamenPianoGarden(H, 35.5, 66.5, 1200);                    mark(35.5, 66.5, 4.4);
  buildFountain(H, fpX, fpZ, 140);                                mark(fpX, fpZ, 3.0);
  buildSucculentDome(H, 4.8, 42.5, 880);                          mark(4.8, 42.5, 4.6);
  buildWuhanTower(H, 29.5, 44.5, 980);                            mark(29.5, 44.5, 3.4);
  buildJiangnanPavilion(H, 28.5, 34.0, 160);                      mark(28.5, 34.0, 4.8);
  buildHangzhouThreePools(H, HANGZHOU_POND.cx, HANGZHOU_POND.cz, 1140); mark(HANGZHOU_POND.cx, HANGZHOU_POND.cz, 4.2);
  buildBeijingTemple(H, 16.8, 19.5, 1080);                        mark(16.8, 19.5, 4.0);
  buildLingnanGarden(H, 41.2, 41.0, EAST_PIER, 630);              mark(41.2, 41.0, 3.6);
  buildBashuGarden(H, 6.8, 28.5, 940);                            mark(6.8, 28.5, 4.2);
  buildFossilWoodGarden(H, -4.5, 25.0, 1000);                     mark(-4.5, 25.0, 3.8);
  buildNanjingGarden(H, 10.5, 31.0, 1240);                       mark(10.5, 31.0, 3.6);
  buildSuzhouGarden(H, 26.0, 21.0, 1280);                        mark(26.0, 21.0, 3.8);
  buildJinanSpring(H, 11.8, 9.5, 1260);                          mark(11.8, 9.5, 3.8);
  buildShanghaiShikumen(H, 42.8, 48.0, 1300);                    mark(42.8, 48.0, 3.6);
  buildQingdaoVilla(H, 40.5, 33.5, 1320);                        mark(40.5, 33.5, 3.6);
  buildHarbinOnionDome(H, 8.5, 6.5, 1340);                       mark(8.5, 6.5, 3.4);
  buildChongqingStilt(H, 2.0, 21.5, 1360);                       mark(2.0, 21.5, 3.8);
  buildGuangzhouFiveGoats(H, 36.5, 37.5, 1380);                  mark(36.5, 37.5, 3.4);
  buildDrumTower(H, 36.8, 20.5, 200);                             mark(36.8, 20.5, 3.4);
  buildNorthernPavilion(H, 21.8, 10.8, 600);                      mark(21.8, 10.8, 3.4);
  buildXianGate(H, 28.2, 7.5, 960);                               mark(28.2, 7.5, 3.8);
  buildWindmill(H, 1.5, 12.0, 180);                               mark(1.5, 12.0, 3.4);
  buildFrenchArch(H, -2.5, 17.8, 1160);                           mark(-2.5, 17.8, 3.6);
  buildBritishGarden(H, 4.0, 19.2, 1180);                         mark(4.0, 19.2, 3.6);
  // 空明桥网红红棕落羽杉林带 & 温泉岛 (3 landmarks!)
  buildCypressGrove(H, 920);                                      mark(12.2, -3.5, 3.6); mark(-1.0, -8.5, 3.4);
  buildHotSpringHouse(H, -14.5, -12.5, 220);                      mark(-14.5, -12.5, 3.6);
  buildZenGarden(H, -23.5, -1.5, 1220);                           mark(-23.5, -1.5, 4.8);
  // 闽台岛 (4 landmarks: 杏林阁 + 闽南古厝 + 福建圆形土楼 + 台湾园!)
  buildXinglinPavilion(H, 5.5, -39.5, 240);                       mark(5.5, -39.5, 4.4);
  buildMinnanHouse(H, 18.0, -34.5, { yaw: -0.32, seed: 280 });    mark(18.0, -34.5, 3.2);
  buildMinnanHouse(H, 19.2, -41.5, { yaw: -0.22, seed: 292 });    mark(19.2, -41.5, 3.2);
  buildFujianTulou(H, 13.5, -43.5, 1100);                         mark(13.5, -43.5, 4.2);
  buildTaiwanGarden(H, -8.5, -36.5, 1040);                        mark(-8.5, -36.5, 3.4);
  // 海洋岛 (4 landmarks: 四季花海 + 红白海滨灯塔 + 落日秋千 + 滨海金色沙滩!)
  buildOceanLighthouse(H, 17.5, -88.5, 1120);                     mark(17.5, -88.5, 3.8);
  buildSunsetSwing(H, 39.5, -72.0, 1400);                        mark(39.5, -72.0, 3.6);
  buildBeachCove(H, 36.5, -69.5, 660);                            mark(36.5, -69.5, 3.6);
  // 中华教育岛 (6 landmarks: 状元游街 + 澳门大三巴 + 圣贤广场 + 香港紫荆花 + 杏林书院 + 儿童乐园!)
  buildScholarParade(H, -14.5, -46.5, 1440);                     mark(-14.5, -46.5, 3.4);
  buildMacauRuins(H, -13.5, -58.5, 900);                          mark(-13.5, -58.5, 3.6);
  buildEduSquare(H, -18.5, -51.0, 690);                           mark(-18.5, -51.0, 3.6);
  buildHongKongPlaza(H, -25.8, -51.5, 1060);                      mark(-25.8, -51.5, 3.4);
  buildXinglinAcademy(H, -35.5, -62.0, 310);                      mark(-35.5, -62.0, 4.2);
  buildKidsPark(H, -53.5, -60.0, 720);                            mark(-53.5, -60.0, 5.4);
  buildMoonRing(H, AXIS_END[0], AXIS_END[1], 340);                mark(AXIS_END[0], AXIS_END[1], 4.8);
  buildMoonNorthPlaza(H, -24.0, -98.0, 780);                      mark(-24.0, -98.0, 4.4);
  // D岛 · 生态湿地岛 (2 landmarks: 观鸟亭 + 红树林栈道!)
  buildWetlandPavilion(H, -90.5, -63.0, 750);                     mark(-90.5, -63.0, 3.8);
  buildMangroveBoardwalk(H, -90.0, -68.0, 1420);                 mark(-90.0, -68.0, 4.0);

  // 游船码头 (画舫码头) on 主展岛 east shore
  {
    const pierX = 43.5, pierZ = 54.0;
    const print = H.cardOpts(pierX, pierZ, 1, null, 0.7);
    const pav = prismFold(P2.shape.ngon(6, 2.0), {
      h: 2.6, roof: 'pyramid', roofH: 1.6, center: true, paper: H.paper, seed: 1460, print,
      paints: {
        wall: paintTangBathhouse(),
        roof: paintSlateRoof({ base: '#4a443c', trim: C.goldPlaque, rows: 4 }),
      },
    });
    H.glowing(pav);
    H.popup(null, null, { node: pav, height: 4.3, x: pierX - 1.2, z: pierZ, scale: MS, solid: 2.1, level: true, sight: true });
    H.lamp(pierX - 1.2, 2.0, pierZ + 1.4, 0.9, 8);
    // Grand painted cruise pleasure-boat moored at the pier!
    const boatPts2 = shapeSampan();
    const cruise = H.popup(boatPts2, paintSampan({ hull: C.royalRed, stripe: C.goldPlaque }), {
      x: pierX + 2.4, z: pierZ - 0.4, yaw: -0.5, scale: 1.5 * MS, res: 0.7, sway: 0,
    });
    cruise.group.traverse((o) => { if (o.isMesh) o.castShadow = false; });
    H.onStep((t) => { cruise.group.rotation.z = Math.sin(t * 1.3) * 0.04; cruise.group.position.y = 0.04 + Math.sin(t * 1.7) * 0.035; });
    mark(pierX, pierZ, 4.2);
  }

  // Keep plazas, ponds, bridges & piers clear
  mark(HERO_START[0], HERO_START[1], 2.8);
  mark(fpX, fpZ, 5.5);
  mark(JIANGNAN_POND.cx, JIANGNAN_POND.cz, 4.8);
  for (const p of PONDS) mark(p.x, p.z, Math.max(p.rx, p.rz) + 0.9);
  for (const b of BRIDGES) mark(b.x, b.z, b.span * 0.56);
  mark(MOON_JETTY.x, MOON_JETTY.z, 2.4);
  mark(EAST_PIER.xStart, EAST_PIER.z, 2.4);

  // ---- 8. Layered Garden Hillocks & Ocean Island Four-Season Flower Sea ----
  const rnd = P2.rng(2025);
  const peakPts = (w, h, lean = 0.14) => {
    const pts = [[w / 2, 0]];
    for (let i = 1; i < 22; i++) {
      const t = i / 22, px = w / 2 - t * w;
      const k = Math.min(1, Math.abs(px / (w / 2) - lean));
      pts.push([px, h * (1 - Math.pow(k, 1.65)) * (0.95 + 0.05 * Math.sin(t * 10))]);
    }
    pts.push([-w / 2, 0]);
    return P2.roughen(pts, rnd, { amp: 0.05 }).map(([px, py]) => [px, py < 0.05 ? 0 : py]);
  };

  const hillock = (x, z, { w = 6.2, h = 4.4, n = 4, col = C.banyanLeaf, flower = null, yaw = 0 } = {}) => {
    const layers = Array.from({ length: n }, (_, k) => ({
      pts: peakPts(w * MS * (1 - k * 0.09), h * MS * (1 - k * 0.17), 0.12 + (k % 2 ? 0.08 : -0.06)),
      paint: paintFloralHill({ base: P2.shade(col, -0.18 + k * 0.12), flower: k >= 1 ? flower : null }),
      d: (k - (n - 1) / 2) * 0.48,
      dx: (k - 1) * 0.25,
      yaw: (k % 2 ? 1 : -1) * 0.05,
    }));
    H.stack(x, z, layers, { yaw, solid: w * MS * 0.34, res: 0.62 });
    mark(x, z, w * MS * 0.55);
  };

  hillock(3.5, 44.0, { w: 8.0, h: 5.0, col: C.banyanLeaf, flower: C.bougainvillea, yaw: 0.15 });
  hillock(45.5, 29.0, { w: 7.5, h: 4.8, col: C.banyanLight, flower: C.flameRed, yaw: -0.18 });
  hillock(31.5, 6.0, { w: 7.0, h: 4.4, col: C.banyanLeaf, flower: C.marigold, yaw: -0.12 });
  hillock(-29.0, 2.0, { w: 7.8, h: 4.8, col: C.banyanLeaf, yaw: 0.12 });
  hillock(2.5, -45.5, { w: 6.0, h: 4.2, col: C.banyanLeaf, flower: C.flameRed, yaw: -0.12 });
  hillock(-42.0, -70.0, { w: 7.4, h: 4.8, col: C.cypressLeaf, yaw: 0.16 });
  hillock(-101.0, -64.0, { w: 6.8, h: 4.2, col: C.cypressLeaf, yaw: 0.14 });

  // Ocean Island Four-Season Flower Sea
  {
    const fx = 22.5, fz = -81.5;
    const bands = [
      { col: C.lavender,      fl: '#f2e6d0', w: 11.5, h: 6.2 },
      { col: C.bougainvillea, fl: '#f8df9c', w: 10.6, h: 5.2 },
      { col: C.flameRed,      fl: '#fce9b8', w: 9.6,  h: 4.2 },
      { col: C.marigold,      fl: '#fff4d6', w: 8.6,  h: 3.3 },
      { col: C.banyanLight,   fl: C.flameRed, w: 7.4, h: 2.5 },
    ];
    H.stack(fx, fz, bands.map((b, k) => ({
      pts: peakPts(b.w * MS, b.h * MS, 0.08 * (k % 2 ? 1 : -1)),
      paint: paintFloralHill({ base: b.col, flower: b.fl }),
      d: (k - 2) * 0.65,
      dx: (k - 2) * 0.25,
    })), { yaw: -0.18, solid: 2.4, res: 0.68 });
    mark(fx, fz, 4.8);

    const gazebo = prismFold(P2.shape.ngon(6, 1.5), {
      h: 2.5, roof: 'pyramid', roofH: 1.45, center: true,
      paper: H.paper, seed: 375, print: H.cardOpts(29.5, -82.5, 1, null, 0.65),
      paints: {
        wall: paintGraniteStone({ accent: C.bayLight, trimGold: true, courses: 3 }),
        roof: paintSlateRoof({ base: '#4a7a88', trim: C.whiteGranite, rows: 4 }),
      },
    });
    H.popup(null, null, { node: gazebo, height: 4.1, x: 29.5, z: -82.5, scale: MS, solid: 1.75, level: true });
    mark(29.5, -82.5, 2.4);
  }

  // ---- 9. Diegetic Stamp Lantern Posts for All 19 Landmarks ----
  const lanternMap = new Map();
  LANDMARKS.forEach((lm, idx) => {
    const lantern = buildStampLantern(H, lm, 500 + idx * 7);
    lantern._breathe = idx * 1.37;   // staggered warm-lamp breathing phase
    lanternMap.set(lm.id, lantern);
    mark(lm.postX, lm.postZ, 1.1);
    H.spots[lm.id] = [lm.visitX, lm.visitZ];
  });

  // ---- 10. Pre-Printed Botanical & Prop Stamp Pool (Scaled x MS, Eco Shadow Culling) ----
  const makeStamp = (pts, paint, { cross = false, res = 0.72 } = {}) => ({
    pts,
    materials: H.printed(pts, paint, { res, cross }),
    cross,
  });

  const STAMPS = {
    banyan: [
      makeStamp(shapeBanyan(rnd, { w: 6.4, h: 7.8, lobes: 7 }), paintBanyan({ leaf: C.banyanLeaf }), { cross: true }),
      makeStamp(shapeBanyan(rnd, { w: 5.8, h: 7.2, lobes: 8 }), paintBanyan({ leaf: '#457654' }), { cross: true }),
      makeStamp(shapeBanyan(rnd, { w: 6.8, h: 8.1, lobes: 6 }), paintBanyan({ leaf: '#558458' }), { cross: true }),
    ],
    flame: [
      makeStamp(shapeBanyan(rnd, { w: 6.2, h: 7.5, lobes: 7 }), paintBanyan({ leaf: C.banyanLeaf, blossom: C.flameRed }), { cross: true }),
      makeStamp(shapeBanyan(rnd, { w: 5.7, h: 7.0, lobes: 8 }), paintBanyan({ leaf: '#528056', blossom: '#e0533c' }), { cross: true }),
      makeStamp(shapeBanyan(rnd, { w: 6.5, h: 7.8, lobes: 6 }), paintBanyan({ leaf: '#487450', blossom: C.flameRed }), { cross: true }),
    ],
    palm: [
      makeStamp(shapePalm(rnd, { w: 5.2, h: 8.2 }), paintPalm(), { cross: true }),
      makeStamp(shapePalm(rnd, { w: 4.8, h: 7.6 }), paintPalm(), { cross: true }),
      makeStamp(shapePalm(rnd, { w: 5.5, h: 8.6 }), paintPalm(), { cross: true }),
    ],
    cypress: [
      makeStamp(shapeCypress(rnd, { w: 4.1, h: 8.2 }), paintCypress({ leaf: C.cypressLeaf, accent: '#c47c3c' }), { cross: true }),
      makeStamp(shapeCypress(rnd, { w: 3.8, h: 7.6 }), paintCypress({ leaf: '#507254', accent: '#d28a42' }), { cross: true }),
    ],
    // 红色落羽杉 (rust-red autumn bald cypress — 园博苑空明桥网红红杉同款!)
    redCypress: [
      makeStamp(shapeCypress(rnd, { w: 4.2, h: 8.4 }), paintCypress({ leaf: '#9c4024', accent: '#d87234' }), { cross: true }),
      makeStamp(shapeCypress(rnd, { w: 3.8, h: 7.8 }), paintCypress({ leaf: '#b86228', accent: '#e49e44' }), { cross: true }),
      makeStamp(shapeCypress(rnd, { w: 4.5, h: 8.8 }), paintCypress({ leaf: '#8a3620', accent: '#c46428' }), { cross: true }),
    ],
    shrub: [
      makeStamp(P2.roughen(P2.shape.mound(rnd, { w: 4.6, h: 2.3, lobes: 7, depth: 0.16 }), rnd), paintBougainvillea({ leaf: C.bushJade, flower: C.bougainvillea }), { res: 0.65 }),
      makeStamp(P2.roughen(P2.shape.mound(rnd, { w: 4.2, h: 2.1, lobes: 8, depth: 0.18 }), rnd), paintBougainvillea({ leaf: C.bushOlive, flower: C.flameRed }), { res: 0.65 }),
      makeStamp(P2.roughen(P2.shape.mound(rnd, { w: 4.8, h: 2.2, lobes: 6, depth: 0.15 }), rnd), paintBougainvillea({ leaf: C.banyanLeaf, flower: C.marigold }), { res: 0.65 }),
    ],
    flowers: [
      makeStamp(P2.roughen(P2.shape.mound(rnd, { w: 4.4, h: 1.65, lobes: 9, depth: 0.24 }), rnd), paintBougainvillea({ leaf: '#6a8e58', flower: C.bougainvillea }), { res: 0.62 }),
      makeStamp(P2.roughen(P2.shape.mound(rnd, { w: 4.0, h: 1.55, lobes: 10, depth: 0.22 }), rnd), paintBougainvillea({ leaf: '#74945c', flower: C.marigold }), { res: 0.62 }),
      makeStamp(P2.roughen(P2.shape.mound(rnd, { w: 4.6, h: 1.8, lobes: 9, depth: 0.22 }), rnd), paintBougainvillea({ leaf: '#5c8456', flower: C.flameRed }), { res: 0.62 }),
      makeStamp(P2.roughen(P2.shape.mound(rnd, { w: 4.2, h: 1.7, lobes: 8, depth: 0.2 }), rnd), paintBougainvillea({ leaf: '#688c5c', flower: '#f3b6c6' }), { res: 0.62 }),
    ],
    tuft: [
      makeStamp(P2.shape.mound(rnd, { w: 3.0, h: 1.85, lobes: 7, depth: 0.36 }), paintBougainvillea({ leaf: '#6e9058', flower: '#f3e7c8' }), { res: 0.6 }),
      makeStamp(P2.shape.mound(rnd, { w: 2.8, h: 2.25, lobes: 8, depth: 0.42 }), paintBougainvillea({ leaf: '#5a805a', flower: '#e8dec4' }), { res: 0.6 }),
    ],
    rock: [
      makeStamp(P2.roughen(P2.shape.mound(rnd, { w: 3.4, h: 1.9, lobes: 4, depth: 0.1 }), rnd), paintCoastalRock({ color: '#b9af9c' }), { res: 0.64 }),
      makeStamp(P2.roughen(P2.shape.mound(rnd, { w: 3.8, h: 2.2, lobes: 5, depth: 0.12 }), rnd), paintCoastalRock({ color: '#a89f8c' }), { res: 0.64 }),
    ],
    egret: [makeStamp(shapeEgret(), paintEgret(), { res: 0.7 })],
    cat: [
      makeStamp(shapeCat(), paintCat({ coat: '#dc9348', patch: '#f6eedb' }), { res: 0.72 }),
      makeStamp(shapeCat(), paintCat({ coat: '#8a8278', patch: '#f4ece0' }), { res: 0.72 }),
      makeStamp(shapeCat(), paintCat({ coat: '#c87242', patch: '#3d342c' }), { res: 0.72 }),
    ],
    bench: [makeStamp(shapeBench(), paintBench(), { res: 0.68 })],
    sign:  [makeStamp(shapeSignpost(), paintSignpost(), { res: 0.68 })],
    lamp:  [makeStamp(shapeLamp(), paintLamp(), { res: 0.72, cross: false })],
  };

  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];

  // ---- 10b. Seasonal canopy tint: J cycles 春樱 / 盛夏 / 金秋 / 暖冬 and every tree turns at once (0 extra draw calls) ----
  const SEASONAL_KINDS = ['banyan', 'flame', 'palm', 'cypress', 'redCypress', 'shrub', 'flowers', 'tuft'];
  const SEASON_CANOPY_MUL = {
    spring: [1.10, 1.08, 0.96],   // 嫰绿偏暖亮
    summer: [1.00, 1.00, 1.00],   // 原色翠绿
    autumn: [1.25, 0.98, 0.55],   // 金黄 / 红枫暖秋（肉眼可见）
    winter: [0.90, 1.00, 1.14],   // 清冷霜银
  };
  const seasonalMats = new Set();
  const collectSeasonal = (m) => {
    if (!m) return;
    if (Array.isArray(m)) { m.forEach(collectSeasonal); return; }
    if (!m.color || !m.map || m.userData._seasonBase) return;   // printed faces only: the kraft cut edge keeps its colour
    m.userData._seasonBase = m.color.clone();
    seasonalMats.add(m);
  };
  for (const kind of SEASONAL_KINDS) for (const st of STAMPS[kind]) collectSeasonal(st.materials);
  let seasonDarkReady = false;
  const applySeasonTint = (seasonId) => {
    if (!seasonDarkReady) {   // the slotted back halves exist once the stamps are placed: take their base colour first
      seasonDarkReady = true;
      for (const kind of SEASONAL_KINDS) for (const st of STAMPS[kind]) collectSeasonal(crossDarkMaterials(st.materials));
    }
    const mul = SEASON_CANOPY_MUL[seasonId] || SEASON_CANOPY_MUL.summer;
    for (const m of seasonalMats) {
      const b = m.userData._seasonBase;
      m.color.setRGB(Math.min(1.06, b.r * mul[0]), Math.min(1.06, b.g * mul[1]), Math.min(1.06, b.b * mul[2]));
    }
  };
  const placeStamp = (kind, x, z, { scale = 1, yaw = null, solid = 0, sway = 0.5 } = {}) => {
    const st = pick(STAMPS[kind]);
    const h = H.popup(st.pts, null, {
      materials: st.materials, x, z, yaw, cross: st.cross, scale: scale * MS, solid, sway,
    });
    if (kind === 'lamp') H.glowing(h.group);
    // Low/small ground props: disable shadow rasterization & tag _tiny so high-altitude Overview culls sub-pixel specks!
    if (['tuft', 'flowers', 'shrub', 'rock', 'egret', 'cat', 'bench', 'sign', 'lamp'].includes(kind)) {
      h._tiny = true;
      h.group.traverse((o) => { if (o.isMesh) o.castShadow = false; });
    }
    // 这些道具全部共用 3 份印花 × 少量几何：标记后由 batchStaticCards 合成 InstancedMesh（draw call 大减）
    h.group.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) { o.userData.batchable = true; o.userData.batchOwner = h.group; } });
    return h;
  };

  const canPlace = (x, z, m = 0.25) =>
    !!onWalkableIsland(x, z) &&
    !inSwanLake(x, z) &&
    !inJiangnanPond(x, z) &&
    !inHangzhouPond(x, z) &&
    !inPond(x, z, 0.55 + m) &&
    !onBridgeCorridor(x, z) &&
    pathDist(x, z) > 1.7 + m &&
    keepOut.every(([kx, kz, r]) => Math.hypot(x - kx, z - kz) > r + m);

  function placeGroup(x, z, kinds, size = 1) {
    clusterLayout(x, z, { n: kinds.length, size: size * 4.2, seed: Math.round(x * 17 + z * 11) & 1023 }).forEach((c, i) => {
      const k = kinds[i];
      if (!canPlace(c.x, c.z, k === 'rock' ? 0.2 : 0.1)) return;
      const isTree = ['banyan', 'flame', 'palm', 'cypress'].includes(k);
      placeStamp(k, c.x, c.z, {
        scale: c.scale * size * (isTree ? 0.94 : 1.0),
        yaw: isTree ? null : c.yaw,
        solid: isTree ? 0.48 : k === 'rock' ? 0.38 : 0,
        sway: k === 'rock' || k === 'egret' ? 0 : isTree ? 0.45 : 0.7,
      });
    });
  }

  const CURATED_GROUPS = [
    // 主展岛 South Gate, Fountain Plaza & Swan Lake banks
    [20.0, 86.0, ['banyan', 'palm', 'shrub', 'flowers', 'rock', 'tuft'], 1.15],
    [36.5, 85.0, ['flame', 'palm', 'shrub', 'flowers', 'rock', 'tuft'], 1.15],
    [34.0, 74.5, ['palm', 'flame', 'shrub', 'flowers', 'rock'], 1.05],
    [34.5, 65.0, ['palm', 'banyan', 'shrub', 'flowers', 'rock'], 1.04],
    [13.0, 75.5, ['cypress', 'tuft', 'shrub', 'egret', 'rock'], 0.98],
    [12.0, 56.5, ['banyan', 'tuft', 'shrub', 'flowers', 'egret'], 0.98],
    [35.5, 53.0, ['palm', 'banyan', 'shrub', 'flowers', 'rock'], 1.02],
    // 主展岛 central gardens (west of axis + around compact Jiangnan right of axis)
    [6.0, 38.0, ['banyan', 'flame', 'shrub', 'flowers', 'rock'], 1.0],
    [7.5, 25.0, ['cypress', 'banyan', 'shrub', 'flowers', 'rock'], 1.0],
    [28.5, 26.0, ['flame', 'shrub', 'flowers', 'rock', 'tuft'], 0.96],
    [45.5, 48.0, ['palm', 'flame', 'shrub', 'flowers', 'rock'], 1.0],
    [44.5, 32.0, ['banyan', 'palm', 'shrub', 'flowers', 'egret'], 1.0],
    [29.0, 14.0, ['flame', 'palm', 'shrub', 'flowers', 'rock'], 0.98],
    [2.0, 4.0, ['palm', 'flowers', 'shrub', 'rock'], 0.96],
    [26.0, 0.5, ['banyan', 'flame', 'palm', 'shrub', 'egret'], 0.98],
    // 温泉岛
    [-26.0, 6.0, ['banyan', 'cypress', 'shrub', 'rock', 'tuft'], 1.02],
    [-36.5, -10.5, ['banyan', 'flame', 'shrub', 'flowers', 'rock'], 1.0],
    [-19.0, -21.0, ['cypress', 'palm', 'shrub', 'rock', 'egret'], 0.98],
    [-5.5, -4.5, ['flame', 'shrub', 'flowers', 'rock'], 0.96],
    // 闽台岛
    [10.5, -26.5, ['flame', 'shrub', 'flowers', 'rock', 'tuft'], 0.98],
    [24.5, -30.5, ['flame', 'palm', 'shrub', 'flowers', 'rock'], 0.98],
    [2.5, -45.5, ['flame', 'banyan', 'cypress', 'shrub', 'rock'], 1.0],
    // 海洋岛
    [9.5, -80.5, ['palm', 'flowers', 'shrub', 'flowers', 'tuft'], 1.0],
    [30.5, -87.5, ['palm', 'flame', 'flowers', 'shrub', 'rock'], 1.0],
    [23.5, -62.5, ['palm', 'rock', 'flowers', 'egret', 'tuft'], 0.96],
    [40.0, -76.0, ['palm', 'banyan', 'flowers', 'shrub', 'rock'], 0.98],
    // 中华教育岛
    [-28.0, -47.0, ['cypress', 'banyan', 'shrub', 'rock', 'tuft'], 1.0],
    [-45.0, -52.0, ['banyan', 'cypress', 'shrub', 'flowers', 'rock'], 1.0],
    [-58.0, -68.0, ['cypress', 'flame', 'shrub', 'rock', 'tuft'], 1.0],
    [-28.0, -70.0, ['cypress', 'palm', 'shrub', 'egret', 'tuft'], 0.98],
    // D岛 · 生态湿地岛
    [-81.0, -58.5, ['cypress', 'tuft', 'tuft', 'egret', 'rock'], 1.0],
    [-90.0, -58.0, ['cypress', 'banyan', 'tuft', 'shrub', 'egret'], 1.0],
    [-102.0, -62.0, ['cypress', 'cypress', 'tuft', 'rock', 'egret'], 0.98],
    [-82.0, -68.0, ['cypress', 'tuft', 'flowers', 'rock', 'egret'], 0.96],
  ];
  for (const [gx, gz, kinds, sz] of CURATED_GROUPS) placeGroup(gx, gz, kinds, sz);

  // ---- Streetlamps, Wooden Benches & Signposts Lining the Straight Axis & Island Promenades ----
  const placedProps = [];
  const nearProp = (x, z, r) => placedProps.some(([px, pz]) => Math.hypot(x - px, z - pz) < r);
  const canPlaceRoadside = (x, z, r = 1.6) =>
    !!onWalkableIsland(x, z) &&
    !inSwanLake(x, z) && !inJiangnanPond(x, z) && !inHangzhouPond(x, z) && !inPond(x, z, 0.6) && !onBridgeCorridor(x, z) &&
    pathDist(x, z) > 1.75 &&
    keepOut.every(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) > kr) &&
    !nearProp(x, z, r);

  // Rhythmic streetlamps + benches along both sides of the straight ceremonial axis!
  const axisNx = -Math.cos(AXIS_ROT), axisNz = Math.sin(AXIS_ROT);
  for (let t = 0.03; t <= 0.89; t += 0.055) {
    const [ax, az] = axisAt(t);
    for (const side of [-1, 1]) {
      const lx = ax + side * axisNx * 2.75;
      const lz = az + side * axisNz * 2.75;
      if (canPlaceRoadside(lx, lz, 2.6)) {
        placeStamp('lamp', lx, lz, { scale: 1.0, solid: 0.25, sway: 0 });
        placedProps.push([lx, lz]);
      }
      // Occasional bench paired slightly back from alternating lamps
      if (side === 1 && Math.round(t * 20) % 2 === 0) {
        const bx = ax + side * axisNx * 3.85;
        const bz = az + side * axisNz * 3.85;
        if (canPlaceRoadside(bx, bz, 2.2)) {
          placeStamp('bench', bx, bz, { scale: 0.96, solid: 0.35, sway: 0 });
          placedProps.push([bx, bz]);
        }
      }
    }
  }

  // Streetlamps, benches & wooden signposts along secondary island paths across all 6 islands!
  PATH_LINES.slice(AXIS_SEGMENTS.length).forEach((pl, pIdx) => {
    const pts = pl.pts;
    for (let i = 3; i < pts.length - 2; i += 9) {
      const [px, pz] = pts[i];
      const [qx, qz] = pts[Math.min(pts.length - 1, i + 1)];
      const dx = qx - px, dz = qz - pz, ln = Math.hypot(dx, dz) || 1;
      const side = (i + pIdx) % 2 === 0 ? 1 : -1;
      const nx = (-dz / ln) * side, nz = (dx / ln) * side;
      const rx = px + nx * 2.55, rz = pz + nz * 2.55;
      if (!canPlaceRoadside(rx, rz, 3.2)) continue;
      const kind = (i + pIdx) % 3 === 0 ? 'lamp' : (i + pIdx) % 3 === 1 ? 'bench' : 'sign';
      placeStamp(kind, rx, rz, { scale: kind === 'lamp' ? 0.98 : 0.94, solid: 0.3, sway: 0 });
      placedProps.push([rx, rz]);
    }
  });

  // ---- Per-Island Guaranteed Lush Dense Botanical & Flower-Bed Fill (Every Island Rich & Full!) ----
  const ISLAND_QUOTAS = {
    main:      540,
    hotspring: 175,
    mintai:    155,
    ocean:     195,
    education: 240,
    wetland:   145,
  };
  const treePlaced = [];
  for (const isl of ISLANDS) {
    if (isl.decorative) continue;
    const quota = ISLAND_QUOTAS[isl.id] || 120;
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const [px, pz] of isl.poly) {
      if (px < x0) x0 = px; if (px > x1) x1 = px;
      if (pz < z0) z0 = pz; if (pz > z1) z1 = pz;
    }
    let added = 0;
    for (let tries = 0; tries < quota * 8 && added < quota; tries++) {
      const rx = x0 + rnd() * (x1 - x0);
      const rz = z0 + rnd() * (z1 - z0);
      if (!pointInPoly(rx, rz, isl.poly)) continue;
      if (!canPlace(rx, rz, 0.08)) continue;
      if (nearProp(rx, rz, 0.95)) continue;

      let pool;
      if (isl.id === 'wetland') {
        pool = ['cypress', 'cypress', 'banyan', 'tuft', 'tuft', 'shrub', 'shrub', 'flowers', 'rock'];
      } else if (isl.id === 'ocean') {
        pool = ['palm', 'palm', 'flame', 'flowers', 'flowers', 'flowers', 'shrub', 'shrub', 'tuft', 'rock'];
      } else if (isl.id === 'mintai') {
        pool = ['flame', 'flame', 'banyan', 'palm', 'shrub', 'shrub', 'flowers', 'flowers', 'tuft', 'rock'];
      } else if (isl.id === 'education') {
        pool = ['cypress', 'banyan', 'flame', 'shrub', 'shrub', 'flowers', 'flowers', 'tuft', 'rock', 'bench'];
      } else {
        pool = [
          'banyan', 'banyan', 'flame', 'flame', 'palm', 'palm', 'cypress',
          'shrub', 'shrub', 'shrub', 'flowers', 'flowers', 'flowers', 'tuft', 'tuft', 'rock', 'bench', 'sign',
        ];
      }
      let k = pool[Math.floor(rnd() * pool.length)];
      // 50% 的随机树木换成红色落羽杉（锈红秋色，呼应空明桥网红红杉林）
      if (['banyan', 'flame', 'palm', 'cypress'].includes(k) && rnd() < 0.5) k = 'redCypress';
      const isTree = ['banyan', 'flame', 'palm', 'cypress', 'redCypress'].includes(k);
      // Natural lush tree groves (2.35 min tree spacing) with dense flower & shrub understories!
      if (isTree && treePlaced.some(([tx, tz]) => Math.hypot(rx - tx, rz - tz) < 2.35)) continue;
      if (isTree) treePlaced.push([rx, rz]);
      placedProps.push([rx, rz]);
      const h = placeStamp(k, rx, rz, {
        scale: (isTree ? 0.86 : 0.85) + rnd() * 0.38,
        solid: isTree ? 0.42 : k === 'rock' ? 0.32 : (k === 'bench' || k === 'sign' || k === 'lamp') ? 0.26 : 0,
        sway: ['rock', 'bench', 'sign', 'lamp'].includes(k) ? 0 : isTree ? 0.4 : 0.72,
      });
      // Eco shadow budget: 1 in 3 scattered trees cast soft canopy shadows (keeps lush dappled shade & cool GPU!)
      if (isTree && added % 3 !== 0) {
        h.group.traverse((o) => { if (o.isMesh) o.castShadow = false; });
      }
      added++;
    }
  }

  // Dress scenic North Moon-Viewing Shore
  for (const isl of ISLANDS) {
    if (!isl.decorative) continue;
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + rnd() * 0.4;
      const r = 0.28 + rnd() * 0.62;
      const px = isl.cx + Math.cos(a) * 22 * r;
      const pz = isl.cz + Math.sin(a) * 7.2 * r;
      if (!pointInPoly(px, pz, isl.poly) || Math.hypot(px + 24.0, pz + 98.0) < 6.0) continue;
      const kind = i % 4 === 0 ? 'flame' : i % 4 === 1 ? 'banyan' : i % 4 === 2 ? 'palm' : 'shrub';
      placeStamp(kind, px, pz, { scale: 0.9 + rnd() * 0.3 });
    }
  }

  // ---- 11. Extra Swans, 14 Moored & Gliding Paper Boats, & Animated Swimming Fish Schools! ----
  // Extra black & white paper swans in Jiangnan Pond & calm coves of Xinglin Bay
  buildSwanLakeSwans(H, JIANGNAN_POND.cx, JIANGNAN_POND.cz, 868, 3);
  buildSwanLakeSwans(H, -4.5, 4.0, 876, 3);
  buildSwanLakeSwans(H, 16.0, -64.0, 884, 3);

  const boatPts = shapeSampan();
  const boatCoords = [
    [-16.0, 34.0, C.minnanBrick, C.glazeTile, 0.3, 0.5],
    [42.0, -14.0, '#3b6d7c', C.marigold, -0.45, 0.6],
    [-2.0, -68.0, C.minnanBrick, C.goldPlaque, 0.22, 0.45],
    [40.0, -48.0, '#4a7a64', C.flameRed, -0.25, 0.55],
    [-50.0, -82.0, C.glazeTile, C.minnanBrick, 0.5, 0.5],
    [-80.0, -42.0, '#4a7a64', C.goldPlaque, 0.35, 0.45],
    [-28.0, 62.0, '#3b6d7c', C.glazeTile, 0.15, 0.6],
    [56.0, 18.0, C.minnanBrick, C.goldPlaque, -0.35, 0.5],
    [60.0, 56.0, '#4a7a64', C.marigold, 0.4, 0.55],
    [-34.0, -34.0, C.glazeTile, '#3b6d7c', -0.2, 0.5],
    [16.0, -12.0, C.minnanBrick, C.flameRed, 0.25, 0.45],
    [-58.0, -42.0, '#3b6d7c', C.goldPlaque, 0.6, 0.5],
    [2.0, -86.0, C.glazeTile, C.minnanBrick, -0.4, 0.55],
    [46.0, -82.0, '#4a7a64', C.flameRed, 0.3, 0.5],
  ];
  const boats = boatCoords.map(([bx, bz, hull, stripe, yaw, drift], idx) => {
    const h = H.popup(boatPts, paintSampan({ hull, stripe }), {
      x: bx, z: bz, yaw, scale: 1.05 * MS, res: 0.68, sway: 0,
    });
    return { h, bx, bz, yaw, drift, phase: idx * 1.37 };
  });
  H.onStep((t) => {
    for (const b of boats) {
      b.h.group.rotation.z = Math.sin(t * 1.25 + b.phase) * 0.055;
      b.h.group.position.x = b.bx + Math.sin(t * 0.22 + b.phase) * b.drift * 2.2;
      b.h.group.position.z = b.bz + Math.cos(t * 0.18 + b.phase) * b.drift * 1.6;
      b.h.group.position.y = 0.04 + Math.sin(t * 1.6 + b.phase) * 0.04;
    }
  });

  // Animated Cut-Paper Fish & Koi Schools (1 InstancedMesh = 1 draw call, 0 shadow cost!)
  const fishShape = new THREE.Shape([
    new THREE.Vector2(0.45, 0), new THREE.Vector2(0.18, 0.16), new THREE.Vector2(-0.18, 0.12),
    new THREE.Vector2(-0.46, 0.22), new THREE.Vector2(-0.34, 0), new THREE.Vector2(-0.46, -0.22),
    new THREE.Vector2(-0.18, -0.12), new THREE.Vector2(0.18, -0.16),
  ]);
  const fishGeo = new THREE.ShapeGeometry(fishShape);
  fishGeo.rotateX(-Math.PI / 2);
  const fishMat = new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  const FISH_SCHOOLS = [
    // Golden & red koi in 天鹅湖(8.2, 56.8), 天鹅湖咖啡馆湖畔 & 江南荷塘
    { cx: SWAN_COVE.cx, cz: SWAN_COVE.cz, r: 3.0, n: 12, colors: ['#e87834', '#f2b84b', '#d94838', '#f6eed8'] },
    { cx: SWAN_LAKE.cx, cz: SWAN_LAKE.cz, r: 1.9, n: 8,  colors: ['#e87834', '#f2b84b', '#d94838'] },
    { cx: JIANGNAN_POND.cx, cz: JIANGNAN_POND.cz, r: 2.2, n: 10, colors: ['#e87834', '#d94838', '#f4d068'] },
    // Coastal paper fish schools across Xinglin Bay!
    { cx: -10.0, cz: -75.0, r: 6.5, n: 12, colors: ['#9ed4de', '#f2d078', '#e68c5c', '#d8ecee'] },
    { cx: 14.0,  cz: -4.0,  r: 5.5, n: 10, colors: ['#9ed4de', '#e68c5c', '#f2d078'] },
    { cx: 52.0,  cz: 42.0,  r: 6.0, n: 10, colors: ['#9ed4de', '#d8ecee', '#e89c54'] },
    { cx: -20.0, cz: 48.0,  r: 5.5, n: 10, colors: ['#9ed4de', '#f2d078', '#d8ecee'] },
    { cx: 26.0,  cz: -56.0, r: 6.5, n: 10, colors: ['#9ed4de', '#e68c5c', '#f2d078'] },
  ];
  const fishData = [];
  for (const sc of FISH_SCHOOLS) {
    for (let i = 0; i < sc.n; i++) {
      fishData.push({
        cx: sc.cx, cz: sc.cz,
        rx: sc.r * (0.45 + rnd() * 0.55),
        rz: sc.r * (0.45 + rnd() * 0.55),
        spd: (0.28 + rnd() * 0.34) * (rnd() < 0.5 ? 1 : -1),
        ph: rnd() * Math.PI * 2,
        sz: (0.65 + rnd() * 0.55) * MS,
        col: sc.colors[i % sc.colors.length],
      });
    }
  }
  const fishMesh = new THREE.InstancedMesh(fishGeo, fishMat, fishData.length);
  fishMesh.frustumCulled = false;
  fishMesh.castShadow = false;
  fishMesh.receiveShadow = false;
  const _fc = new THREE.Color(), _fo = new THREE.Object3D();
  fishData.forEach((f, i) => { fishMesh.setColorAt(i, _fc.set(f.col)); });
  if (fishMesh.instanceColor) fishMesh.instanceColor.needsUpdate = true;
  H.scene.add(fishMesh);
  // 鱼食点：按 E 的撒食点，鱼群会被吸过去绕圈，ttl 结束后自然散开
  const fishBait = { x: 0, z: 0, ttl: 0 };
  H.onStep((t, dt) => {
    if (fishBait.ttl > 0) fishBait.ttl = Math.max(0, fishBait.ttl - dt);
    for (let i = 0; i < fishData.length; i++) {
      const f = fishData[i];
      const a = f.ph + t * f.spd;
      let cx = f.cx, cz = f.cz, rx = f.rx, rz = f.rz;
      if (fishBait.ttl > 0) {   // fish smell the food: the school drifts over and circles a tighter ring
        const d = Math.hypot(f.cx - fishBait.x, f.cz - fishBait.z);
        if (d < 8) {
          const k = Math.min(1, (8 - d) / 8) * Math.min(1, fishBait.ttl / 1.5);
          cx = f.cx + (fishBait.x - f.cx) * k;
          cz = f.cz + (fishBait.z - f.cz) * k;
          rx = f.rx * (1 - 0.45 * k);
          rz = f.rz * (1 - 0.45 * k);
        }
      }
      const x = cx + Math.cos(a) * rx;
      const z = cz + Math.sin(a) * rz;
      const dx = -Math.sin(a) * rx * f.spd;
      const dz = Math.cos(a) * rz * f.spd;
      _fo.position.set(x, 0.06, z);
      _fo.rotation.set(0, Math.atan2(-dz, dx) + Math.sin(t * 7.5 + f.ph) * 0.14, 0);
      _fo.scale.setScalar(f.sz);
      _fo.updateMatrix();
      fishMesh.setMatrixAt(i, _fo.matrix);
    }
    fishMesh.instanceMatrix.needsUpdate = true;
  });

  // Animated Papercraft Water Shimmer & Moon-Ring Reflection Glints (1 InstancedMesh = 1 draw call, 0 shadow cost!)
  const shimmerGeo = new THREE.PlaneGeometry(1.0, 0.14);
  shimmerGeo.rotateX(-Math.PI / 2);
  const shimmerMat = new THREE.MeshBasicMaterial({
    color: 0xffffff, transparent: true, opacity: 0.42, depthWrite: false,
  });
  const shimmerData = [];
  // a) Bay-wide drifting paper wave glints (strictly over water, avoiding walkable islands)
  for (let i = 0; i < 165; i++) {
    let sx = 0, sz = 0, ok = false;
    for (let t = 0; t < 12; t++) {
      sx = -112 + rnd() * 176;
      sz = -102 + rnd() * 196;
      if (!onWalkableIsland(sx, sz) && !onBridgeCorridor(sx, sz)) { ok = true; break; }
    }
    if (!ok) continue;
    shimmerData.push({
      x: sx, z: sz,
      len: 0.9 + rnd() * 1.6,
      drift: 0.6 + rnd() * 1.1,
      spd: 0.35 + rnd() * 0.45,
      ph: rnd() * Math.PI * 2,
      moon: false,
    });
  }
  // b) Golden/silver shimmering reflection ripples around 海上月光环
  for (let i = 0; i < 28; i++) {
    const ang = rnd() * Math.PI * 2;
    const rad = 0.8 + rnd() * 6.2;
    shimmerData.push({
      x: AXIS_END[0] + Math.cos(ang) * rad,
      z: AXIS_END[1] + 2.2 + Math.sin(ang) * rad * 0.72,
      len: 0.7 + rnd() * 1.2,
      drift: 0.25 + rnd() * 0.4,
      spd: 0.65 + rnd() * 0.6,
      ph: rnd() * Math.PI * 2,
      moon: true,
    });
  }
  // c) Near-field lake & pond glints: 天鹅湖 / 天鹅湖湾 / 江南荷塘 / 杭州三潭池 — shorter, finer, more visible
  const POND_GLINT_ZONES = [
    { poly: SWAN_LAKE.poly },
    { poly: JIANGNAN_POND.poly },
    { poly: HANGZHOU_POND.poly },
    { circle: SWAN_COVE },
  ];
  for (const zone of POND_GLINT_ZONES) {
    let x0 = 0, x1 = 0, z0 = 0, z1 = 0;
    if (zone.poly) {
      x0 = Math.min(...zone.poly.map((p) => p[0])); x1 = Math.max(...zone.poly.map((p) => p[0]));
      z0 = Math.min(...zone.poly.map((p) => p[1])); z1 = Math.max(...zone.poly.map((p) => p[1]));
    }
    const want = 18;
    for (let i = 0, placed = 0; i < want * 6 && placed < want; i++) {
      let x, z;
      if (zone.poly) {
        x = x0 + rnd() * (x1 - x0); z = z0 + rnd() * (z1 - z0);
        if (!pointInPoly(x, z, zone.poly)) continue;
      } else {
        const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * Math.max(0.8, zone.circle.r - 0.9);
        x = zone.circle.cx + Math.cos(a) * rr; z = zone.circle.cz + Math.sin(a) * rr * 0.82;
      }
      placed++;
      shimmerData.push({
        x, z,
        len: 0.35 + rnd() * 0.4,
        drift: 0.10 + rnd() * 0.16,
        spd: 0.85 + rnd() * 0.7,
        ph: rnd() * Math.PI * 2,
        moon: false,
        near: true,
      });
    }
  }

  const shimmerMesh = new THREE.InstancedMesh(shimmerGeo, shimmerMat, shimmerData.length);
  shimmerMesh.frustumCulled = false;
  shimmerMesh.castShadow = false;
  shimmerMesh.receiveShadow = false;
  const _sc = new THREE.Color(), _so = new THREE.Object3D();
  const updateShimmerTint = (moodId) => {
    const bayCol = moodId === 'night' ? '#a6ccf0' : moodId === 'dusk' ? '#e8b4a6' : moodId === 'golden' ? '#ffdfa0' : '#f4eedc';
    const moonCol = moodId === 'night' ? '#ffe89c' : moodId === 'dusk' ? '#ffd28e' : moodId === 'golden' ? '#ffe6a4' : '#fbf4de';
    shimmerMat.opacity = moodId === 'night' ? 0.62 : moodId === 'dusk' ? 0.58 : moodId === 'golden' ? 0.58 : 0.48;
    for (let i = 0; i < shimmerData.length; i++) {
      shimmerMesh.setColorAt(i, _sc.set(shimmerData[i].moon ? moonCol : bayCol));
    }
    if (shimmerMesh.instanceColor) shimmerMesh.instanceColor.needsUpdate = true;
  };
  updateShimmerTint(flags.MOOD || 'day');
  H.scene.add(shimmerMesh);
  H.onStep((t) => {
    for (let i = 0; i < shimmerData.length; i++) {
      const s = shimmerData[i];
      const wave = Math.sin(t * s.spd + s.ph);
      const pulse = 0.55 + 0.45 * Math.sin(t * (s.spd * 1.7) + s.ph * 1.3);
      _so.position.set(s.x + wave * s.drift, 0.045, s.z + Math.cos(t * s.spd * 0.6 + s.ph) * 0.15);
      _so.rotation.set(0, 0, 0);
      _so.scale.set(s.len * pulse, 1, 0.7 + 0.35 * pulse);
      _so.updateMatrix();
      shimmerMesh.setMatrixAt(i, _so.matrix);
    }
    shimmerMesh.instanceMatrix.needsUpdate = true;
  });

  // ---- 11c. Moored & gliding boats leave a V-shaped cut-paper wake (1 InstancedMesh, per-instance fade) ----
  const wakeShape = new THREE.Shape([
    new THREE.Vector2(0, 0), new THREE.Vector2(0.98, 0.72), new THREE.Vector2(0.90, 0.82),
    new THREE.Vector2(0.12, 0.08), new THREE.Vector2(0.12, -0.08),
    new THREE.Vector2(0.90, -0.82), new THREE.Vector2(0.98, -0.72),
  ]);
  const wakeGeo = new THREE.ShapeGeometry(wakeShape);
  wakeGeo.rotateX(-Math.PI / 2);
  const WAKE_PER_BOAT = 2;
  const wakeCount = boats.length * WAKE_PER_BOAT;
  const wakeAlpha = new Float32Array(wakeCount).fill(0);
  wakeGeo.setAttribute('aAlpha', new THREE.InstancedBufferAttribute(wakeAlpha, 1));
  const wakeMat = new THREE.MeshBasicMaterial({
    color: '#f6efe0', transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide,
  });
  wakeMat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aAlpha; varying float vWakeAlpha;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWakeAlpha = aAlpha;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vWakeAlpha;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a *= vWakeAlpha;');
  };
  const wakeMesh = new THREE.InstancedMesh(wakeGeo, wakeMat, wakeCount);
  wakeMesh.frustumCulled = false;
  wakeMesh.castShadow = false;
  wakeMesh.receiveShadow = false;
  wakeMesh.renderOrder = 2;
  H.scene.add(wakeMesh);
  const _wo = new THREE.Object3D();
  const BOAT_SCALE = 1.05 * MS;
  H.onStep((t) => {
    let i = 0;
    for (const b of boats) {
      const g = b.h.group;
      const yaw = g.rotation.y;
      const cx = Math.cos(yaw), cz = -Math.sin(yaw);          // boat local +X in world (bow)
      for (let k = 0; k < WAKE_PER_BOAT; k++, i++) {
        const u = (t * 0.42 + k * 0.5 + b.phase * 0.11) % 1;   // 0 -> 1 drifting away & fading
        const spread = 0.40 + u * 0.95;
        const dim = (1.15 + u * 0.7) * BOAT_SCALE;
        _wo.position.set(g.position.x - cx * dim, 0.042, g.position.z - cz * dim);
        _wo.rotation.set(0, yaw, 0);
        _wo.scale.set(spread * BOAT_SCALE * 1.5, 1, spread * BOAT_SCALE * 1.1);
        _wo.updateMatrix();
        wakeMesh.setMatrixAt(i, _wo.matrix);
        wakeAlpha[i] = Math.sin(Math.PI * Math.min(1, u * 1.05)) * 0.85;
      }
    }
    wakeMesh.instanceMatrix.needsUpdate = true;
    const attr = wakeGeo.getAttribute('aAlpha');
    if (attr) attr.needsUpdate = true;
  });

  // ---- 11d. 月夜海上孔明灯：14 盏暖黄纸灯从月光环海面缓缓升起（俯矇或靠近月光环时才点亮） ----
  const skyLanternGeo = new THREE.PlaneGeometry(0.62, 0.78);
  const skyLanternMat = new THREE.MeshBasicMaterial({
    color: '#ffca6a', transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false,
  });
  const SKY_LANTERN_N = 14;
  const skyLanternData = Array.from({ length: SKY_LANTERN_N }, (_, i) => ({
    ang: (i / SKY_LANTERN_N) * Math.PI * 2 + rnd() * 0.5,
    rad: 3.5 + rnd() * 15.0,
    y0: rnd() * 18.0,
    spd: 0.42 + rnd() * 0.5,
    ph: rnd() * Math.PI * 2,
    sz: 0.8 + rnd() * 0.5,
  }));
  const skyLanternMesh = new THREE.InstancedMesh(skyLanternGeo, skyLanternMat, SKY_LANTERN_N);
  skyLanternMesh.frustumCulled = false;
  skyLanternMesh.castShadow = false;
  skyLanternMesh.receiveShadow = false;
  skyLanternMesh.visible = false;
  H.scene.add(skyLanternMesh);
  const _kv = new THREE.Object3D();
  H.onStep((t) => {
    const isNight = MOOD_ORDER[moodIdx].id === 'night';
    const hp = window.__papercraft?.heroPos;
    const nearRing = hp ? Math.hypot(hp.x - AXIS_END[0], hp.z - AXIS_END[1]) < 22 : false;
    const on = isNight && (nearRing || ov.active);
    skyLanternMesh.visible = on;
    if (!on) return;
    for (let i = 0; i < SKY_LANTERN_N; i++) {
      const d = skyLanternData[i];
      const rise = (d.y0 + t * d.spd) % 19;
      const sway = Math.sin(t * 0.5 + d.ph) * 0.9;
      _kv.position.set(
        AXIS_END[0] + Math.cos(d.ang + t * 0.05) * (d.rad + sway),
        0.7 + rise,
        AXIS_END[1] + Math.sin(d.ang + t * 0.05) * (d.rad + sway) * 0.8 + 2.0,
      );
      _kv.rotation.set(0, -d.ang + Math.sin(t * 0.7 + d.ph) * 0.25, Math.sin(t * 0.9 + d.ph) * 0.08);
      const fade = Math.min(1, rise / 1.6) * Math.min(1, (19 - rise) / 3.5);
      _kv.scale.setScalar(d.sz * (0.55 + 0.45 * fade));
      _kv.updateMatrix();
      skyLanternMesh.setMatrixAt(i, _kv.matrix);
    }
    skyLanternMesh.instanceMatrix.needsUpdate = true;
  });

  // ---- 12. Living World: Seagulls, Animated Cats & Egrets, 4 Seasons & 4 Weathers! ----
  const life = createLife({
    scene: H.scene, camera: H.camera, heroHeight: 2.0, seed: 33, wind: [0.88, 0.45],
    box: { w: 56, d: 52, h: 8.5 },
  });

  // 1) Soaring Paper Seagulls over Xinglin Bay (3 staggered flocks so sea gulls are always gliding across the bay!)
  life.flock({ size: 7, every: 11, cross: 15, height: 4.2, span: 120, wing: 0.46, colors: ['#fbf8f0', '#e8e2d4'], cut: 'birdWing', day: 1, night: 0.18 });
  life.flock({ size: 6, every: 14, cross: 16, height: 5.2, span: 135, wing: 0.42, colors: ['#f6f2e8', '#dfe4e6'], cut: 'birdWing', day: 1, night: 0.15 });
  life.flock({ size: 5, every: 18, cross: 14, height: 3.5, span: 110, wing: 0.38, colors: ['#fdfaf2', '#ebe4d6'], cut: 'birdWing', day: 1, night: 0.1 });

  // 2) Animated Park Cats (following/napping 'pet') & Shoreline White Egrets ('peck' / 'shy')!
  const CAT_SPOTS = [
    [26.5, 74.0], [21.5, 58.0], [21.0, 35.5], [35.5, 42.0],
    [-11.5, -11.0], [2.5, -37.0], [-20.0, -56.0], [22.0, -72.0],
  ];
  for (const [cx, cz] of CAT_SPOTS) {
    const ch = placeStamp('cat', cx, cz, { scale: 0.92, sway: 0 });
    life.critter(ch.group, { behaviour: 'pet', hero: H.hero?.group?.position, walk, roam: 4.5 });
  }
  const EGRET_SPOTS = [
    [19.2, 69.5], [11.0, 62.0], [45.0, 39.5], [12.0, -2.5],
    [-3.0, -14.0], [16.0, -30.5], [31.5, -66.5], [-16.0, -64.0],
    [-82.0, -61.0], [-87.5, -65.0], [-93.0, -60.5], [-79.0, -64.5],
  ];
  EGRET_SPOTS.forEach(([ex, ez], idx) => {
    const eh = placeStamp('egret', ex, ez, { scale: 1.0, sway: 0 });
    life.critter(eh.group, { behaviour: idx % 2 === 0 ? 'peck' : 'shy', hero: H.hero?.group?.position, walk, roam: 4.0 });
  });

  // 3) Butterflies, Hot-Spring Steam Puffs & Bay Fireflies
  life.flyers({
    count: 18, cut: 'wing', colors: [C.marigold, '#f4b49c', '#f8f0dc', '#b49ed4'],
    anchors: [[22.5, -81.5], [24.5, 34.0], [14.8, 66.5], [-90.5, -63.0]],
    roam: 3.2, size: 0.22, day: 1, night: 0,
  });
  life.puffs({
    at: [[-24.5, 0.4, -13.0], [-23.0, 0.4, -12.2]],
    perEmitter: 4, rise: 0.52, size: [0.28, 0.58], colors: ['#f8f3e8', '#ece4d4'], life: 3.8, day: 1, night: 0.75,
  });
  life.flyers({
    count: 24, cut: 'disc', colors: ['#ffdf7a', '#a8f0e8'],
    anchors: [[MOON_JETTY.endX, MOON_JETTY.endZ], [14.8, 66.5], [5.9, -4.7], [-90.5, -63.0]],
    roam: 3.6, size: 0.15, glow: 1, day: 0, night: 1,
  });
  // Opening-shot dust & fountain spray: the first thing you see has air in it (南门 + 音乐喷泉广场)
  life.flyers({
    count: 16, cut: 'disc', colors: ['#fff4d2', '#d8f0f4'],
    anchors: [[AXIS_START[0], AXIS_START[1]], [fpX, fpZ]],
    roam: 2.4, size: 0.1, day: 0.7, night: 0.2,
  });

  // 4) Dynamic Season & Weather Particle Pools (switchable live via J / R keys!)
  const seasonPools = {
    spring: life.fallers({ count: 38, cut: 'petal', colors: ['#f5b8c8', '#fae2e8', '#f6e7c4', '#e88aa4'], size: [0.16, 0.25], fall: [0.38, 0.65], sway: 0.75, wind: 0.7 }),
    summer: life.fallers({ count: 32, cut: 'petal', colors: [C.flameRed, C.bougainvillea, '#f4a261', '#f6e7c4'], size: [0.16, 0.25], fall: [0.45, 0.78], sway: 0.65, wind: 0.65 }),
    autumn: life.fallers({ count: 42, cut: 'leaf',  colors: ['#d97428', '#b84220', '#e6a838', '#9c4e24'], size: [0.2, 0.3], fall: [0.48, 0.8], sway: 0.72, wind: 0.85 }),
    winter: life.fallers({ count: 48, cut: 'flake', colors: ['#faf6ee', '#e6eef6', '#f2ece0'], size: [0.16, 0.26], fall: [0.32, 0.55], sway: 0.85, wind: 0.45 }),
  };
  const rainPool  = life.fallers({ count: 70,  cut: 'streak', streak: true, colors: ['#dce8f2', '#c0d6e6'], size: [0.24, 0.38], fall: [3.2, 4.4], sway: 0.05, wind: 0.7 });
  const stormPool = life.fallers({ count: 160, cut: 'streak', streak: true, colors: ['#c8dae8', '#9eb8cc', '#e4eff6'], size: [0.3, 0.52], fall: [4.8, 6.4], sway: 0.06, wind: 1.65 });
  const snowPool  = life.fallers({ count: 110, cut: 'flake',  colors: ['#fcfaf4', '#eaf2fa', '#f3eee4'], size: [0.18, 0.34], fall: [0.34, 0.62], sway: 0.95, wind: 0.55, land: 14 });
  const hailPool  = life.fallers({ count: 120, cut: 'disc',   colors: ['#f6f9fc', '#cce0f0', '#e0edf6'], size: [0.14, 0.22], fall: [4.5, 6.2], sway: 0.08, tumble: 4.0, wind: 1.15, land: 6 });
  const mistPool  = life.mist({ count: 18, size: [4.2, 7.6], color: '#f3efe4', opacity: 0.4, speed: 0.45, height: [0.6, 1.8] });

  H.onStep((t, dt) => life.update(dt, H.target));
  H.onRestart(() => life.reset(H.target));

  // ---- 13. 3D Full-Map Overview Mode Controller (V Key / Button) ----
  const OV_DEFAULT = { x: -20.0, z: -2.0, dist: 380, pitch: 58, yaw: 0 };
  const ov = {
    active: false,
    x: OV_DEFAULT.x, z: OV_DEFAULT.z, dist: OV_DEFAULT.dist, pitch: OV_DEFAULT.pitch, yaw: OV_DEFAULT.yaw,
    tx: OV_DEFAULT.x, tz: OV_DEFAULT.z, tdist: OV_DEFAULT.dist, tpitch: OV_DEFAULT.pitch, tyaw: OV_DEFAULT.yaw,
    savedLens: null,
    savedShadow: null,
    savedFar: null,
  };

  const overviewController = (time, dt, ctx) => {
    const k = 1 - Math.exp(-Math.max(dt, 0.016) * 7.5);
    ov.x += (ov.tx - ov.x) * k;
    ov.z += (ov.tz - ov.z) * k;
    ov.dist += (ov.tdist - ov.dist) * k;
    ov.pitch += (ov.tpitch - ov.pitch) * k;
    ov.yaw += (ov.tyaw - ov.yaw) * k;

    if (!ov.savedFar) {
      ov.savedFar = ctx.camera.far;
      ctx.camera.far = 1200;
      ctx.camera.updateProjectionMatrix();
    }

    ctx.target.set(ov.x, 1.0, ov.z);
    const yawR = THREE.MathUtils.degToRad(ov.yaw);
    const pitR = THREE.MathUtils.degToRad(ov.pitch);
    ctx.camera.position.set(
      ov.x + Math.sin(yawR) * Math.cos(pitR) * ov.dist,
      1.0 + Math.sin(pitR) * ov.dist,
      ov.z + Math.cos(yawR) * Math.cos(pitR) * ov.dist,
    );
    ctx.camera.lookAt(ctx.target);
    ctx.setFocus(ov.x, 1.0, ov.z);

    if (!ov.savedLens) {
      ov.savedLens = {
        focusBand: ctx.post.o.focusBand, ramp: ctx.post.o.ramp, maxBlur: ctx.post.o.maxBlur,
        hazeStart: ctx.post.o.hazeStart, hazeEnd: ctx.post.o.hazeEnd, hazeAmount: ctx.post.o.hazeAmount,
      };
      ctx.post.o.focusBand = 0.95;
      ctx.post.o.ramp = 0.45;
      ctx.post.o.maxBlur = 5;
      ctx.post.o.hazeStart = 280;
      ctx.post.o.hazeEnd = 620;
      ctx.post.o.hazeAmount = Math.min(ctx.post.o.hazeAmount, 0.12);
      ctx.post.apply();
    }
    if (!ov.savedShadow && ctx.lights?.key?.shadow?.camera) {
      const sc = ctx.lights.key.shadow.camera;
      ov.savedShadow = { left: sc.left, right: sc.right, top: sc.top, bottom: sc.bottom, far: sc.far };
      sc.left = -155; sc.right = 155; sc.top = 155; sc.bottom = -155; sc.far = 420;
      sc.updateProjectionMatrix();
      ctx.shadowAt.set(ov.x, 0, ov.z);
      ctx.fitShadow(ctx.lights, ctx.shadowAt);
      H.renderer.shadowMap.needsUpdate = true;
    }
    if (ctx.shadowAt.distanceTo(ctx.target) > 12) {
      ctx.shadowAt.copy(ctx.target);
      ctx.fitShadow(ctx.lights, ctx.shadowAt);
      H.renderer.shadowMap.needsUpdate = true;
    }
  };

  function restoreFromOverview() {
    const pc = window.__papercraft;
    if (ov.savedFar && pc?.camera) {
      pc.camera.far = ov.savedFar;
      pc.camera.updateProjectionMatrix();
      ov.savedFar = null;
    }
    if (ov.savedLens && pc?.post) {
      Object.assign(pc.post.o, ov.savedLens);
      pc.post.apply();
      ov.savedLens = null;
    }
    if (ov.savedShadow && pc?.scene) {
      pc.scene.traverse((o) => {
        if (o.isDirectionalLight && o.castShadow && o.shadow?.camera) {
          Object.assign(o.shadow.camera, ov.savedShadow);
          o.shadow.camera.updateProjectionMatrix();
        }
      });
      ov.savedShadow = null;
      H.renderer.shadowMap.needsUpdate = true;
    }
  }

  function setOverview(active) {
    const next = active === undefined ? !ov.active : !!active;
    if (next === ov.active) return;
    ov.active = next;
    ui.setOverviewActive(next);
    if (next) {
      walkGoal = null;
      window.__papercraft?.steer(null);
      inkRing.fadeOut();
      ui.hideHint();
      ov.x = H.target.x; ov.z = H.target.z; ov.dist = H.view.dist; ov.pitch = H.view.pitch; ov.yaw = H.view.yaw;
      ov.tx = OV_DEFAULT.x; ov.tz = OV_DEFAULT.z; ov.tdist = OV_DEFAULT.dist; ov.tpitch = OV_DEFAULT.pitch; ov.tyaw = OV_DEFAULT.yaw;
      H.setCameraController(overviewController);
    } else {
      restoreFromOverview();
      H.setCameraController(null);
      const hp = window.__papercraft?.heroPos;
      if (hp) window.__papercraft.place(hp.x, hp.z);
    }
  }

  const dom = H.renderer.domElement;
  dom.addEventListener('contextmenu', (e) => { if (ov.active) e.preventDefault(); });
  dom.addEventListener('wheel', (e) => {
    if (!ov.active) return;
    e.preventDefault();
    const factor = Math.exp(e.deltaY * 0.0012);
    ov.tdist = THREE.MathUtils.clamp(ov.tdist * factor, 95, 480);
  }, { passive: false });

  // ---- 14. Proximity Pop-Up Awakening + Live Coordinate Tracker + Diegetic Interactions ----
  const inkRing = createInkRing(H.scene);
  const sparks = createPaperSparks(H.scene);

  // 厦门园钢琴广场 (35.5, 66.5): walk across it and it plays a 7-key pentatonic run underfoot
  const PIANO = { x: 35.5, z: 66.5, r: 4.2, keys: [60, 62, 64, 67, 69, 72, 74] };
  let pianoKey = -1;
  H.onStep(() => {
    const hp = window.__papercraft?.heroPos;
    if (!hp) return;
    let k = -1;
    const dx = hp.x - PIANO.x, dz = hp.z - PIANO.z;
    if (Math.hypot(dx, dz) < PIANO.r && !H.isFlying?.() && !ov.active) {
      const a = (Math.atan2(dz, dx) + Math.PI) / (Math.PI * 2);   // 0..1 around the plaza = key 0..6
      k = Math.min(PIANO.keys.length - 1, Math.max(0, Math.floor(a * PIANO.keys.length)));
    }
    if (k === pianoKey) return;
    pianoKey = k;
    if (k >= 0) {
      window.__papercraftMusic?.playMidi(PIANO.keys[k], 0.32);
      sparks.burst(hp.x, (hp.y ?? 0) + 0.4, hp.z, '#ffe082', 5);
    }
  });

  // 天鹅湖 / 天鹅湖湾 / 江南荷塘 / 杭州三潭：按 E 撒鱼食，鱼群围过来绕圈 8 秒
  const pondInfo = (p) => ({ x: p.cx, z: p.cz, r: Math.max(...p.poly.map(([x, z]) => Math.hypot(x - p.cx, z - p.cz))) });
  const WATER_ZONES = [
    { x: SWAN_COVE.cx, z: SWAN_COVE.cz, r: SWAN_COVE.r },
    pondInfo(SWAN_LAKE), pondInfo(JIANGNAN_POND), pondInfo(HANGZHOU_POND),
  ];
  const feedFish = () => {
    const hp = window.__papercraft?.heroPos;
    if (!hp || ov.active) return false;
    let best = null, bestD = 1e9;
    for (const w of WATER_ZONES) {
      const d = Math.max(0, Math.hypot(hp.x - w.x, hp.z - w.z) - w.r);
      if (d < bestD) { bestD = d; best = w; }
    }
    if (!best || bestD > 7) return false;
    const dx = best.x - hp.x, dz = best.z - hp.z, L = Math.hypot(dx, dz) || 1;
    fishBait.x = hp.x + (dx / L) * (bestD + 1.4);   // just inside the water, in front of him
    fishBait.z = hp.z + (dz / L) * (bestD + 1.4);
    fishBait.ttl = 8;
    sparks.burst(fishBait.x, 0.35, fishBait.z, '#ffd874', 7);
    window.__papercraftMusic?.playMidi(79, 0.2);
    toast('鱼食撒下 · 鱼群正在聚过来');
    return true;
  };
  let walkGoal = null;
  let allOpenMode = false; // Default: folded flat, waking up dynamically around 黄未宝 as he walks!
  let moodIdx = Math.max(0, MOOD_ORDER.findIndex((m) => m.id === flags.MOOD));
  let moodAnim = null;
  let userMoved = false;
  let proxTimer = 0;
  let hoverPos = null;
  const _wpos = new THREE.Vector3();

  // Resolve each hinge's world (wx, wz) once (handles hinges riding decks like pier lanterns too)
  function ensureHingeWorldCoords() {
    H.scene.updateMatrixWorld(true);
    for (const h of H.hinges) {
      if (h._wx !== undefined) continue;
      if (h.group.parent && h.group.parent !== H.scene) {
        h.group.getWorldPosition(_wpos);
        h._wx = _wpos.x;
        h._wz = _wpos.z;
      } else {
        h._wx = h.x;
        h._wz = h.z;
      }
      h._popped = false;
    }
  }

  function updateProximityPopups(forceImmediate = false) {
    ensureHingeWorldCoords();
    const hp = window.__papercraft?.heroPos;
    if (!hp) return;
    let changed = false;
    // Always keep 黄未宝 standing upright!
    if (!heroHandle._popped) {
      heroHandle._popped = true;
      H.fold(heroHandle, true, 0.02);
      changed = true;
    }
    const forceAll = allOpenMode || ov.active;
    const hideTinyInOv = ov.active && ov.dist > 140;
    const cullR = H.isFlying?.() ? 60 : 48;
    for (const h of H.hinges) {
      if (h === heroHandle) { h.group.visible = true; continue; }
      const d = Math.hypot(h._wx - hp.x, h._wz - hp.z);
      // Distance visibility culling: skips ~85% of off-screen draw calls & matrix updates in Walk Mode!
      const vis = ov.active ? (!h._tiny || !hideTinyInOv) : (d <= cullR);
      if (h.group.visible !== vis) h.group.visible = vis;
      if (!vis) {
        if (h._popped && !forceAll) { h._popped = false; h.reset(0); }
        continue;
      }
      if (forceAll) {
        if (!h._popped) {
          h._popped = true;
          H.fold(h, true, Math.min(1.2, 0.04 + d * 0.006));
          changed = true;
        }
        continue;
      }
      const isMajor = h.size >= 0.25 || h.sight;
      const flyBonus = H.isFlying?.() ? 3.5 : 0;
      const wakeR = (isMajor ? 12.5 : 9.0) + flyBonus;
      const sleepR = (isMajor ? 16.5 : 12.5) + flyBonus;
      if (!h._popped && d <= wakeR) {
        h._popped = true;
        H.fold(h, true, forceImmediate ? Math.min(0.45, 0.04 + d * 0.018) : Math.min(0.28, d * 0.01));
        changed = true;
      } else if (h._popped && d >= sleepR) {
        h._popped = false;
        H.fold(h, false, 0.04);
        changed = true;
      }
    }
    if (changed) H.markShadowDirty?.(1.6);
  }

  function zoneNameAt(x, z) {
    if (Math.hypot(x - SWAN_COVE.cx, z - SWAN_COVE.cz) < 4.5 && !onWalkableIsland(x, z)) return '天鹅湖';
    if (inSwanLake(x, z)) return '天鹅湖咖啡馆 · 湖畔';
    if (inJiangnanPond(x, z)) return '主展岛 · 江南荷塘';
    const isl = onWalkableIsland(x, z);
    if (isl) return isl.name;
    const br = onBridgeCorridor(x, z);
    if (br) return br.name || '跨海栈桥';
    return '杏林湾水面';
  }

  let seasonIdx = 1; // default: 盛夏凤凰 (summer)
  let weatherIdx = 0; // default: 微风晴朗 (clear)

  function applyAtmosphere() {
    const moodId = MOOD_ORDER[moodIdx].id;
    const season = SEASON_ORDER[seasonIdx];
    const weather = WEATHER_ORDER[weatherIdx];

    // Toggle seasonal fallers & all 7 weather pools cleanly (clear / gust / mist / rain / storm / snow / hail!)
    const w = weather.id;
    const hideSeason = w === 'rain' || w === 'storm' || w === 'snow' || w === 'hail';
    for (const [sid, pool] of Object.entries(seasonPools)) {
      const on = sid === season.id && !hideSeason;
      if (pool.mesh) pool.mesh.visible = on;
      pool.day = on ? (w === 'gust' ? 1.0 : 0.45) : 0;
      pool.night = on ? (w === 'gust' ? 0.8 : 0.3) : 0;
    }
    const setPool = (p, on, dVal = 1, nVal = 0.85) => {
      if (p.mesh) p.mesh.visible = on;
      p.day = on ? dVal : 0;
      p.night = on ? nVal : 0;
    };
    setPool(rainPool,  w === 'rain');
    setPool(stormPool, w === 'storm', 1, 0.9);
    setPool(snowPool,  w === 'snow',  1, 0.9);
    setPool(hailPool,  w === 'hail',  1, 0.85);
    setPool(mistPool,  w === 'mist' || w === 'storm', w === 'storm' ? 0.65 : 1, 0.55);

    // Compose lighting mood with season & rich weather atmosphere across ALL moods!
    const isStorm = w === 'storm' || w === 'hail';
    const isSnow = w === 'snow';
    if (moodId === 'day') {
      const custom = {
        key:  isStorm ? '#cfd8e4' : isSnow ? '#f8f2e8' : w === 'rain' ? '#e8e8e6' : w === 'mist' ? '#f6e8cc' : season.key,
        ki:   isStorm ? 1.85 : isSnow ? 2.85 : w === 'rain' ? 2.4 : w === 'mist' ? 2.6 : 3.0,
        fill: isStorm ? '#6e84a2' : isSnow ? '#aac2e6' : w === 'rain' ? '#8ea6bc' : w === 'mist' ? '#7aa4a0' : season.id === 'winter' ? '#b8cce6' : '#f2e0ca',
        fi:   isStorm ? 1.15 : isSnow ? 0.95 : w === 'rain' ? 1.05 : 0.82,
        leak: isStorm ? '#384c6c' : isSnow ? '#6882b0' : w === 'rain' ? '#52687e' : w === 'mist' ? '#4a7068' : season.leak,
        bg:   isStorm ? '#6c7e94' : isSnow ? '#9db0c6' : w === 'mist' ? '#8aa6a2' : w === 'rain' ? '#7892a6' : C.bayLight,
        post: {
          tint: isSnow ? [0.97, 0.99, 1.04] : isStorm ? [0.95, 0.98, 1.04] : season.tint,
          haze: isStorm ? '#6c7e94' : isSnow ? '#b8c4d8' : w === 'mist' ? '#8aa6a2' : w === 'rain' ? '#92a4b2' : season.haze,
          hazeAmount: isStorm ? 0.52 : w === 'mist' ? 0.48 : isSnow ? 0.36 : w === 'rain' ? 0.34 : 0.22,
          saturation: isStorm ? 0.78 : isSnow ? 0.76 : w === 'rain' ? 0.86 : season.id === 'winter' ? 0.84 : 0.98,
        },
      };
      H.mixMood(custom, custom, 0);
    } else {
      const base = PARK_MOODS[moodId] || {};
      const bp = base.post || {};
      const hazeBoost = isStorm ? 0.2 : w === 'mist' ? 0.22 : (w === 'rain' || isSnow) ? 0.1 : 0;
      const satScale = isStorm ? 0.82 : isSnow ? 0.84 : w === 'rain' ? 0.9 : 1.0;
      const composed = {
        ...base,
        ki: (base.ki ?? 2.4) * (isStorm ? 0.78 : w === 'rain' ? 0.88 : 1.0),
        post: {
          ...bp,
          hazeAmount: Math.min(0.92, (bp.hazeAmount ?? 0.3) + hazeBoost),
          saturation: (bp.saturation ?? 1.0) * satScale,
        },
      };
      H.mixMood(composed, composed, 0);
    }
    updateShimmerTint(moodId);
    applySeasonTint(season.id);
    life.setNight?.(moodId === 'night' ? 1 : moodId === 'dusk' ? 0.55 : 0);
    ui.updateMoodLabel(moodId);
    ui.updateSeasonLabel(season.id);
    ui.updateWeatherLabel(weather.id);
  }

  const setMoodByIndex = (nextIdx) => {
    const prevId = MOOD_ORDER[moodIdx].id;
    moodIdx = (nextIdx + MOOD_ORDER.length) % MOOD_ORDER.length;
    const nextId = MOOD_ORDER[moodIdx].id;
    if (nextId === 'day') {
      moodAnim = null;
      applyAtmosphere();
    } else {
      moodAnim = { from: prevId, to: nextId, t: 0, dur: 1.0 };
      updateShimmerTint(nextId);
      life.setNight?.(nextId === 'night' ? 1 : nextId === 'dusk' ? 0.55 : 0);
      ui.updateMoodLabel(nextId);
    }
  };

  const toggleFlight = () => {
    if (ov.active) setOverview(false);
    const nowFlying = H.setFlying?.();
    ui.updateFlyLabel(nowFlying);
    ui.hideHint();
    userMoved = true;
    updateProximityPopups(true);
  };

  const toggleAllOpenMode = () => {
    allOpenMode = !allOpenMode;
    ui.updateFoldLabel(allOpenMode);
    updateProximityPopups(true);
  };

  let outfitIdx = 0;
  try {
    const savedOutfit = Number(localStorage.getItem('yby_outfit'));
    if (Number.isFinite(savedOutfit) && savedOutfit > 0) {
      outfitIdx = savedOutfit;
      heroNode.userData.setOutfit(outfitIdx);
    }
  } catch {}
  const cycleHeroOutfit = () => {
    outfitIdx++;
    const def = heroNode.userData.setOutfit(outfitIdx);
    try { localStorage.setItem('yby_outfit', String(outfitIdx)); } catch {}
    ui.updateOutfitLabel(def.label);
    const hp = window.__papercraft?.heroPos;
    if (hp) sparks.burst(hp.x, hp.y + 1.4, hp.z, '#ffd874', 9);
    H.markShadowDirty?.(0.8);
  };
  const cycleQuality = () => {
    const next = H.setQuality?.();
    if (next) ui.updateQualityLabel(next);
  };

  // ---- 折纸明信片拍照 (K) + 3D 路线纸箭头 ----
  function toast(msg, ms = 2000) {
    let el = document.getElementById('yby-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'yby-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = window.setTimeout(() => el.classList.remove('show'), ms);
  }

  function nearestLandmark() {
    const hp = window.__papercraft?.heroPos;
    let best = LANDMARKS[0], bestD = Infinity;
    for (const lm of LANDMARKS) {
      const d = Math.hypot(lm.visitX - (hp?.x ?? 0), lm.visitZ - (hp?.z ?? 0));
      if (d < bestD) { bestD = d; best = lm; }
    }
    return best;
  }

  function takePostcard() {
    const cvs = H.renderer.domElement;
    try { window.__papercraft?.step(0, 60); } catch {}
    const W = 1280, Ht = 860, fx = 60, fy = 54, fw = W - 120, fh = 604;
    const out = document.createElement('canvas');
    out.width = W; out.height = Ht;
    const g = out.getContext('2d');
    g.fillStyle = '#f3e7ce';
    g.fillRect(0, 0, W, Ht);
    g.fillStyle = 'rgba(120, 92, 60, 0.05)';                 // 卡纸纤维点
    for (let i = 0; i < 2600; i++) g.fillRect(Math.random() * W, Math.random() * Ht, 1.6, 1.6);
    // 3D 画面：居中 cover 裁切进明信片相框
    const sw = cvs.width || 1, sh = cvs.height || 1;
    const k = Math.max(fw / sw, fh / sh), cw = fw / k, ch = fh / k;
    g.save();
    g.beginPath(); g.rect(fx, fy, fw, fh); g.clip();
    try { g.drawImage(cvs, (sw - cw) / 2, (sh - ch) / 2, cw, ch, fx, fy, fw, fh); } catch {}
    g.restore();
    g.strokeStyle = 'rgba(90, 58, 40, 0.5)'; g.lineWidth = 2;
    g.strokeRect(fx - 7, fy - 7, fw + 14, fh + 14);
    const lm = nearestLandmark();
    // 朱红印章
    const sx = fx + 46, sy = Ht - 166;
    g.save();
    g.translate(sx, sy);
    g.rotate(-0.06);
    g.fillStyle = 'rgba(184, 59, 44, 0.93)';
    g.fillRect(-38, -38, 76, 76);
    g.strokeStyle = 'rgba(255, 244, 226, 0.92)'; g.lineWidth = 2.5;
    g.strokeRect(-31, -31, 62, 62);
    g.fillStyle = '#fdf6e6';
    g.font = '700 26px "Songti SC","Noto Serif SC",Georgia,serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(lm.stamp.slice(0, 2), 0, 2);
    g.restore();
    // 落款文字
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.fillStyle = '#3a2317';
    g.font = '700 30px "Songti SC","Noto Serif SC",Georgia,serif';
    g.fillText(lm.name, sx + 62, Ht - 130);
    g.fillStyle = 'rgba(74, 48, 30, 0.82)';
    g.font = '15px "Songti SC","Noto Serif SC",Georgia,serif';
    g.fillText(`${lm.island} · ${lm.desc}`.slice(0, 44), sx + 62, Ht - 102);
    const d0 = new Date();
    const stampDate = `${d0.getFullYear()}.${String(d0.getMonth() + 1).padStart(2, '0')}.${String(d0.getDate()).padStart(2, '0')}`;
    g.fillStyle = 'rgba(90, 58, 40, 0.78)';
    g.font = '13px "Songti SC","Noto Serif SC",Georgia,serif';
    g.textAlign = 'right';
    g.fillText('纸艺园博苑 · 厦门杏林湾', W - fx, Ht - 100);
    g.fillText(stampDate, W - fx, Ht - 78);
    out.toBlob((blob) => {
      if (!blob) { toast('明信片导出失败，请重试'); return; }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `纸艺园博苑-${lm.stamp}-${stampDate.replace(/\./g, '')}.png`;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      toast(`明信片已导出 · ${lm.name}`);
      try { window.__lastPostcard = out.toDataURL('image/png'); } catch {}
      window.__papercraftMusic?.playMidi(76, 0.22);
    }, 'image/png');
  }

  // 3D 纸箭头：指向当前路线下一个未打卡地标（未选路线时隐藏）
  const routeArrow = (() => {
    const shape = new THREE.Shape([
      new THREE.Vector2(0, 0.52), new THREE.Vector2(0.36, 0.04), new THREE.Vector2(0.15, 0.04),
      new THREE.Vector2(0.15, -0.44), new THREE.Vector2(-0.15, -0.44), new THREE.Vector2(-0.15, 0.04),
      new THREE.Vector2(-0.36, 0.04),
    ]);
    const geo = new THREE.ShapeGeometry(shape);
    const mat = new THREE.MeshBasicMaterial({ color: '#e2a437', transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.scale.setScalar(1.15);
    mesh.visible = false;
    mesh.frustumCulled = false;
    H.scene.add(mesh);
    return mesh;
  })();

  const ui = createPaperUI({
    isCapture: new URLSearchParams(location.search).has('capture'),
    getHeroPos: () => window.__papercraft?.heroPos,
    onCycleMood: () => setMoodByIndex(moodIdx + 1),
    onCycleSeason: () => { seasonIdx = (seasonIdx + 1) % SEASON_ORDER.length; applyAtmosphere(); },
    onCycleWeather: () => { weatherIdx = (weatherIdx + 1) % WEATHER_ORDER.length; applyAtmosphere(); },
    onCycleOutfit: cycleHeroOutfit,
    onCycleQuality: cycleQuality,
    onInteract: feedFish,
    onRouteChange: () => {},
    takePostcard,
    onToggleFly: toggleFlight,
    onToggleFold: toggleAllOpenMode,
    onToggleOverview: (force) => {
      setOverview(force);
      updateProximityPopups(true);
    },
    onOverviewZoom: (mult) => { ov.tdist = THREE.MathUtils.clamp(ov.tdist * mult, 95, 480); },
    onOverviewReset: () => {
      ov.tx = OV_DEFAULT.x; ov.tz = OV_DEFAULT.z; ov.tdist = OV_DEFAULT.dist; ov.tpitch = OV_DEFAULT.pitch; ov.tyaw = OV_DEFAULT.yaw;
    },
    onSelectLandmark: (lm) => {
      userMoved = true;
      ui.hideHint();
      walkGoal = null;
      window.__papercraft?.steer(null);
      inkRing.fadeOut();
      if (H.isFlying?.()) { H.setFlying(false); ui.updateFlyLabel(false); }
      if (ov.active) {
        ov.active = false;
        ui.setOverviewActive(false);
        restoreFromOverview();
        H.setCameraController(null);
      }
      const y = window.__papercraft?.place(lm.visitX, lm.visitZ);
      if (y !== null) {
        updateProximityPopups(true);
        triggerLandmark(lm, true);
      }
    },
  });

  // 路线纸箭头每帧跟随黄未宝，指向当前路线下一个未打卡地标
  H.onStep((t) => {
    const target = ui.getRouteNextStop?.();
    const hp = window.__papercraft?.heroPos;
    if (!target || !hp) { routeArrow.visible = false; return; }
    const dx = target.visitX - hp.x, dz = target.visitZ - hp.z;
    routeArrow.visible = true;
    routeArrow.position.set(hp.x, (hp.y ?? 0) + 3.6 + Math.sin(t * 2.2) * 0.12, hp.z);
    routeArrow.rotation.z = Math.atan2(-dx, -dz);
  });
  ui.updateMoodLabel(MOOD_ORDER[moodIdx].id);
  ui.updateSeasonLabel(SEASON_ORDER[seasonIdx].id);
  ui.updateWeatherLabel(WEATHER_ORDER[weatherIdx].id);
  ui.updateOutfitLabel(heroNode.userData.getOutfit().label);
  ui.updateFlyLabel(false);
  ui.updateFoldLabel(false);

  let celebratedRoute = null;
  function triggerLandmark(lm, forceShow = false) {
    const lantern = lanternMap.get(lm.id);
    const wasLit = lantern?.lit;
    if (lantern && !lantern.lit) {
      lantern.lit = true;
      lantern.catchT = 0;
      sparks.burst(lm.postX, 1.8, lm.postZ, '#ffd468', 11);
    }
    if (!wasLit || forceShow) ui.markVisited(lm);
    // 整条路线打卡完毕：纸艺礼花 + 提示（每条路线只庆祝一次）
    const rNow = ui.getRouteActive?.();
    if (rNow && !ui.getRouteNextStop?.() && celebratedRoute !== rNow.id) {
      celebratedRoute = rNow.id;
      sparks.burst(lm.postX, 2.2, lm.postZ, '#f5c33b', 20);
      toast(`路线完成 · ${rNow.label}`);
      window.__papercraftMusic?.playMidi(84, 0.26);
    }
  }

  const raycaster = new THREE.Raycaster();
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const ndc = new THREE.Vector2();
  const hitPt = new THREE.Vector3();
  let clickStart = null;

  const activePointers = new Map();
  let pinchState = null;

  dom.addEventListener('pointerdown', (e) => {
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointers.size === 2 && ov.active) {
      const [p1, p2] = [...activePointers.values()];
      pinchState = {
        dist: Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1,
        cx: (p1.x + p2.x) * 0.5,
        cy: (p1.y + p2.y) * 0.5,
      };
      clickStart = null;
      return;
    }
    clickStart = { x: e.clientX, y: e.clientY, lastX: e.clientX, lastY: e.clientY, moved: 0, btn: e.button };
  });
  window.addEventListener('pointermove', (e) => {
    if (activePointers.has(e.pointerId)) {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }
    if (pinchState && activePointers.size === 2 && ov.active) {
      const [p1, p2] = [...activePointers.values()];
      const nd = Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1;
      const ncx = (p1.x + p2.x) * 0.5, ncy = (p1.y + p2.y) * 0.5;
      ov.tdist = THREE.MathUtils.clamp(ov.tdist * (pinchState.dist / nd), 95, 480);
      ov.tyaw = THREE.MathUtils.clamp(ov.tyaw - (ncx - pinchState.cx) * 0.25, -45, 45);
      ov.tpitch = THREE.MathUtils.clamp(ov.tpitch + (ncy - pinchState.cy) * 0.18, 42, 74);
      pinchState.dist = nd; pinchState.cx = ncx; pinchState.cy = ncy;
      return;
    }
    if (!clickStart) return;
    const mx = e.clientX - clickStart.lastX;
    const my = e.clientY - clickStart.lastY;
    clickStart.lastX = e.clientX;
    clickStart.lastY = e.clientY;
    clickStart.moved += Math.abs(mx) + Math.abs(my);
    if (ov.active) {
      if (clickStart.btn === 2 || e.shiftKey) {
        ov.tyaw = THREE.MathUtils.clamp(ov.tyaw - mx * 0.22, -45, 45);
        ov.tpitch = THREE.MathUtils.clamp(ov.tpitch + my * 0.16, 42, 74);
      } else {
        const panScale = ov.dist * 0.00145;
        const yr = THREE.MathUtils.degToRad(ov.yaw);
        const dx = -mx * panScale;
        const dz = -my * panScale * 1.25;
        ov.tx = THREE.MathUtils.clamp(ov.tx + dx * Math.cos(yr) + dz * Math.sin(yr), -115, 65);
        ov.tz = THREE.MathUtils.clamp(ov.tz - dx * Math.sin(yr) + dz * Math.cos(yr), -105, 98);
      }
    }
  });
  const clearPointer = (e) => {
    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) pinchState = null;
  };
  window.addEventListener('pointerup', clearPointer);
  window.addEventListener('pointercancel', clearPointer);
  dom.addEventListener('pointerup', (e) => {
    if (!clickStart || clickStart.moved >= 6 || ui.isSheetOpen()) {
      clickStart = null;
      return;
    }
    clickStart = null;
    const rect = dom.getBoundingClientRect();
    ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -(((e.clientY - rect.top) / rect.height) * 2 - 1));
    raycaster.setFromCamera(ndc, H.camera);
    if (!raycaster.ray.intersectPlane(groundPlane, hitPt)) return;

    let targetX = hitPt.x, targetZ = hitPt.z;
    const isAir = H.isFlying?.();
    let surf = isAir ? { y: 0 } : walk.surface(targetX, targetZ);
    if (!isAir && (!surf || surf.y >= 10)) {
      for (const lm of LANDMARKS) {
        if (Math.hypot(hitPt.x - lm.x, hitPt.z - lm.z) < 5.5) {
          targetX = lm.visitX;
          targetZ = lm.visitZ;
          surf = walk.surface(targetX, targetZ);
          break;
        }
      }
    }
    if (surf && surf.y < 10) {
      userMoved = true;
      ui.hideHint();
      if (ov.active) {
        ov.active = false;
        ui.setOverviewActive(false);
        restoreFromOverview();
        H.setCameraController(null);
        window.__papercraft?.place(targetX, targetZ);
        updateProximityPopups(true);
      } else {
        walkGoal = { x: targetX, z: targetZ, stuckT: 0, lastD: Infinity };
        inkRing.show(targetX, surf.y, targetZ);
      }
    }
  });

  window.addEventListener('keydown', (e) => {
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      if (ov.active) {
        setOverview(false);
        updateProximityPopups(true);
      }
      userMoved = true;
      ui.hideHint();
      if (walkGoal) {
        walkGoal = null;
        window.__papercraft?.steer(null);
        inkRing.fadeOut();
      }
    }
  });

  H.onStep((t, dt) => {
    inkRing.update(dt);
    sparks.update(dt);
    if (ov.active) ui.updateOverviewPins(H.camera, dom);

    if (moodAnim) {
      moodAnim.t += dt;
      const k = Math.min(1, moodAnim.t / moodAnim.dur);
      const e = k * k * (3 - 2 * k);
      H.mixMood(moodAnim.from, moodAnim.to, e);
      if (k >= 1) moodAnim = null;
    }

    for (const lantern of lanternMap.values()) {
      if (lantern.catchT >= 0 && lantern.catchT < 2.2) {
        lantern.catchT += dt;
        const u = Math.min(1, lantern.catchT / 0.6);
        const rise = u < 1 ? (1 - Math.pow(1 - u, 3)) * 1.85 : 1.28 + Math.exp(-(lantern.catchT - 0.6) * 2.5) * 0.45 * Math.cos((lantern.catchT - 0.6) * 16);
        lantern.setGlow(rise);
      } else if (lantern.catchT >= 2.2) {
        lantern.setGlow(1.28 + 0.14 * Math.sin(t * 2.1 + (lantern._breathe ?? 0)));   // settled: a slow warm breath
      }
    }

    // ---- 雨天油纸伞: 雨 / 暴雨 / 冰雹时撑伞，起飞即收 ----
    const wNow = WEATHER_ORDER[weatherIdx]?.id;
    heroNode.userData.setRainGear?.((wNow === 'rain' || wNow === 'storm' || wNow === 'hail') && !H.isFlying?.());

    // ---- Warm practical lights breathe at dusk & night (lamps of every landmark) ----
    const lampMood = PARK_MOODS[MOOD_ORDER[moodIdx].id] || {};
    const moodLamp = lampMood.lamp ?? 0;
    if (moodLamp > 0 && !moodAnim) {          // never fight the 1s mood blend: it owns the level while it runs
      const lampArr = H.lampLights || [];
      for (let i = 0; i < lampArr.length; i++) {
        const P = lampArr[i];
        P.intensity = moodLamp * (P.userData.k ?? 1) * (0.90 + 0.10 * Math.sin(t * 1.8 + i * 1.37));
      }
    }

    const hp = window.__papercraft?.heroPos;
    if (!hp) return;

    // Proximity pop-up awakening check (~8 Hz) + live hero coordinate readout
    proxTimer += dt;
    if (proxTimer >= 0.12) {
      proxTimer = 0;
      updateProximityPopups(false);
      ui.updateCoords({
        hero: hp,
        heroZone: zoneNameAt(hp.x, hp.z),
        cursor: hoverPos,
        zone: hoverPos ? zoneNameAt(hoverPos.x, hoverPos.z) : zoneNameAt(hp.x, hp.z),
      });
    }

    if (walkGoal) {
      const dx = walkGoal.x - hp.x, dz = walkGoal.z - hp.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.75) {
        walkGoal = null;
        window.__papercraft.steer(null);
        inkRing.fadeOut();
      } else {
        window.__papercraft.steer(dx, dz);
        if (Math.abs(dist - walkGoal.lastD) < 0.008) walkGoal.stuckT += dt;
        else walkGoal.stuckT = 0;
        walkGoal.lastD = dist;
        if (walkGoal.stuckT > 0.75) {
          walkGoal = null;
          window.__papercraft.steer(null);
          inkRing.fadeOut();
        }
      }
    }

    if (userMoved || Math.hypot(hp.x - HERO_START[0], hp.z - HERO_START[1]) > 2.2) {
      for (const lm of LANDMARKS) {
        const lantern = lanternMap.get(lm.id);
        if (lantern && !lantern.lit && Math.hypot(hp.x - lm.x, hp.z - lm.z) < lm.radius) {
          triggerLandmark(lm, false);
        }
      }
    }
  });

  H.onRestart(() => {
    for (const h of H.hinges) h._popped = false;
    proxTimer = 0;
  });

  // Boot: everything starts folded flat EXCEPT 黄未宝 and the pop-ups immediately around him!
  H.cue(0.02, () => {
    allOpenMode = new URLSearchParams(location.search).has('allopen');
    ui.updateFoldLabel(allOpenMode);
    updateProximityPopups(true);
  });

  // Subtle distant lightning flash pulse during 倾盆暴雨
  let lightningTimer = 6.0, lightningFlash = 0, baseStormExp = null;
  H.onStep((t, dt) => {
    const isStormNow = WEATHER_ORDER[weatherIdx]?.id === 'storm';
    const pc = window.__papercraft;
    if (!isStormNow || !pc?.post) {
      if (lightningFlash > 0 && pc?.post && baseStormExp !== null) {
        pc.post.o.exposure = baseStormExp;
        pc.post.apply();
        lightningFlash = 0; baseStormExp = null;
      }
      return;
    }
    lightningTimer -= dt;
    if (lightningTimer <= 0) {
      lightningTimer = 7 + (Math.sin(t * 13.7) * 0.5 + 0.5) * 9;
      lightningFlash = 0.28;
      baseStormExp = pc.post.o.exposure;
    }
    if (lightningFlash > 0 && baseStormExp !== null) {
      lightningFlash = Math.max(0, lightningFlash - dt);
      const pulse = Math.sin((lightningFlash / 0.28) * Math.PI) * (lightningFlash > 0.12 ? 1.0 : 0.45);
      pc.post.o.exposure = baseStormExp + pulse * 0.32;
      pc.post.apply();
      if (lightningFlash === 0) { pc.post.o.exposure = baseStormExp; pc.post.apply(); baseStormExp = null; }
    }
  });

  // 合批：走完全部道具后再做，之后每帧由 batch.js 同步实例矩阵（动画/阴影不变）
  // 合批默认关闭：实测这个场景的视锥剔除很有效（2370 张道具卡片只有约 240 张在视野内），
  // 换成覆盖全园的实例网格后三角形从 287k 涨到 3.28M，软件渲染下帧时间反而 4 倍变差。
  // ?batch 可打开对比（draw call 1109 → 752），用 ?fps 看自己机器上到底是 draw call 还是填充率吃亏。
  if (new URLSearchParams(location.search).has('batch')) batchStaticCards({ scene: H.scene, renderer: H.renderer });
  H.start();
  ui.updateQualityLabel?.(H.getQuality?.() || 'standard');
  applyAtmosphere();
  window.__papercraftBooted?.();
  // Smoothly dismiss paper loading screen once scene is ready
  const loaderEl = document.getElementById('paper-loader');
  if (loaderEl) {
    requestAnimationFrame(() => {
      loaderEl.classList.add('done');
      window.setTimeout(() => loaderEl.remove(), 550);
    });
  }
  window.__papercraftOverview = {
    setOverview: (on) => { setOverview(on); updateProximityPopups(true); },
    setFlying: (on) => { const f = H.setFlying?.(on); ui.updateFlyLabel(f); updateProximityPopups(true); return f; },
    setSeason: (i) => { seasonIdx = i % SEASON_ORDER.length; applyAtmosphere(); },
    setWeather: (i) => { weatherIdx = i % WEATHER_ORDER.length; applyAtmosphere(); },
    state: ov,
  };
  if (flags.MOOD === 'night') life.setNight?.(1);
  else if (flags.MOOD === 'dusk') life.setNight?.(0.55);
  if (new URLSearchParams(location.search).has('overview')) {
    H.cue(0.05, () => setOverview(true));
  }
}

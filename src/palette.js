// 纸艺园博苑 — Palette, Moods, True-Proportion 6-Island Real Map (1:12.5)
// Features the iconic straight ceremonial axis from 南门迎宾牌楼 -> 喷泉广场(左侧天鹅湖) -> 主展览馆 ->
// 空明桥 -> 温泉岛 -> 清远桥 -> 闽台岛(杏林阁) -> 皓洁桥 -> 中华教育岛 -> 观月栈桥 -> 海上月光环!
import { MOODS } from './harness.js';
import { REAL_ISLANDS } from './islands-data.js';

export const MODEL_SCALE = 0.56;

// ---- Straight Ceremonial Axis (南门 -> 月光环) ----
export const AXIS_START = [28.0, 86.0];
export const AXIS_END   = [-12.6, -80.5];
const _adx = AXIS_END[0] - AXIS_START[0], _adz = AXIS_END[1] - AXIS_START[1];
const _alen = Math.hypot(_adx, _adz);
export const AXIS_UX = _adx / _alen;   // -0.2369 (pointing north-northwest along axis)
export const AXIS_UZ = _adz / _alen;   // -0.9715
// Rotation Y so local -Z aligns with (AXIS_UX, AXIS_UZ) and front face (+Z) faces south toward 南门!
export const AXIS_ROT = Math.atan2(-AXIS_UX, -AXIS_UZ); // +0.2392 rad (+13.7 deg)
export const axisAt = (t) => [
  +(AXIS_START[0] + _adx * t).toFixed(2),
  +(AXIS_START[1] + _adz * t).toFixed(2),
];

// ---- 1. Derived Palette (Xiamen Minnan Coastal Architecture & Subtropical Garden Expo) ----
export const C = {
  bayLight:     '#5696bc',
  bayDeep:      '#32688e',
  bayShoal:     '#78b2ce',
  bayFoam:      '#f0e8d6',
  islandBase:   '#d0d6b8',
  islandWashA:  '#bcc7a4',
  islandWashB:  '#d9d9bc',
  granitePath:  '#e8dfd0',
  graniteEdge:  '#c7beae',
  sandCove:     '#ebd7b2',
  pondWater:    '#57989e',
  pondDeep:     '#3a747c',
  hotSpring:    '#74b8b8',
  marshWater:   '#62948e',
  minnanBrick:  '#b8543d',
  minnanDark:   '#863626',
  glazeTile:    '#db7a32',
  glazeBright:  '#eb9a4c',
  royalRed:     '#a83228',
  royalGold:    '#dca436',
  whiteGranite: '#e2dac9',
  graniteShade: '#bfb5a2',
  slateTile:    '#4b5e6e',
  slateLight:   '#6c8090',
  lingnanJade:  '#4d7c6e',
  cedarWood:    '#8c5534',
  cedarDark:    '#5c3620',
  jiangnanWall: '#ece4d4',
  banyanLeaf:   '#4d7e58',
  banyanLight:  '#729b68',
  palmLeaf:     '#5e8f56',
  cypressLeaf:  '#466c54',
  willowLeaf:   '#789c62',
  bushJade:     '#477a66',
  bushOlive:    '#7b9256',
  flameRed:     '#d64538',
  bougainvillea:'#c84468',
  marigold:     '#e5a93c',
  lavender:     '#8c7ab0',
  lotusPink:    '#e48a98',
  goldPlaque:   '#e6b84c',
  windowGlow:   '#ffc65c',
  moonGlow:     '#ffe8a8',
  ink:          '#342419',
  shadowLeak:   '#8a5a32',
  hazeDay:      '#c4d0d2',
};

// ---- 2. Custom Xiamen Bay Moods ----
export const PARK_MOODS = {
  ...MOODS,
  golden: {
    key: '#ffc98e', ki: 3.35, dir: [-0.85, 0.52, 0.5],
    fill: '#b0bed8', fi: 0.85,
    sky: '#ffe6c8', skyG: '#86786e', si: 0.42,
    leak: '#844e36', glow: 0.55, lamp: 1.5,
    post: { exposure: 0.86, tint: [1.02, 0.99, 0.98], saturation: 1.0, haze: '#dec294', hazeAmount: 0.28 },
  },
  dusk: {
    key: '#ffad82', ki: 3.1, dir: [-0.866, 0.45, 0.5],
    fill: '#6870a8', fi: 1.3,
    sky: '#9c96ce', skyG: '#524b78', si: 1.0,
    leak: '#564c86', glow: 1.2, lamp: 6.2,
    post: {
      exposure: 1.0, tint: [1.01, 0.97, 1.01], saturation: 0.96,
      haze: '#9894b4', hazeStart: 28, hazeEnd: 94, hazeAmount: 0.36,
      vignette: 0.11, vignetteColor: '#181832', shadowTint: '#1c2250',
    },
  },
  night: {
    key: '#c4d8ff', ki: 1.55,
    fill: '#6c8ad0', fi: 0.66,
    sky: '#2f4ea6', skyG: '#19213a', si: 0.74,
    leak: '#1d307c', wrap: 0.4, glow: 1.5, lamp: 4.3,
    post: {
      exposure: 0.94, tint: [0.98, 0.98, 1.03], saturation: 1.03,
      haze: '#0c1b44', hazeStart: 20, hazeEnd: 68, hazeAmount: 0.8,
      vignette: 0.12, vignetteColor: '#090e26', shadowTint: '#141e4c', shadowLift: 0.035,
    },
  },
};

export const MOOD_ORDER = [
  { id: 'day',    label: '晴日' },
  { id: 'golden', label: '落日' },
  { id: 'dusk',   label: '暮色' },
  { id: 'night',  label: '月夜' },
];

export const SEASON_ORDER = [
  { id: 'spring', label: '春樱花海', tint: [1.02, 1.00, 1.01], key: '#ffe6cc', leak: '#8c6848', haze: '#d0c8ce' },
  { id: 'summer', label: '盛夏凤凰', tint: [1.03, 0.99, 0.98], key: '#ffdcb2', leak: '#8a5a32', haze: '#c4d0d2' },
  { id: 'autumn', label: '金秋落羽', tint: [1.05, 0.98, 0.94], key: '#ffd09a', leak: '#945228', haze: '#d8be92' },
  { id: 'winter', label: '暖冬初雪', tint: [0.98, 1.00, 1.04], key: '#f2f0e8', leak: '#5a7298', haze: '#b8c4d4' },
];

export const WEATHER_ORDER = [
  { id: 'clear', label: '微风晴朗' },
  { id: 'gust',  label: '漫天飘落' },
  { id: 'mist',  label: '杏林海雾' },
  { id: 'rain',  label: '海湾细雨' },
  { id: 'storm', label: '倾盆暴雨' },
  { id: 'snow',  label: '厦门初雪' },
  { id: 'hail',  label: '噼啪冰雹' },
];

// ---- 3. Real 6-Island Archipelago (from park.json at 1:12.5, NO undeveloped East Peninsula) ----
function organicPoly(cx, cz, rx, rz, { lobes = 5, amp = 0.1, phase = 0, n = 36 } = {}) {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const w = 1 + amp * Math.sin(a * lobes + phase) + amp * 0.55 * Math.cos(a * (lobes + 2) - phase * 1.2);
    return [cx + Math.cos(a) * rx * w, cz + Math.sin(a) * rz * w];
  });
}

export const ISLANDS = [
  ...REAL_ISLANDS,
  {
    id: 'islet-north-moon', name: '北岸圆月广场', sub: '', decorative: true, cx: -24.0, cz: -102.0,
    poly: organicPoly(-24.0, -102.0, 26.0, 9.0, { lobes: 5, amp: 0.09, phase: 0.6 }),
  },
];

// Café Lakeside Pond right beside 天鹅湖咖啡馆 at (16.6, 81.5) on 主展岛!
export const SWAN_LAKE = {
  cx: 12.6,
  cz: 81.2,
  poly: organicPoly(12.6, 81.2, 2.8, 2.6, { lobes: 4, amp: 0.1, phase: 0.7, n: 32 }),
};

// Natural Swan Lake Bay Cove at (8.2, 56.8) carved into 主展岛's west coastline!
export const SWAN_COVE = { cx: 8.2, cz: 56.8, r: 4.2 };

// Compact Jiangnan Water-Town Pond tucked slightly to the RIGHT (east) of the main central axis!
export const JIANGNAN_POND = {
  cx: 24.8,
  cz: 34.0,
  poly: organicPoly(24.8, 34.0, 4.6, 3.5, { lobes: 5, amp: 0.1, phase: 1.2, n: 32 }),
};

// Hangzhou Three-Pools Pond (杭州园 · 三潭印月池) just north of 江南园区!
export const HANGZHOU_POND = {
  cx: 22.8,
  cz: 25.5,
  poly: organicPoly(22.8, 25.5, 3.4, 2.8, { lobes: 4, amp: 0.09, phase: 0.5, n: 28 }),
};

export function pointInPoly(x, z, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

export function inSwanLake(x, z) { return pointInPoly(x, z, SWAN_LAKE.poly); }
export function inJiangnanPond(x, z) { return pointInPoly(x, z, JIANGNAN_POND.poly); }
export function inHangzhouPond(x, z) { return pointInPoly(x, z, HANGZHOU_POND.poly); }

export function onWalkableIsland(x, z) {
  for (const isl of ISLANDS) {
    if (!isl.decorative && pointInPoly(x, z, isl.poly)) return isl;
  }
  return null;
}

// ---- 4. Walkable Cross-Island, Entrance, Swan-Lake & Jiangnan Bridges + 2 Piers ----
const [kmX, kmZ] = axisAt(0.545);  // 空明桥: (5.9, -4.7)
const [qyX, qyZ] = axisAt(0.675);  // 清远桥: (0.6, -26.4)
const [hjX, hjZ] = axisAt(0.815);  // 皓洁桥: (-5.1, -49.7)

export const BRIDGES = [
  { id: 'kongming',    name: '空明桥',     sub: '中轴主桥 · 主展岛 ↔ 温泉岛', x: kmX,   z: kmZ,   span: 16.8, width: 2.5, yaw: AXIS_ROT,     style: 'granite' },
  { id: 'qingyuan',    name: '清远桥',     sub: '中轴主桥 · 温泉岛 ↔ 闽台岛', x: qyX,   z: qyZ,   span: 13.0, width: 2.5, yaw: AXIS_ROT,     style: 'granite' },
  { id: 'haojie',      name: '皓洁桥',     sub: '中轴主桥 · 闽台岛 ↔ 教育岛', x: hjX,   z: hjZ,   span: 13.0, width: 2.5, yaw: AXIS_ROT,     style: 'granite' },
  { id: 'huahai',      name: '花海拱桥',   sub: '闽台岛 ↔ 海洋岛',            x: 14.1,  z: -53.5, span: 20.4, width: 2.3, yaw: 2.53,         style: 'wood' },
  { id: 'wetland',     name: '湿地木栈桥', sub: '教育岛 ↔ D岛湿地',           x: -70.3, z: -60.5, span: 14.2, width: 2.2, yaw: -1.93,        style: 'wood' },
  // 蕴珍桥: east-west (yaw = PI/2), east bank joins 主展岛 at (9.4, 69.4) extending west across the bay!
  { id: 'yunzhen',     name: '蕴珍桥',     sub: '西岸东西向多拱长石桥',       x: 1.8,   z: 69.4,  span: 16.4, width: 2.4, yaw: Math.PI / 2,  style: 'granite' },
  // Bridge spanning the natural Swan Lake cove mouth between (8.4, 64.4) and (4.7, 62.3)!
  { id: 'swan-bridge', name: '天鹅湖景桥', sub: '天鹅湖口跨水景桥',           x: 6.55,  z: 63.35, span: 6.2,  width: 2.0, yaw: 1.054,        style: 'wood' },
  // Delicate Jiangnan Water-Town footbridge arching over 江南荷塘!
  { id: 'jn-bridge',   name: '江南小桥',   sub: '小桥流水人家',               x: 24.8,  z: 34.0,  span: 9.8,  width: 1.8, yaw: Math.PI / 2,  style: 'wood' },
  // 敏悟桥 · 九曲拱桥 crossing 杭州园三潭印月池!
  { id: 'minwu',       name: '敏悟桥',     sub: '九曲拱桥 · 三潭印月',       x: 22.8,  z: 25.5,  span: 9.0,  width: 2.0, yaw: Math.PI / 2,  style: 'granite' },
];

// Moon Viewing Jetty extends STRAIGHT along AXIS_ROT from Education Island shore toward 海上月光环!
const [mjX, mjZ] = axisAt(0.902);  // (-8.6, -64.2) firmly on Education Island shore
export const MOON_JETTY = {
  x: mjX,
  z: mjZ,
  length: 10.6,
  yaw: AXIS_ROT,
  width: 2.5,
  deckH: 0.28,
  endX: +(mjX + AXIS_UX * 10.6).toFixed(2),
  endZ: +(mjZ + AXIS_UZ * 10.6).toFixed(2),
};

export const EAST_PIER = {
  xStart: 48.2,
  xEnd:   55.8,
  z:      41.0,
  width:  2.3,
  deckH:  0.28,
};

export function onBridgeCorridor(x, z) {
  for (const b of BRIDGES) {
    const dx = x - b.x, dz = z - b.z;
    const c = Math.cos(-b.yaw), s = Math.sin(-b.yaw);
    const lx = dx * c - dz * s, lz = dx * s + dz * c;
    if (Math.abs(lx) <= b.width * 0.62 && Math.abs(lz) <= b.span * 0.56) return b;
  }
  // Rotated Moon Jetty corridor along AXIS_ROT (local -z from 0 to -length)
  {
    const dx = x - MOON_JETTY.x, dz = z - MOON_JETTY.z;
    const c = Math.cos(-MOON_JETTY.yaw), s = Math.sin(-MOON_JETTY.yaw);
    const lx = dx * c - dz * s, lz = dx * s + dz * c;
    if (Math.abs(lx) <= MOON_JETTY.width * 0.62 && lz <= 0.6 && lz >= -MOON_JETTY.length - 0.3) return MOON_JETTY;
  }
  if (Math.abs(z - EAST_PIER.z) <= EAST_PIER.width * 0.62 && x >= EAST_PIER.xStart - 0.6 && x <= EAST_PIER.xEnd + 0.3) {
    return EAST_PIER;
  }
  return null;
}

// ---- 5. All 29 Iconic Landmarks ----
const [sgX, sgZ] = axisAt(0.0);    // 南门迎宾牌楼: (28.0, 86.0)
const [fpX, fpZ] = axisAt(0.185);  // 音乐喷泉广场: (20.5, 55.2) right ON the straight axis north of Swan Lake!
const [mrX, mrZ] = axisAt(1.0);    // 海上月光环:   (-12.6, -80.5)

export const LANDMARKS = [
  // ---- 主展岛 (15处 — 移除集美园，新增天鹅咖啡馆(34.4,88.0)，天鹅湖移至(25.2,66.6)，主展览馆移至(52.6,69.9)，蕴珍桥移至(31.0,87.4)!) ----
  {
    id: 'south-gate', name: '南门迎宾花门', island: '主展岛', stamp: '花门',
    x: sgX, z: sgZ, visitX: 26.8, visitZ: 81.2, postX: 24.4, postZ: 84.8, radius: 5.5,
    desc: '三角梅与百花簇拥而成的双层剪纸迎宾花门，穿过花拱便踏上园博直线中轴。',
  },
  {
    id: 'yunzhen', name: '蕴珍桥', island: '主展岛', stamp: '蕴珍',
    x: 9.4, z: 69.4, visitX: 6.0, visitZ: 69.4, postX: 11.4, postZ: 68.0, radius: 6.4,
    desc: '经典花岗岩东西向多拱长石桥于西岸 (9.4, 69.4) 接入主展岛，凌波跨越杏林湾。',
  },
  {
    id: 'swan-cafe', name: '天鹅湖咖啡馆', island: '主展岛', stamp: '咖啡',
    x: 16.6, z: 81.5, visitX: 20.4, visitZ: 81.0, postX: 19.6, postZ: 84.2, radius: 5.8,
    desc: '坐落湖畔的温馨纸艺咖啡屋，红白条纹遮阳篷外几只黑白天鹅悠游湖面。',
  },
  {
    id: 'swan-lake', name: '天鹅湖', island: '主展岛', stamp: '天鹅',
    x: 8.2, z: 56.8, visitX: 12.2, visitZ: 57.5, postX: 12.8, postZ: 59.8, radius: 6.6,
    desc: '主展岛西岸天然湖湾，成群黑白天鹅在碧波中轻游，南口架有跨水景桥。',
  },
  {
    id: 'main-hall', name: '主展览馆', island: '主展岛', stamp: '主展',
    x: 31.8, z: 53.6, visitX: 28.0, visitZ: 55.6, postX: 28.2, postZ: 52.6, radius: 6.4,
    desc: '嘉庚风格红砖拱廊与双曲燕尾橘瓦主展览馆雄踞主展岛东侧主景区。',
  },
  {
    id: 'xiamen-piano', name: '厦门园 · 钢琴花瀑广场', island: '主展岛', stamp: '钢琴',
    x: 35.5, z: 66.5, visitX: 32.0, visitZ: 66.5, postX: 32.4, postZ: 69.2, radius: 6.0,
    desc: '白色立体折纸三角钢琴配漫溢三角梅花瀑，奏响鹭岛浪漫琴韵。',
  },
  {
    id: 'fountain', name: '音乐喷泉广场', island: '主展岛', stamp: '喷泉',
    x: fpX, z: fpZ, visitX: 22.8, visitZ: 59.5, postX: 24.4, postZ: 55.6, radius: 5.6,
    desc: '坐落于园博直线中轴正中的花岗岩音乐喷泉广场，层叠纸艺水柱随风轻舞。',
  },
  {
    id: 'succulent-dome', name: '沙生植物馆 · 白色穹顶温室', island: '主展岛', stamp: '温室',
    x: 4.8, z: 42.5, visitX: 6.2, visitZ: 47.0, postX: 8.8, postZ: 45.8, radius: 6.2,
    desc: '纯白切片折纸穹顶温室与高大纸艺仙人掌群，全园最具现代感的植物地标。',
  },
  {
    id: 'wuhan-tower', name: '武汉园 · 晴川黄鹤楼阁', island: '主展岛', stamp: '晴川',
    x: 29.5, z: 44.5, visitX: 25.5, visitZ: 44.5, postX: 26.2, postZ: 47.0, radius: 5.6,
    desc: '三层八角鎏金黄瓦楚风高阁，与江南水乡隔林相望、金辉耀目。',
  },
  {
    id: 'jiangnan', name: '江南园区 · 小桥流水人家', island: '主展岛', stamp: '江南',
    x: 28.5, z: 34.0, visitX: 19.2, visitZ: 34.0, postX: 19.6, postZ: 38.2, radius: 6.2,
    desc: '粉墙黛瓦马头墙民居错落临水，垂柳拂岸、小桥跨池、乌篷船静泊荷塘。',
  },
  {
    id: 'hangzhou-pools', name: '杭州园 · 三潭印月', island: '主展岛', stamp: '西湖',
    x: 22.8, z: 25.5, visitX: 18.6, visitZ: 25.8, postX: 19.2, postZ: 28.4, radius: 5.8,
    desc: '碧池中三座葫芦形纸艺小石塔鼎足而立，暮夜塔孔透出柔和月光。',
  },
  {
    id: 'beijing-temple', name: '北京园 · 三重蓝瓦圆殿', island: '主展岛', stamp: '京华',
    x: 16.8, z: 19.5, visitX: 13.4, visitZ: 20.5, postX: 14.0, postZ: 23.0, radius: 6.0,
    desc: '全园独一无二的宝蓝琉璃瓦三重攒尖圆殿，尽显京城皇家建筑气度。',
  },
  {
    id: 'lingnan', name: '岭南园 · 东码头', island: '主展岛', stamp: '岭南',
    x: 41.2, z: 41.0, visitX: 52.5, visitZ: 41.0, postX: 45.6, postZ: 43.4, radius: 6.4,
    desc: '广府青瓦镬耳山墙庭院坐落主展岛东岸，直通伸入杏林湾的东码头木栈桥。',
  },
  {
    id: 'bashu-bamboo', name: '巴蜀园 · 竹林飞檐茶亭', island: '主展岛', stamp: '巴蜀',
    x: 6.8, z: 28.5, visitX: 10.6, visitZ: 28.5, postX: 10.2, postZ: 31.2, radius: 5.8,
    desc: '川西翘角茶亭隐于修长翠竹林中，清风过处纸竹沙沙作响。',
  },
  {
    id: 'fossil-wood', name: '木化石园（硅化木石林）', island: '主展岛', stamp: '化石',
    x: -4.5, z: 25.0, visitX: -0.5, visitZ: 25.0, postX: -0.8, postZ: 27.6, radius: 5.8,
    desc: '亿年硅化木化作簇拥挺立的多面体剪纸石林，纹理沧桑而独特。',
  },
  {
    id: 'drum-tower', name: '民族风情园 · 情人谷鼓楼', island: '主展岛', stamp: '鼓楼',
    x: 36.8, z: 20.5, visitX: 33.5, visitZ: 22.5, postX: 33.8, postZ: 24.8, radius: 6.0,
    desc: '坐落于主展岛东北缓坡的三重飞檐六角木构鼓楼，掩映于椰林与三角梅之间。',
  },
  {
    id: 'north-garden', name: '北方园区 · 沈阳园', island: '主展岛', stamp: '北园',
    x: 21.8, z: 10.8, visitX: 18.2, visitZ: 14.5, postX: 20.5, postZ: 14.8, radius: 5.8,
    desc: '红墙黄瓦的皇家园林重檐殿阁，立于主展岛中轴右侧北坡之上。',
  },
  {
    id: 'xian-gate', name: '西安园 · 大唐古城阙楼', island: '主展岛', stamp: '长安',
    x: 28.2, z: 7.5, visitX: 28.2, visitZ: 11.6, postX: 31.8, postZ: 9.8, radius: 5.8,
    desc: '青砖厚壁配双阙唐风城楼，穿过拱形城门仿佛步入盛唐长安。',
  },
  {
    id: 'windmill', name: '国际园 · 荷兰风车', island: '主展岛', stamp: '风车',
    x: 1.5, z: 12.0, visitX: 5.6, visitZ: 13.8, postX: 5.2, postZ: 15.8, radius: 5.8,
    desc: '八角红砖风车随海风缓缓转动，坐镇主展岛中轴左侧西北花海。',
  },
  {
    id: 'french-arch', name: '法国园 · 凯旋门花坛', island: '主展岛', stamp: '法兰',
    x: -2.5, z: 17.8, visitX: 0.5, visitZ: 19.8, postX: -0.2, postZ: 21.4, radius: 5.8,
    desc: '奶油白浮雕凯旋拱门搭配对称法式修剪花坛，与风车共绘国际园风情。',
  },
  {
    id: 'british-booth', name: '英国园 · 红电话亭玫瑰廊', island: '主展岛', stamp: '英伦',
    x: 4.0, z: 19.2, visitX: 6.6, visitZ: 20.5, postX: 6.8, postZ: 17.8, radius: 5.6,
    desc: '鲜红英伦经典电话亭与盛放粉白玫瑰的白色拱廊，文艺气息十足。',
  },
  // ---- 主展岛 · 十大名园续 (南京园/苏州园/济南园/上海园/青岛园/哈尔滨园/重庆园/广州园 + 游船码头 + 敏悟桥!) ----
  {
    id: 'nanjing-garden', name: '南京园 · 江南贡院牌坊', island: '主展岛', stamp: '金陵',
    x: 10.5, z: 31.0, visitX: 8.0, visitZ: 31.0, postX: 8.4, postZ: 33.8, radius: 5.8,
    desc: '青灰明城墙配朱漆贡院牌坊，沿中轴西侧再现金陵秦淮书香。',
  },
  {
    id: 'suzhou-garden', name: '苏州园 · 漏窗月亮门', island: '主展岛', stamp: '苏园',
    x: 26.0, z: 21.0, visitX: 29.6, visitZ: 21.0, postX: 27.6, postZ: 24.2, radius: 5.8,
    desc: '粉墙中央一扇可穿行的圆形月亮门，旁立嶙峋太湖石，尽显江南园林漏景之美。',
  },
  {
    id: 'jinan-spring', name: '济南园 · 大明湖趵突泉亭', island: '主展岛', stamp: '泉城',
    x: 11.8, z: 9.5, visitX: 8.4, visitZ: 10.5, postX: 9.0, postZ: 13.2, radius: 5.8,
    desc: '泉畔灰瓦石亭旁三股纸艺清泉喷涌而出，重现大明湖趵突胜景。',
  },
  {
    id: 'shanghai-shikumen', name: '上海园 · 石库门里弄', island: '主展岛', stamp: '沪弄',
    x: 42.8, z: 48.0, visitX: 39.6, visitZ: 48.0, postX: 40.2, postZ: 50.6, radius: 5.8,
    desc: '红砖青瓦配雕花石库门门头，再现老上海里弄弄堂风情。',
  },
  {
    id: 'qingdao-villa', name: '青岛园 · 红顶八大关小屋', island: '主展岛', stamp: '青礁',
    x: 40.5, z: 33.5, visitX: 36.8, visitZ: 33.5, postX: 37.4, postZ: 36.2, radius: 5.8,
    desc: '德式黄墙配红瓦尖顶的八大关欧风小屋，掩映于海风绿荫之中。',
  },
  {
    id: 'harbin-onion', name: '哈尔滨园 · 俄式洋葱顶亭', island: '主展岛', stamp: '冰城',
    x: 8.5, z: 6.5, visitX: 6.4, visitZ: 8.8, postX: 6.0, postZ: 4.0, radius: 5.6,
    desc: '彩色螺饰洋葱头穹顶小亭，为四季如春的园博苑添一抹北国异域风。',
  },
  {
    id: 'chongqing-stilt', name: '重庆园 · 吊脚楼山城石梯', island: '主展岛', stamp: '山城',
    x: 2.0, z: 21.5, visitX: -0.2, visitZ: 21.5, postX: -0.8, postZ: 24.2, radius: 5.8,
    desc: '依坡凌空的木质吊脚楼立于木桩之上，错落层叠尽显山城风貌。',
  },
  {
    id: 'guangzhou-rams', name: '广州园 · 五羊雕塑', island: '主展岛', stamp: '羊城',
    x: 36.5, z: 37.5, visitX: 33.0, visitZ: 37.5, postX: 33.6, postZ: 40.2, radius: 5.8,
    desc: '花岗岩基座上的五羊剪纸石雕，口衔稻穗寓意五谷丰登。',
  },
  {
    id: 'cruise-pier', name: '园博苑 · 杏林湾游船码头', island: '主展岛', stamp: '画舫',
    x: 43.5, z: 54.0, visitX: 41.0, visitZ: 56.0, postX: 40.2, postZ: 51.8, radius: 6.0,
    desc: '临湾木廊悬水码头停泊古风雕花大画舫，可登船饱览杏林湾六岛风光。',
  },
  {
    id: 'minwu-bridge', name: '敏悟桥（九曲拱桥）', island: '主展岛', stamp: '敏悟',
    x: 22.8, z: 25.5, visitX: 20.2, visitZ: 25.5, postX: 20.6, postZ: 28.6, radius: 5.8,
    desc: '典雅多拱石桥横跨三潭印月碧池，曲折有致如一条玉带漂浮水面。',
  },
  // ---- 空明桥 & 温泉岛 (3处) ----
  {
    id: 'cypress-shore', name: '空明桥 · 网红落羽杉林', island: '温泉岛', stamp: '红杉',
    x: 12.2, z: -3.5, visitX: 8.2, visitZ: -1.5, postX: 9.8, postZ: -0.5, radius: 6.2,
    desc: '空明桥两侧滨水锈红落羽杉林带，秋冬时节红棕层叠倒映杏林湾。',
  },
  {
    id: 'hotspring', name: '温泉岛 · 天沐唐风汤屋', island: '温泉岛', stamp: '汤屋',
    x: -14.5, z: -12.5, visitX: -9.0, visitZ: -12.0, postX: -10.4, postZ: -15.4, radius: 6.4,
    desc: '沿中轴跨过空明桥即抵温泉岛，西侧唐风汤屋旁露天热泉纸烟袅袅。',
  },
  {
    id: 'zen-garden', name: '温泉岛 · 枯山水石庭', island: '温泉岛', stamp: '禅庭',
    x: -23.5, z: -1.5, visitX: -19.2, visitZ: -1.5, postX: -19.6, postZ: 1.5, radius: 6.0,
    desc: '白砂同心涟漪纹间错落苔石、石灯笼与朱红鸟居门，禅意清幽。',
  },
  // ---- 闽台岛 (4处) ----
  {
    id: 'xinglin', name: '闽台岛 · 杏林阁', island: '闽台岛', stamp: '杏林',
    x: 5.5, z: -39.5, visitX: 1.2, visitZ: -38.5, postX: 1.8, postZ: -35.8, radius: 7.4,
    desc: '园博苑的制高点与灵魂地标：层叠飞檐橘黄琉璃瓦高阁，俯瞰中轴与六岛碧波。',
  },
  {
    id: 'minnan', name: '闽南红砖古厝群', island: '闽台岛', stamp: '古厝',
    x: 18.0, z: -34.5, visitX: 14.5, visitZ: -32.2, postX: 15.2, postZ: -30.5, radius: 6.0,
    desc: '出砖入石与高翘燕尾脊的红砖古厝聚落，院前盛放火红凤凰木。',
  },
  {
    id: 'fujian-tulou', name: '闽台岛 · 福建圆形土楼', island: '闽台岛', stamp: '土楼',
    x: 13.5, z: -43.5, visitX: 10.0, visitZ: -41.5, postX: 10.6, postZ: -44.8, radius: 6.0,
    desc: '环形夯土黄墙配黛瓦圆顶的经典福建土楼微缩围屋，独具闽西风韵。',
  },
  {
    id: 'taiwan-garden', name: '台湾园 · 日月潭宝岛亭', island: '闽台岛', stamp: '宝岛',
    x: -8.5, z: -36.5, visitX: -5.2, visitZ: -36.5, postX: -5.8, postZ: -33.8, radius: 5.8,
    desc: '坐落闽台岛西侧的朱红八角观湖亭与图腾彩门，与闽南古厝隔阁相望。',
  },
  // ---- 海洋岛 (3处) ----
  {
    id: 'ocean-flowers', name: '海洋岛 · 四季花海', island: '海洋岛', stamp: '花海',
    x: 22.5, z: -81.5, visitX: 21.0, visitZ: -74.5, postX: 18.2, postZ: -73.0, radius: 6.8,
    desc: '五层剪纸花丘铺满珊瑚红、金盏黄与薰衣草紫，山巅立着白色观海亭。',
  },
  {
    id: 'ocean-lighthouse', name: '海洋岛 · 红白海滨灯塔', island: '海洋岛', stamp: '灯塔',
    x: 17.5, z: -88.5, visitX: 17.5, visitZ: -84.0, postX: 14.8, postZ: -86.2, radius: 6.2,
    desc: '矗立海洋岛北岸高点的红白条纹灯塔，夜晚塔顶暖光守望杏林湾。',
  },
  {
    id: 'sunset-swing', name: '海洋岛 · 落日秋千相框', island: '海洋岛', stamp: '落日',
    x: 39.5, z: -72.0, visitX: 37.6, visitZ: -70.0, postX: 36.6, postZ: -67.6, radius: 5.8,
    desc: '临海木质秋千轻轻摇晃，旁立巨型木框取景窗，面朝杏林湾定格夕阳。',
  },
  {
    id: 'ocean-beach', name: '海洋岛 · 滨海金色沙滩', island: '海洋岛', stamp: '沙滩',
    x: 36.5, z: -69.5, visitX: 32.8, visitZ: -70.5, postX: 31.2, postZ: -67.8, radius: 6.0,
    desc: '海洋岛东南岸金色亲水沙滩，椰林摇曳、彩条遮阳伞与白帆点点。',
  },
  // ---- 中华教育岛 & 港澳展区 & 月光环 (6处) ----
  {
    id: 'macau-ruins', name: '澳门园 · 微缩大三巴牌坊', island: '中华教育岛', stamp: '澳门',
    x: -13.5, z: -58.5, visitX: -13.5, visitZ: -54.5, postX: -10.8, postZ: -57.0, radius: 5.8,
    desc: '镂空三拱巴洛克金砂岩牌坊剪纸立面，精致再现澳门大三巴经典轮廓。',
  },
  {
    id: 'edu-square', name: '教育岛 · 圣贤广场与名校牌坊', island: '中华教育岛', stamp: '圣贤',
    x: -18.5, z: -51.0, visitX: -18.5, visitZ: -55.2, postX: -16.2, postZ: -49.5, radius: 6.0,
    desc: '中华教育岛中轴牌坊与先贤纸艺雕像群，古柏苍翠、书香盎然。',
  },
  {
    id: 'scholar-parade', name: '教育岛 · 状元游街雕塑', island: '中华教育岛', stamp: '状元',
    x: -14.5, z: -46.5, visitX: -14.5, visitZ: -49.8, postX: -11.8, postZ: -48.4, radius: 5.8,
    desc: '高头骏马上的红袍状元纸艺雕塑，手持金牌游街报喜，喜气洋洋。',
  },
  {
    id: 'hk-bauhinia', name: '香港园 · 紫荆花雕塑广场', island: '中华教育岛', stamp: '香港',
    x: -25.8, z: -51.5, visitX: -25.8, visitZ: -55.5, postX: -23.4, postZ: -53.2, radius: 5.8,
    desc: '鎏金五瓣紫荆花折纸雕塑与现代白色回廊，展现东方之珠风采。',
  },
  {
    id: 'academy', name: '中华教育岛 · 杏林书院', island: '中华教育岛', stamp: '书院',
    x: -35.5, z: -62.0, visitX: -32.5, visitZ: -57.8, postX: -32.0, postZ: -55.4, radius: 6.4,
    desc: '黛瓦朱柱的传统国学书院回廊，窗棂在暮夜透出温润灯火。',
  },
  {
    id: 'kids-park', name: '教育岛 · 儿童乐园', island: '中华教育岛', stamp: '童乐',
    x: -53.5, z: -60.0, visitX: -49.5, visitZ: -61.5, postX: -49.8, postZ: -57.5, radius: 6.0,
    desc: '彩条大遮阳篷、童趣滑梯与亲子沙坑，是教育岛西侧最欢快的角落。',
  },
  {
    id: 'moonring', name: '海上月光环 · 观月栈桥', island: '中华教育岛', stamp: '月环',
    x: mrX, z: mrZ, visitX: MOON_JETTY.endX, visitZ: MOON_JETTY.endZ, postX: -11.5, postZ: -64.2, radius: 9.0,
    desc: '园博中轴线的海上终点：沿观月木栈桥直抵月光环，北岸圆月广场隔海相望。',
  },
  // ---- D岛 · 生态湿地岛 (1处) ----
  {
    id: 'wetland', name: 'D岛 · 生态湿地观鸟亭', island: 'D岛 · 生态湿地', stamp: '湿地',
    x: -90.5, z: -63.0, visitX: -85.0, visitZ: -62.5, postX: -85.6, postZ: -59.5, radius: 6.8,
    desc: '跨越湿地木栈桥即入芦苇与落羽杉环绕的生态秘境，群鹭翩飞观鸟亭畔。',
  },
  {
    id: 'mangrove-walk', name: 'D岛 · 红树林科普栈道', island: 'D岛 · 生态湿地', stamp: '红树',
    x: -90.0, z: -68.0, visitX: -88.4, visitZ: -66.0, postX: -87.0, postZ: -63.8, radius: 5.8,
    desc: '滩涂红树林间的悬空木栈道蜿蜒向海，招潮蟹弹涂鱼在树影下穿梭。',
  },
];

// Hero starts right ON the straight ceremonial axis between 南门牌楼 & 音乐喷泉广场!
export const HERO_START = axisAt(0.06); // [25.56, 76.01]

// ---- 精选游园路线（手账顶部标签 + 3D 纸箭头指引共用；stops 为 LANDMARKS 的 id）----
export const ROUTES = [
  { id: 'axis', label: '中轴朝圣线', stops: ['south-gate', 'fountain', 'xinglin', 'academy', 'moonring'] },
  { id: 'jiangnan', label: '江南古韵线', stops: ['main-hall', 'jiangnan', 'hangzhou-pools', 'suzhou-garden', 'nanjing-garden'] },
  { id: 'coast', label: '海湾花海线', stops: ['ocean-flowers', 'ocean-lighthouse', 'ocean-beach', 'sunset-swing', 'mangrove-walk'] },
];

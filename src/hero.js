// 纸艺园博苑 — 黄未宝 (Huang Weibao) 3D Multi-Card Paper Doll with 4 Switchable Outfits!
// Outfits are lazily built on first switch (0ms extra boot cost) using identical non-clipping T-card layer geometry:
//   0) 蓝毛衣游园装 (yuanboyuan signature powder-blue knit sweater)
//   1) 勃艮第鸭舌帽 (weibao-family signature burgundy cap + yellow hoodie + blue overalls)
//   2) 杏林湾小船长 (cream sailor cap + striped breton shirt + red neckerchief)
//   3) 花海小探险家 (straw sun hat with bougainvillea blossom + sage explorer vest)
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

const D = P2.draw2;

export const HERO_OUTFITS = [
  { id: 'sweater',  label: '蓝毛衣游园' },
  { id: 'burgundy', label: '勃艮第鸭舌帽' },
  { id: 'sailor',   label: '海湾小船长' },
  { id: 'explorer', label: '花海探险家' },
];

export function buildWeibaoHero(H) {
  const g = new H.THREE.Group();
  const body = new H.THREE.Group();
  g.add(body);

  const PROFILE = -Math.PI / 2;
  const T = 0.05;
  const GAP = 0.035;
  const SIDE = 0.016;
  const Z = { cap: 0.16, face: 0.08, sweater: 0, legs: -0.17 };

  const card = ([pts, paint], seed, { x = 0, y = 0, z = 0, ry = 0, parent = body, back = 'mirror', name = '', cut = null } = {}) => {
    const m = makeCard(pts, {
      paint, paper: H.paper, thickness: T, edgeWidth: 0.04, pxPerUnit: 46, seed, back, folds: [], geomPts: cut,
    });
    m.position.set(x, y, z);
    m.rotation.y = ry;
    m.name = name;
    parent.add(m);
    return m;
  };

  const ext = ([pts]) => pts.reduce(
    (e, [x, y]) => ({ x0: Math.min(e.x0, x), x1: Math.max(e.x1, x), y0: Math.min(e.y0, y), y1: Math.max(e.y1, y) }),
    { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity },
  );
  const behind = (piece, z0) => z0 - T / 2 - GAP - ext(piece).x1;
  const clipBand = (pts, lo, hi, k = 1) => [[lo, 1], [hi, -1]].reduce((poly, [v, s]) => {
    const out = [];
    const ok = (p) => s * (p[k] - v) >= 0;
    poly.forEach((a, i) => {
      const b = poly[(i + 1) % poly.length];
      if (ok(a)) out.push(a);
      if (ok(a) !== ok(b)) {
        const t = (v - a[k]) / (b[k] - a[k]);
        out.push(k ? [a[0] + (b[0] - a[0]) * t, v] : [v, a[1] + (b[1] - a[1]) * t]);
      }
    });
    return out;
  }, pts);
  const plain = (col) => (P) => {
    P.gradient(P2.shade(col, 0.08), P2.shade(col, -0.1), 0.5);
    P.felt(0.7);
    P.innerShade(P2.shade(col, -0.45), { alpha: 0.25, blurPx: 8 });
  };

  // Shared facial features (always identical 黄未宝!)
  const skin = '#f6d8bd', blush = '#ea9488', hair = '#5c3c2a', hairLight = '#764e38';
  const sweaterY = 0.78, sweaterTop = 2.0;
  const faceY = 1.84;

  const face = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(skin);
    D.ell(gg, 0, 0.42, 0.43, 0.41);
    D.ell(gg, -0.41, 0.4, 0.08, 0.1);
    D.ell(gg, 0.41, 0.4, 0.08, 0.1);
    gg.fillStyle = ink(hair, 'print');
    D.ell(gg, 0, 0.72, 0.4, 0.18);
    D.ell(gg, -0.22, 0.65, 0.16, 0.1);
    D.ell(gg, 0.2, 0.66, 0.17, 0.1);
    gg.fillStyle = ink(blush, 'print');
    D.ell(gg, -0.22, 0.31, 0.09, 0.06);
    D.ell(gg, 0.22, 0.31, 0.09, 0.06);
    gg.fillStyle = ink('#2b1b16', 'print');
    D.ell(gg, -0.15, 0.43, 0.055, 0.065);
    D.ell(gg, 0.15, 0.43, 0.055, 0.065);
    gg.fillStyle = ink('#fffcf4', 'print');
    D.ell(gg, -0.17, 0.455, 0.022, 0.022);
    D.ell(gg, 0.13, 0.455, 0.022, 0.022);
    gg.fillStyle = ink('#c85a50', 'print');
    D.ell(gg, 0, 0.24, 0.09, 0.055);
  }, { w: 1.0, h: 0.92, name: 'face' });
  card(face, 404, { y: faceY, z: Z.face, back: plain(hair), name: 'face' });

  const headSide = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(hair); D.ell(gg, -0.06, 0.45, 0.34, 0.38);
    gg.fillStyle = ink(skin); D.ell(gg, 0.12, 0.34, 0.22, 0.28);
    gg.fillStyle = ink(hairLight, 'print'); D.ell(gg, -0.14, 0.56, 0.18, 0.14);
  }, { w: 0.84, h: 0.9, name: 'head side' });
  const headY = 1.82;
  const headTopClip = faceY + ext(face).y1 - 0.06;
  card(headSide, 405, {
    y: headY, z: behind(headSide, Z.face), ry: PROFILE, name: 'head side',
    cut: clipBand(headSide[0], sweaterTop - headY + 0.03, headTopClip - headY, 1),
  });

  // Shared foldable paper glider wings behind backpack!
  const TORSO_D = 0.30;
  const sweaterBack = Z.sweater - T / 2 - GAP - TORSO_D;
  const packSideW = 0.14;
  const packBackZ = sweaterBack - GAP - packSideW * 2 - GAP - T / 2;
  const wingZ = packBackZ - T / 2 - GAP - T / 2;
  const wingPts = (s) => {
    const pts = [[0, 0.14], [s * 0.92, 0.56], [s * 1.12, 0.34], [s * 0.78, -0.02], [s * 0.22, -0.08], [0, -0.04]];
    return s > 0 ? pts : pts.slice().reverse();
  };
  const wingPaint = (P) => {
    P.gradient('#fbf6ea', '#d6e6f2', 0.45); P.felt(0.65);
    P.layer((gg) => {
      gg.fillStyle = '#86b2d4'; gg.fillRect(P.box.x0, P.box.y0 + P.box.h * 0.56, P.box.w, P.box.h * 0.14);
      gg.fillStyle = '#e6b84c'; gg.fillRect(P.box.x0, P.box.y0 + P.box.h * 0.36, P.box.w, P.box.h * 0.08);
    }, '#86b2d4', { lip: 0.65, depth: 0.6 });
    P.innerShade('#4a6680', { alpha: 0.22, blurPx: 5 });
  };
  const wings = [-1, 1].map((s, i) => {
    const piv = new H.THREE.Group();
    piv.position.set(s * 0.08, 1.32, wingZ - (i === 0 ? 0 : T + GAP));
    body.add(piv);
    const m = makeCard(wingPts(s), {
      paint: wingPaint, paper: H.paper, thickness: 0.04, edgeWidth: 0.035,
      pxPerUnit: 46, seed: 460 + i, back: 'mirror', folds: [],
    });
    m.name = `wing ${i}`;
    piv.add(m);
    piv.visible = false;
    return { piv, s };
  });

  // ---- Build one complete costume layer group (torso + limbs + hat + backpack) ----
  const outfitCache = new Map();
  let activeRig = null;
  let activeIdx = 0;

  function buildOutfitRig(id, seedBase) {
    const root = new H.THREE.Group();
    body.add(root);

    // Costume palette & motifs per outfit
    const cfg = {
      sweater: {
        top: '#86b2d4', topSide: '#749ec2', sleeve: '#d8e6f2', sleeveStripe: '#5d84a8',
        pants: '#2d4060', sock: '#dce5f0', shoe: '#4674a6', sole: '#f3ecdd',
        pack: '#d96b48', packTrim: '#f1e4c8',
      },
      burgundy: {
        // weibao-family official定妆: 勃艮第鸭舌帽 + 鹅黄连帽卫衣 + 蓝背带短裤 + 白袜 + 棕鞋
        top: '#f4be3c', topSide: '#dfa62c', sleeve: '#f4be3c', sleeveStripe: '#d4961e',
        pants: '#2f3d64', sock: '#f8f4e8', shoe: '#8a5a33', sole: '#5f3a1f',
        pack: '#7a1b24', packTrim: '#f7c23c',
      },
      sailor: {
        top: '#f6f0e2', topSide: '#e4dccb', sleeve: '#f6f0e2', sleeveStripe: '#2e4d72',
        pants: '#c8b086', sock: '#fbf6ea', shoe: '#3b628c', sole: '#f6f0e2',
        pack: '#355c82', packTrim: '#d94838',
      },
      explorer: {
        top: '#648a68', topSide: '#527656', sleeve: '#f4ecdc', sleeveStripe: '#d4c4a4',
        pants: '#a87242', sock: '#f4ecdc', shoe: '#6e4628', sole: '#e8dcc2',
        pack: '#b86e3c', packTrim: '#e6b84c',
      },
    }[id];

    // 1. Torso front & side
    const torsoFront = P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(cfg.top);
      D.rect(gg, -0.4, 0, 0.8, 1.18, 0.22);
      if (id === 'sweater') {
        gg.fillStyle = ink('#edf2f7'); D.poly(gg, [[-0.25, 1.18], [0.25, 1.18], [0.14, 0.98], [-0.14, 0.98]]);
        gg.fillStyle = ink('#5d84a8', 'print'); for (const sx of [-0.14, -0.04, 0.06, 0.14]) D.rect(gg, sx, 1.02, 0.035, 0.16);
        gg.fillStyle = ink('#eef5fb', 'print'); D.ell(gg, 0, 0.56, 0.19, 0.15); D.ell(gg, -0.13, 0.69, 0.06, 0.07); D.ell(gg, 0.13, 0.69, 0.06, 0.07);
        gg.fillStyle = ink('#445d78', 'print'); D.ell(gg, -0.06, 0.58, 0.028, 0.028); D.ell(gg, 0.06, 0.58, 0.028, 0.028);
      } else if (id === 'burgundy') {
        // Blue overalls bib & straps over yellow hoodie!
        gg.fillStyle = ink('#2f3d64', 'print');
        D.rect(gg, -0.36, 0, 0.72, 0.44, 0.06);
        D.rect(gg, -0.26, 0.4, 0.12, 0.76, 0.03);
        D.rect(gg, 0.14, 0.4, 0.12, 0.76, 0.03);
        gg.fillStyle = ink('#ffe07a', 'print');
        D.ell(gg, -0.2, 0.52, 0.04, 0.04); D.ell(gg, 0.2, 0.52, 0.04, 0.04);
      } else if (id === 'sailor') {
        // Navy horizontal sailor stripes + crimson neckerchief!
        gg.fillStyle = ink('#2e4d72', 'print');
        for (const sy of [0.16, 0.36, 0.56, 0.76]) D.rect(gg, -0.38, sy, 0.76, 0.08);
        gg.fillStyle = ink('#d64538', 'print');
        D.poly(gg, [[-0.28, 1.16], [0.28, 1.16], [0, 0.78]]);
      } else {
        // Cream inner shirt + sage explorer vest + pocket + little camera strap!
        gg.fillStyle = ink('#f4ecdc', 'print'); D.rect(gg, -0.12, 0.1, 0.24, 1.06, 0.04);
        gg.fillStyle = ink('#4a6e4e', 'print'); D.rect(gg, -0.34, 0.18, 0.18, 0.2, 0.03); D.rect(gg, 0.16, 0.18, 0.18, 0.2, 0.03);
        gg.fillStyle = ink('#5c3620', 'print'); D.rect(gg, -0.06, 0.48, 0.16, 0.14, 0.03);
      }
    }, { w: 0.88, h: 1.24, name: `torso-${id}` });
    const sx = ext(torsoFront);
    card(torsoFront, seedBase + 1, { y: sweaterY, z: Z.sweater, parent: root, back: plain(P2.shade(cfg.top, -0.06)), name: `torso-${id}` });

    const torsoSide = P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(cfg.topSide); D.rect(gg, -0.24, 0, 0.48, 1.14, 0.16);
    }, { w: 0.56, h: 1.2, name: `torsoSide-${id}` });
    const sideZ = behind(torsoSide, Z.sweater);
    card(torsoSide, seedBase + 2, {
      y: sweaterY + 0.02, z: sideZ, ry: PROFILE, parent: root, name: `torsoSide-${id}`,
      cut: clipBand(torsoSide[0], sweaterBack - sideZ, 9, 0),
    });

    // 2. Legs
    const legFront = (i) => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(cfg.pants); D.rect(gg, -0.11, 0.34, 0.22, 0.58, 0.05);
      gg.fillStyle = ink(cfg.sock, 'print'); D.rect(gg, -0.1, 0.2, 0.2, 0.18, 0.02);
      gg.fillStyle = ink(cfg.shoe); D.rect(gg, -0.13, 0.06, 0.26, 0.18, 0.06);
      gg.fillStyle = ink(cfg.sole); D.rect(gg, -0.13, 0, 0.26, 0.09, 0.04);
    }, { w: 0.32, h: 0.96, name: `leg-${id}-${i}` });
    const legSide = (i) => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(P2.shade(cfg.pants, -0.08)); D.rect(gg, -0.11, 0.34, 0.22, 0.58, 0.05);
      gg.fillStyle = ink(cfg.sock, 'print'); D.rect(gg, -0.1, 0.2, 0.2, 0.18, 0.02);
      gg.fillStyle = ink(cfg.shoe); D.rect(gg, -0.11, 0.06, 0.32, 0.18, 0.07);
      gg.fillStyle = ink(cfg.sole); D.rect(gg, -0.11, 0, 0.33, 0.09, 0.04);
    }, { w: 0.48, h: 0.96, name: `legSide-${id}-${i}` });
    const hipX = ext(legFront(0)).x1 + T / 2 + SIDE;
    const legs = [-hipX, hipX].map((x, i) => {
      const hip = new H.THREE.Group(); hip.position.set(x, 0.92, Z.legs); root.add(hip);
      const side = legSide(i);
      card(legFront(i), seedBase + 10 + i, { y: -0.92, parent: hip, name: `leg-${id}-${i}` });
      card(side, seedBase + 20 + i, { y: -0.92, z: behind(side, 0), ry: PROFILE, parent: hip, name: `legSide-${id}-${i}` });
      return hip;
    });

    // 3. Arms
    const armFront = (i) => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(cfg.sleeve); D.rect(gg, -0.11, 0.18, 0.22, 0.66, 0.08);
      gg.fillStyle = ink(cfg.sleeveStripe, 'print'); D.rect(gg, -0.07, 0.22, 0.045, 0.56); D.rect(gg, 0.03, 0.22, 0.045, 0.56);
      gg.fillStyle = ink(skin); D.ell(gg, 0, 0.1, 0.095, 0.095);
    }, { w: 0.28, h: 0.88, name: `arm-${id}-${i}` });
    const armSide = (i) => P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(P2.shade(cfg.sleeve, -0.08)); D.rect(gg, -0.1, 0.18, 0.2, 0.66, 0.08);
      gg.fillStyle = ink(skin); D.ell(gg, 0, 0.1, 0.09, 0.09);
    }, { w: 0.26, h: 0.88, name: `armSide-${id}-${i}` });
    const shoulderX = sx.x1 + ext(armFront(0)).x1 + SIDE;
    const arms = [-shoulderX, shoulderX].map((x, i) => {
      const sh = new H.THREE.Group(); sh.position.set(x, 1.84, Z.sweater); root.add(sh);
      const side = armSide(i);
      card(armFront(i), seedBase + 30 + i, { y: -0.78, parent: sh, name: `arm-${id}-${i}` });
      card(side, seedBase + 40 + i, { y: -0.78, z: behind(side, 0), ry: PROFILE, parent: sh, name: `armSide-${id}-${i}` });
      return sh;
    });

    // 4. Signature Headwear / Hair Crown (at Z.cap = 0.16, clear of face!)
    if (id === 'sweater') {
      const cap = P2.drawnPiece((gg, ink) => {
        gg.fillStyle = ink(hair); D.ell(gg, 0, 0.24, 0.42, 0.2);
        gg.fillStyle = ink(hairLight, 'print'); D.ell(gg, -0.12, 0.3, 0.16, 0.08);
        gg.fillStyle = ink('#e6b84c', 'print'); D.ell(gg, 0.16, 0.31, 0.06, 0.045);
      }, { w: 1.0, h: 0.54, name: 'hair-crown' });
      card(cap, seedBase + 50, { y: 2.28, z: Z.cap, parent: root, back: plain(hair), name: 'hair-crown' });
    } else if (id === 'burgundy') {
      // weibao-family Burgundy Baseball Cap (勃艮第鸭舌帽 — 高穹顶 + 帽舌偏右!)
      const cap = P2.drawnPiece((gg, ink) => {
        gg.fillStyle = ink('#7a1b24');
        D.ell(gg, -0.02, 0.26, 0.46, 0.28);
        D.rect(gg, -0.44, 0.12, 0.88, 0.18, 0.08);
        // Visor poking out to the right!
        gg.fillStyle = ink('#4a0f16');
        D.ell(gg, 0.34, 0.15, 0.34, 0.09);
        gg.fillStyle = ink('#a8323c', 'print');
        D.ell(gg, -0.14, 0.36, 0.18, 0.09);
      }, { w: 1.48, h: 0.66, name: 'burgundy-cap' });
      card(cap, seedBase + 51, { y: 2.32, z: Z.cap, parent: root, back: plain('#7a1b24'), name: 'burgundy-cap' });
    } else if (id === 'sailor') {
      // Cream Sailor Cap with navy band & coral ribbon
      const cap = P2.drawnPiece((gg, ink) => {
        gg.fillStyle = ink('#fbf5e6'); D.ell(gg, 0, 0.32, 0.46, 0.22);
        gg.fillStyle = ink('#2e4d72'); D.rect(gg, -0.42, 0.12, 0.84, 0.16, 0.06);
        gg.fillStyle = ink('#d64538', 'print'); D.rect(gg, 0.24, 0.04, 0.12, 0.22, 0.03);
      }, { w: 1.1, h: 0.64, name: 'sailor-cap' });
      card(cap, seedBase + 52, { y: 2.34, z: Z.cap, parent: root, back: plain('#fbf5e6'), name: 'sailor-cap' });
    } else {
      // Wide Straw Sun Hat decorated with a pink bougainvillea blossom!
      const hat = P2.drawnPiece((gg, ink) => {
        gg.fillStyle = ink('#e2c27a');
        D.ell(gg, 0, 0.16, 0.68, 0.14);
        D.ell(gg, 0, 0.32, 0.38, 0.22);
        gg.fillStyle = ink('#5c845a', 'print'); D.rect(gg, -0.36, 0.2, 0.72, 0.08, 0.03);
        gg.fillStyle = ink('#c84468', 'print'); D.ell(gg, 0.28, 0.28, 0.12, 0.12);
        gg.fillStyle = ink('#f4d268', 'print'); D.ell(gg, 0.28, 0.28, 0.045, 0.045);
      }, { w: 1.5, h: 0.64, name: 'straw-hat' });
      card(hat, seedBase + 53, { y: 2.32, z: Z.cap, parent: root, back: plain('#d6b468'), name: 'straw-hat' });
    }

    // 5. Backpack
    const packSide = P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(cfg.pack); D.rect(gg, -0.14, 0, 0.28, 0.68, 0.09);
      gg.fillStyle = ink(cfg.packTrim, 'print'); D.rect(gg, -0.12, 0.44, 0.24, 0.16, 0.04);
    }, { w: 0.34, h: 0.72, name: `packSide-${id}` });
    const pSideZ = sweaterBack - GAP - ext(packSide).x1;
    card(packSide, seedBase + 60, { x: 0.07, y: 1.0, z: pSideZ, ry: PROFILE, parent: root, name: `packSide-${id}` });

    const packBack = P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(cfg.pack); D.rect(gg, -0.28, 0, 0.56, 0.68, 0.11);
      gg.fillStyle = ink(cfg.packTrim); D.rect(gg, -0.24, 0.38, 0.48, 0.22, 0.05);
    }, { w: 0.62, h: 0.74, name: `pack-${id}` });
    const pBackZ = pSideZ + ext(packSide).x0 - GAP - T / 2;
    card(packBack, seedBase + 61, { y: 1.0, z: pBackZ, parent: root, back: plain(cfg.pack), name: `pack-${id}` });

    return { root, legs, arms };
  }

  function setOutfit(idx) {
    activeIdx = ((idx % HERO_OUTFITS.length) + HERO_OUTFITS.length) % HERO_OUTFITS.length;
    const def = HERO_OUTFITS[activeIdx];
    if (!outfitCache.has(def.id)) {
      outfitCache.set(def.id, buildOutfitRig(def.id, 400 + activeIdx * 100));
    }
    for (const [k, rig] of outfitCache.entries()) {
      rig.root.visible = k === def.id;
    }
    activeRig = outfitCache.get(def.id);
    return def;
  }

  // Build default outfit (0: 蓝毛衣游园装) on boot
  setOutfit(0);
  g.scale.setScalar(0.68);

  // ---- 雨天油纸伞: one printed 朱红 paper fan + a bamboo handle, carried in his hand (hidden unless it rains) ----
  const umbrella = new H.THREE.Group();
  umbrella.position.set(0.30, 1.06, 0.20);
  umbrella.rotation.set(0.05, 0.22, -0.16);
  umbrella.visible = false;
  body.add(umbrella);

  const canopy = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink('#c8402f');                       // 朱红油纸
    D.poly(gg, [[-0.68, 0.10], [-0.40, 0.36], [0, 0.50], [0.40, 0.36], [0.68, 0.10],
      [0.45, 0.18], [0.22, 0.06], [0, 0.14], [-0.22, 0.06], [-0.45, 0.18]]);
    gg.strokeStyle = ink('#8e2a1e'); gg.lineWidth = 2;   // 伞骨
    for (const x of [-0.45, -0.22, 0, 0.22, 0.45]) {
      gg.beginPath(); gg.moveTo(x * 0.9, 0.16 + Math.abs(x) * 0.1); gg.lineTo(x * 0.28, 0.46); gg.stroke();
    }
    gg.fillStyle = ink('#e8c27a');                       // 金色伞顶
    D.ell(gg, 0, 0.50, 0.045, 0.045);
  }, { w: 1.52, h: 0.64, name: 'umbrella-canopy' });
  card(canopy, 811, { y: 0.46, parent: umbrella, name: 'umbrella-canopy' });

  const handle = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink('#8a6a3a');                       // 竹柄
    D.rect(gg, -0.026, 0, 0.052, 0.92);
    gg.fillStyle = ink('#6a4e2a');
    D.rect(gg, -0.05, 0.80, 0.10, 0.09, 0.02);           // 柄头
  }, { w: 0.14, h: 0.98, name: 'umbrella-handle' });
  card(handle, 812, { y: -0.42, parent: umbrella, name: 'umbrella-handle' });

  g.userData.setRainGear = (on) => { umbrella.visible = !!on; };
  g.userData.isRainGear = () => umbrella.visible;

  let flyAmt = 0;
  g.userData.setOutfit = setOutfit;
  g.userData.getOutfit = () => HERO_OUTFITS[activeIdx];
  g.userData.setFly = (k, t = 0) => {
    flyAmt = Math.max(0, Math.min(1, k));
    const open = flyAmt > 0.04;
    for (const { piv, s } of wings) {
      piv.visible = open;
      if (open) {
        const flap = Math.sin(t * 7.2) * 0.14 * flyAmt;
        piv.rotation.y = s * ((1 - flyAmt) * 1.35 + flap);
        piv.rotation.z = s * (0.08 + flap * 0.6);
      }
    }
  };
  g.userData.stride = (walked, gait) => {
    if (!activeRig) return;
    const { legs, arms } = activeRig;
    if (flyAmt > 0.15) {
      const gl = flyAmt;
      legs[0].rotation.x = 0.42 * gl;
      legs[1].rotation.x = 0.26 * gl;
      arms[0].rotation.x = -0.35 * gl;
      arms[1].rotation.x = -0.35 * gl;
      arms[0].rotation.z = 0.55 * gl;
      arms[1].rotation.z = -0.55 * gl;
      body.position.y = 0;
      return;
    }
    arms[0].rotation.z = 0;
    arms[1].rotation.z = 0;
    const ph = walked * 2.55;
    const sw = Math.sin(ph) * 0.52 * gait;
    legs[0].rotation.x = sw;
    legs[1].rotation.x = -sw;
    arms[0].rotation.x = -sw * 0.85;
    arms[1].rotation.x = sw * 0.85;
    body.position.y = Math.abs(Math.sin(ph)) * 0.075 * gait;
  };

  return g;
}

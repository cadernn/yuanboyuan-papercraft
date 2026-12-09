// 纸艺园博苑 — 黄未宝 (Huang Weibao) 3D Multi-Card Paper Doll Model
// Built strictly as layered frontal + profile T-cards (no card ever cuts into another, standing or striding:
// verified by __papercraft.clips()). Costume faithfully reflects yuanboyuan/src/player.js:
// chestnut short hair, rosy smiling face, powder-blue knit sweater with striped shirt collar & sleeves + chest doodle,
// dark navy plaid-cuffed trousers, blue-white sneakers, and a little cream-and-coral park explorer satchel on his back.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

const D = P2.draw2;

export function buildWeibaoHero(H) {
  const g = new H.THREE.Group();
  const body = new H.THREE.Group();
  g.add(body);

  const PROFILE = -Math.PI / 2;   // profile card: its +x points forward (+z)
  const T = 0.05;                 // card thickness
  const GAP = 0.035;              // air clearance between parallel layers
  const SIDE = 0.016;             // lateral clearance between limbs and torso

  const card = ([pts, paint], seed, { x = 0, y = 0, z = 0, ry = 0, parent = body, back = 'mirror', name = '', cut = null } = {}) => {
    const m = makeCard(pts, {
      paint,
      paper: H.paper,
      thickness: T,
      edgeWidth: 0.04,
      pxPerUnit: 48,
      seed,
      back,
      folds: [],
      geomPts: cut,
    });
    m.position.set(x, y, z);
    m.rotation.y = ry;
    m.name = name;
    parent.add(m);
    return m;
  };

  const ext = ([pts]) => pts.reduce(
    (e, [x, y]) => ({
      x0: Math.min(e.x0, x), x1: Math.max(e.x1, x),
      y0: Math.min(e.y0, y), y1: Math.max(e.y1, y),
    }),
    { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity },
  );

  // Position a profile card so its frontmost edge (+x in card space -> +z in body space) clears z0
  const behind = (piece, z0) => z0 - T / 2 - GAP - ext(piece).x1;

  // Clip polygon to lo <= coord[k] <= hi (k = 0 for x, k = 1 for y)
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

  // 黄未宝 palette (matte paper versions of yuanboyuan/src/player.js)
  const skin       = '#f6d8bd';
  const blush      = '#ea9488';
  const hair       = '#5c3c2a';
  const hairLight  = '#764e38';
  const sweater    = '#86b2d4';
  const sweaterSideCol = '#749ec2';
  const collar     = '#edf2f7';
  const stripe     = '#5d84a8';
  const pants      = '#2d4060';
  const shoeBlue   = '#4674a6';
  const shoeCream  = '#f3ecdd';
  const packCoral  = '#d96b48';
  const packCream  = '#f1e4c8';

  // Layers front -> back: hair cap (0.16), face (0.08), sweater & arms (0), legs (-0.17)
  const Z = { cap: 0.16, face: 0.08, sweater: 0, legs: -0.17 };

  // ---- 1. Torso (powder-blue knit sweater with striped collar & cute chest doodle) ----
  const sweaterFront = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(sweater);
    D.rect(gg, -0.4, 0, 0.8, 1.18, 0.22);
    // Striped shirt collar peeking out at neck
    gg.fillStyle = ink(collar);
    D.poly(gg, [[-0.25, 1.18], [0.25, 1.18], [0.14, 0.98], [-0.14, 0.98]]);
    gg.fillStyle = ink(stripe, 'print');
    for (const sx of [-0.14, -0.04, 0.06, 0.14]) D.rect(gg, sx, 1.02, 0.035, 0.16);
    // Sweater ribbed hem
    gg.fillStyle = ink('#6892b6', 'print');
    D.rect(gg, -0.38, 0.04, 0.76, 0.12, 0.04);
    // Cute chest doodle creature
    gg.fillStyle = ink('#eef5fb', 'print');
    D.ell(gg, 0, 0.56, 0.19, 0.15);
    D.ell(gg, -0.13, 0.69, 0.06, 0.07);
    D.ell(gg, 0.13, 0.69, 0.06, 0.07);
    gg.fillStyle = ink('#445d78', 'print');
    D.ell(gg, -0.06, 0.58, 0.028, 0.028);
    D.ell(gg, 0.06, 0.58, 0.028, 0.028);
    D.rect(gg, -0.04, 0.5, 0.08, 0.024, 0.01);
  }, { w: 0.88, h: 1.24, name: 'sweater' });

  const sweaterY = 0.78;
  const sx = ext(sweaterFront);
  const sweaterTop = sweaterY + sx.y1;
  card(sweaterFront, 401, { y: sweaterY, z: Z.sweater, back: plain(P2.shade(sweater, -0.06)), name: 'sweater' });

  const sweaterSide = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(sweaterSideCol);
    D.rect(gg, -0.24, 0, 0.48, 1.14, 0.16);
    gg.fillStyle = ink('#5c82a4', 'print');
    D.rect(gg, -0.22, 0.05, 0.44, 0.11, 0.03);
  }, { w: 0.56, h: 1.2, name: 'sweater side' });
  const TORSO_D = 0.30;
  const sweaterSideZ = behind(sweaterSide, Z.sweater);
  const sweaterBack = Z.sweater - T / 2 - GAP - TORSO_D;
  card(sweaterSide, 402, {
    y: sweaterY + 0.02,
    z: sweaterSideZ,
    ry: PROFILE,
    name: 'sweater side',
    cut: clipBand(sweaterSide[0], sweaterBack - sweaterSideZ, 9, 0),
  });

  // ---- 2. Legs (navy plaid-cuffed trousers + blue-white sneakers) ----
  const legFront = (i) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(pants);
    D.rect(gg, -0.11, 0.24, 0.22, 0.68, 0.05);
    // Plaid rolled cuff
    gg.fillStyle = ink('#dce5f0', 'print');
    D.rect(gg, -0.11, 0.24, 0.22, 0.11, 0.02);
    gg.fillStyle = ink(pants, 'print');
    D.rect(gg, -0.04, 0.24, 0.08, 0.11);
    // Blue-white sneaker
    gg.fillStyle = ink(shoeBlue);
    D.rect(gg, -0.13, 0.06, 0.26, 0.18, 0.06);
    gg.fillStyle = ink(shoeCream);
    D.rect(gg, -0.13, 0, 0.26, 0.09, 0.04);
  }, { w: 0.32, h: 0.96, name: `leg ${i}` });

  const legSide = (i) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(P2.shade(pants, -0.08));
    D.rect(gg, -0.11, 0.24, 0.22, 0.68, 0.05);
    gg.fillStyle = ink('#dce5f0', 'print');
    D.rect(gg, -0.11, 0.24, 0.22, 0.1, 0.02);
    gg.fillStyle = ink(shoeBlue);
    D.rect(gg, -0.11, 0.06, 0.32, 0.18, 0.07);
    gg.fillStyle = ink(shoeCream);
    D.rect(gg, -0.11, 0, 0.33, 0.09, 0.04);
  }, { w: 0.48, h: 0.96, name: `leg ${i} side` });

  const hipX = ext(legFront(0)).x1 + T / 2 + SIDE;
  const legs = [-hipX, hipX].map((x, i) => {
    const hip = new H.THREE.Group();
    hip.position.set(x, 0.92, Z.legs);
    body.add(hip);
    const side = legSide(i);
    card(legFront(i), 410 + i, { y: -0.92, parent: hip, name: `leg ${i}` });
    card(side, 420 + i, { y: -0.92, z: behind(side, 0), ry: PROFILE, parent: hip, name: `leg ${i} side` });
    return hip;
  });

  // ---- 3. Head (round rosy smiling toddler face + chestnut short hair) ----
  const faceY = 1.84;
  const face = P2.drawnPiece((gg, ink) => {
    // Round chubby cheeks
    gg.fillStyle = ink(skin);
    D.ell(gg, 0, 0.42, 0.43, 0.41);
    // Cute ears
    D.ell(gg, -0.41, 0.4, 0.08, 0.1);
    D.ell(gg, 0.41, 0.4, 0.08, 0.1);
    // Short chestnut bangs curving across forehead
    gg.fillStyle = ink(hair, 'print');
    D.ell(gg, 0, 0.72, 0.4, 0.18);
    D.ell(gg, -0.22, 0.65, 0.16, 0.1);
    D.ell(gg, 0.2, 0.66, 0.17, 0.1);
    // Soft rosy cheek blushes
    gg.fillStyle = ink(blush, 'print');
    D.ell(gg, -0.22, 0.31, 0.09, 0.06);
    D.ell(gg, 0.22, 0.31, 0.09, 0.06);
    // Big warm dark eyes with tiny sparkle
    gg.fillStyle = ink('#2b1b16', 'print');
    D.ell(gg, -0.15, 0.43, 0.055, 0.065);
    D.ell(gg, 0.15, 0.43, 0.055, 0.065);
    gg.fillStyle = ink('#fffcf4', 'print');
    D.ell(gg, -0.17, 0.455, 0.022, 0.022);
    D.ell(gg, 0.13, 0.455, 0.022, 0.022);
    // Cheerful open smile
    gg.fillStyle = ink('#c85a50', 'print');
    D.ell(gg, 0, 0.24, 0.09, 0.055);
  }, { w: 1.0, h: 0.92, name: 'face' });
  card(face, 404, { y: faceY, z: Z.face, back: plain(hair), name: 'face' });

  // Head profile card behind face, trimmed vertically between sweaterTop and hairTop so it never clips
  const headSide = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(hair);
    D.ell(gg, -0.06, 0.45, 0.34, 0.38);
    gg.fillStyle = ink(skin);
    D.ell(gg, 0.12, 0.34, 0.22, 0.28);
    gg.fillStyle = ink(hairLight, 'print');
    D.ell(gg, -0.14, 0.56, 0.18, 0.14);
  }, { w: 0.84, h: 0.9, name: 'head side' });
  const headY = 1.82;
  const headTopClip = faceY + ext(face).y1 - 0.06;
  card(headSide, 405, {
    y: headY,
    z: behind(headSide, Z.face),
    ry: PROFILE,
    name: 'head side',
    cut: clipBand(headSide[0], sweaterTop - headY + 0.03, headTopClip - headY, 1),
  });

  // Front hair tuft / explorer sun-cap visor in front layer (gives lively depth & shadow over forehead)
  const cap = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(hair);
    D.ell(gg, 0, 0.24, 0.42, 0.2);
    gg.fillStyle = ink(hairLight, 'print');
    D.ell(gg, -0.12, 0.3, 0.16, 0.08);
    // Tiny explorer leaf-badge hair clip / cowlick
    gg.fillStyle = ink('#e6b84c', 'print');
    D.ell(gg, 0.16, 0.31, 0.06, 0.045);
  }, { w: 1.0, h: 0.54, name: 'hair crown' });
  card(cap, 406, { y: 2.28, z: Z.cap, back: plain(hair), name: 'hair crown' });

  // ---- 4. Arms (striped knit sleeves + little cream hands hanging BESIDE torso) ----
  const armFront = (i) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink('#d8e6f2');
    D.rect(gg, -0.11, 0.18, 0.22, 0.66, 0.08);
    gg.fillStyle = ink(stripe, 'print');
    D.rect(gg, -0.07, 0.2, 0.045, 0.6);
    D.rect(gg, 0.03, 0.2, 0.045, 0.6);
    // Blue cuff & round hand
    gg.fillStyle = ink(sweater, 'print');
    D.rect(gg, -0.11, 0.16, 0.22, 0.09, 0.03);
    gg.fillStyle = ink(skin);
    D.ell(gg, 0, 0.1, 0.095, 0.095);
  }, { w: 0.28, h: 0.88, name: `arm ${i}` });

  const armSide = (i) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink('#c2d6e8');
    D.rect(gg, -0.1, 0.18, 0.2, 0.66, 0.08);
    gg.fillStyle = ink(skin);
    D.ell(gg, 0, 0.1, 0.09, 0.09);
  }, { w: 0.26, h: 0.88, name: `arm ${i} side` });

  const armW = ext(armFront(0)).x1;
  const shoulderX = sx.x1 + armW + SIDE;
  const arms = [-shoulderX, shoulderX].map((x, i) => {
    const sh = new H.THREE.Group();
    sh.position.set(x, 1.84, Z.sweater);
    body.add(sh);
    const side = armSide(i);
    card(armFront(i), 430 + i, { y: -0.78, parent: sh, name: `arm ${i}` });
    card(side, 440 + i, { y: -0.78, z: behind(side, 0), ry: PROFILE, parent: sh, name: `arm ${i} side` });
    return sh;
  });

  // ---- 5. Explorer Park-Map Backpack on his back (strictly behind sweaterBack so zero clipping!) ----
  const packSide = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(packCoral);
    D.rect(gg, -0.14, 0, 0.28, 0.68, 0.09);
    gg.fillStyle = ink(packCream, 'print');
    D.rect(gg, -0.12, 0.44, 0.24, 0.16, 0.04);
  }, { w: 0.34, h: 0.72, name: 'pack side' });
  const packSideZ = sweaterBack - GAP - ext(packSide).x1;
  // Offset slightly in X (+0.07) so packSide does not share the exact x=0 plane with sweaterSide or headSide
  card(packSide, 450, { x: 0.07, y: 1.0, z: packSideZ, ry: PROFILE, name: 'pack side' });

  const packBack = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(packCoral);
    D.rect(gg, -0.28, 0, 0.56, 0.68, 0.11);
    gg.fillStyle = ink(packCream);
    D.rect(gg, -0.24, 0.38, 0.48, 0.22, 0.05);
    // Rolled paper scroll peeking from top of backpack
    gg.fillStyle = ink('#e6b84c', 'print');
    D.rect(gg, -0.05, 0.32, 0.1, 0.12, 0.03);
  }, { w: 0.62, h: 0.74, name: 'pack' });
  const packBackZ = packSideZ + ext(packSide).x0 - GAP - T / 2;
  card(packBack, 451, { y: 1.0, z: packBackZ, back: plain(packCoral), name: 'pack' });

  // ---- 6. Foldable Paper Glider Wings (behind backpack — fold flat while walking, spread wide when flying!) ----
  const wingZ = packBackZ - T / 2 - GAP - T / 2;
  const wingPts = (s) => {
    const pts = [[0, 0.14], [s * 0.92, 0.56], [s * 1.12, 0.34], [s * 0.78, -0.02], [s * 0.22, -0.08], [0, -0.04]];
    return s > 0 ? pts : pts.slice().reverse();
  };
  const wingPaint = (P) => {
    P.gradient('#fbf6ea', '#d6e6f2', 0.45);
    P.felt(0.65);
    P.layer((gg) => {
      gg.fillStyle = '#86b2d4';
      gg.fillRect(P.box.x0, P.box.y0 + P.box.h * 0.56, P.box.w, P.box.h * 0.14);
      gg.fillStyle = '#e6b84c';
      gg.fillRect(P.box.x0, P.box.y0 + P.box.h * 0.36, P.box.w, P.box.h * 0.08);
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
    piv.visible = false; // folded away while walking on ground
    return { piv, s };
  });

  // Scale model cleanly to match heroHeight (~2.0 units = half size relative to grand 1:12.5 park!)
  g.scale.setScalar(0.68);

  let flyAmt = 0;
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
    if (flyAmt > 0.15) {
      // Superhero paper-glider pose when airborne!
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

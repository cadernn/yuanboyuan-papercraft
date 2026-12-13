// 纸艺园博苑 — Enlarged Papercraft Landmarks, Walkable Arch Bridges & Moon Viewing Jetty
// Every construction is made exclusively of printed cut cardstock with thickness, folding flat via userData.follow(p).
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, boxFold, prismFold, platform, layeredCard, crossCard } from 'papercraft/lib/paperkit-3d.js';
import { C, MODEL_SCALE as MS, AXIS_ROT } from './palette.js';
import {
  paintJiagengFacade, paintGlazeRoof, paintSlateRoof, paintXinglinStory,
  paintGraniteStone, paintJiangnanWall, paintTangBathhouse, paintWindmillWall,
  paintAcademyWall, paintPlanks, paintNorthernPalace, paintLingnanWall,
  paintKidsCanopy, paintWetlandThatch, paintConservatoryDome, paintSaguaroCactus,
  paintMacauRuins, paintBambooGrove, paintXianGate, paintFossilWood, paintTaiwanWall,
  shapeCypress, paintCypress, shapeWillow, paintWillow, paintSwanCafe,
  shapeWupengBoat, paintWupengBoat, paintBlueGlazeRoof, paintTulouWall,
  paintLighthouseWall, paintArcDeTriomphe, paintBritishBooth,
  paintOnionDome, paintGoat, paintHorseRider,
} from './prints.js';

const smooth01 = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Swallowtail upturned roof silhouette card (used for ridge crests & South Gate / Minnan roofs)
function swallowtailRoofPts(w, h) {
  const hw = w / 2;
  return [
    [-hw, h * 0.24],
    [-hw * 0.86, 0],
    [hw * 0.86, 0],
    [hw, h * 0.24],
    [hw * 0.88, h * 0.62],
    [hw * 0.98, h * 1.0],
    [hw * 0.64, h * 0.78],
    [0, h * 0.96],
    [-hw * 0.64, h * 0.78],
    [-hw * 0.98, h * 1.0],
    [-hw * 0.88, h * 0.62],
  ];
}

// ---- 1. 南门迎宾花门 (Walkable Blooming Floral Welcome Archway — 厦门园博苑鲜花拱门!) ----
export function buildSouthGate(H, x, z, seed = 101) {
  const g = new THREE.Group();
  g.name = '南门迎宾花门';
  const print = H.cardOpts(x, z, 1, null, 0.9);
  const base = { paper: H.paper, thickness: 0.1, edgeWidth: 0.06, ...print };

  const archHole = (cx, w, h) => {
    const hw = w / 2;
    const pts = [[cx - hw, 0.08], [cx + hw, 0.08], [cx + hw, h * 0.62]];
    for (let i = 1; i < 12; i++) {
      const a = (i / 12) * Math.PI;
      pts.push([cx + Math.cos(a) * hw, h * 0.62 + Math.sin(a) * (h * 0.38)]);
    }
    pts.push([cx - hw, h * 0.62]);
    return pts;
  };

  // Chunky scalloped billowing floral archway silhouette (lush convex floral lobes arching overhead!)
  const rnd = P2.rng(seed);
  const outerPts = [[-4.9, 0], [4.9, 0], [4.9, 2.6]];
  for (let i = 0; i <= 38; i++) {
    const t = i / 38;
    const a = t * Math.PI;
    const rx = 4.95, ry = 3.85;
    const lobe = 1 + 0.075 * Math.sin(t * Math.PI * 11) + 0.035 * Math.cos(t * Math.PI * 19);
    const px = Math.cos(a) * rx * lobe;
    const py = 2.6 + Math.sin(a) * ry * lobe;
    outerPts.push([px, py]);
  }
  outerPts.push([-4.9, 2.6]);

  const holes = [
    archHole(0, 3.4, 3.6),
    archHole(-3.45, 1.15, 2.35),
    archHole(3.45, 1.15, 2.35),
  ];

  const paintFlowerArch = (layerIdx = 0) => (P) => {
    const { box, r } = P;
    const leafCol = layerIdx === 0 ? C.banyanLeaf : '#3e6e4c';
    P.gradient(P2.shade(leafCol, 0.14), P2.shade(leafCol, -0.2), 0.5);
    P.felt(0.82);

    // Cream stone floral planter bases on the left & right feet
    P.layer((gg) => {
      gg.fillStyle = C.whiteGranite;
      gg.fillRect(-4.95, 0, 2.8, 0.72);
      gg.fillRect(2.15, 0, 2.8, 0.72);
      gg.fillStyle = C.minnanBrick;
      gg.fillRect(-4.95, 0.56, 2.8, 0.16);
      gg.fillRect(2.15, 0.56, 2.8, 0.16);
    }, C.whiteGranite, { lip: 0.75, depth: 0.75 });

    // Lush layered foliage leaves arching across the frame
    P.layer((gg) => {
      for (let i = 0; i < 42; i++) {
        const a = (i / 41) * Math.PI;
        const rad = 0.65 + (i % 3) * 0.14;
        const lx = Math.cos(a) * 4.55 * rad;
        const ly = 2.5 + Math.sin(a) * 3.65 * rad;
        gg.fillStyle = i % 3 === 0 ? '#74a064' : i % 3 === 1 ? '#447450' : '#8cb06e';
        P2.fillLeaf(gg, lx, ly, 0.78, a + (r() - 0.5) * 1.1, 0.4);
      }
      // Side column leaves
      for (const sx of [-4.2, -2.2, 2.2, 4.2]) {
        for (let k = 0; k < 4; k++) {
          gg.fillStyle = k % 2 ? '#74a064' : '#4a7a54';
          P2.fillLeaf(gg, sx + (r() - 0.5) * 0.4, 1.0 + k * 0.55, 0.68, (r() - 0.5) * 1.6, 0.4);
        }
      }
    }, '#74a064', { lip: 0.75, depth: 0.75 });

    // Rich blooming Xiamen Bougainvillea, Phoenix coral, Marigold & Cream flower clusters!
    const palettes = [C.bougainvillea, C.flameRed, C.marigold, '#f5c2cf', '#fbf0d4', C.lavender];
    P.layer((gg) => {
      const drawBlossom = (fx, fy, rad, col) => {
        gg.fillStyle = col;
        for (let p = 0; p < 5; p++) {
          const pa = (p / 5) * Math.PI * 2;
          gg.beginPath();
          gg.arc(fx + Math.cos(pa) * rad * 0.58, fy + Math.sin(pa) * rad * 0.58, rad * 0.52, 0, Math.PI * 2);
          gg.fill();
        }
        gg.fillStyle = C.goldPlaque;
        gg.beginPath();
        gg.arc(fx, fy, rad * 0.3, 0, Math.PI * 2);
        gg.fill();
      };
      for (let i = 0; i < 34; i++) {
        const a = (i / 33) * Math.PI;
        const radScale = 0.76 + (i % 3) * 0.1;
        const fx = Math.cos(a) * 4.4 * radScale;
        const fy = 2.65 + Math.sin(a) * 3.45 * radScale;
        drawBlossom(fx, fy, 0.32 + (i % 3) * 0.08, palettes[i % palettes.length]);
      }
      for (const sx of [-4.25, -2.25, 2.25, 4.25]) {
        for (let k = 0; k < 3; k++) {
          drawBlossom(sx + (r() - 0.5) * 0.3, 1.1 + k * 0.72, 0.3, palettes[(k + (sx > 0 ? 2 : 0)) % palettes.length]);
        }
      }
    }, C.bougainvillea, { lip: 0.85, depth: 0.85 });

    // Warm cream & gold floral welcome plaque nestled at the crown of the flower arch!
    if (layerIdx === 0) {
      const pw = 3.5, ph = 0.86, px = -pw / 2, py = 4.15;
      P.layer((gg) => {
        gg.fillStyle = '#fdf5e2';
        gg.beginPath();
        gg.roundRect(px, py, pw, ph, 0.24);
        gg.fill();
        gg.strokeStyle = C.bougainvillea;
        gg.lineWidth = 0.09;
        gg.stroke();
      }, '#fdf5e2', { lip: 0.8, depth: 0.9 });
      P.draw((gg) => {
        gg.save();
        gg.translate(0, py + ph / 2);
        gg.scale(1, -1);
        gg.fillStyle = '#7c2432';
        gg.font = '700 0.48px "Songti SC","Noto Serif SC",Georgia,serif';
        gg.textAlign = 'center';
        gg.textBaseline = 'middle';
        gg.fillText('厦门园博苑', 0, 0);
        gg.restore();
      });
    }

    // Fairy-light glowing floral buds along the arch for magical dusk/night illumination!
    P.glow((gg) => {
      for (let i = 1; i < 12; i++) {
        const a = (i / 12) * Math.PI;
        gg.beginPath();
        gg.arc(Math.cos(a) * 3.4, 2.6 + Math.sin(a) * 2.65, 0.16, 0, Math.PI * 2);
        gg.fill();
      }
    });
    P.innerShade(C.ink, { alpha: 0.28, blurPx: 8 });
  };

  // Front lush blooming arch + slightly taller dark-foliage rear floral arch for rich 3D depth!
  const frontArch = makeCard(outerPts, { ...base, seed, holes, back: 'mirror', folds: ['bottom'], paint: paintFlowerArch(0) });
  const rearArch = makeCard(outerPts, { ...base, seed: seed + 1, holes, back: 'mirror', folds: ['bottom'], paint: paintFlowerArch(1) });
  rearArch.position.set(0, 0, -0.42);
  g.add(rearArch, frontArch);

  // Two blooming floral side buttresses framing the archway depth
  const buttresses = [];
  for (const s of [-1, 1]) {
    const pv = new THREE.Group();
    pv.position.set(s * 4.55, 0, -0.2);
    const sideCard = makeCard(P2.roughen(P2.shape.mound(rnd, { w: 1.9, h: 3.1, lobes: 5, depth: 0.14 }), rnd), {
      ...base, seed: seed + (s > 0 ? 3 : 4), back: 'mirror', folds: ['bottom'],
      paint: (P) => {
        P.gradient(C.banyanLeaf, '#3c6848', 0.5); P.felt(0.8);
        P.layer((gg) => {
          gg.fillStyle = C.bougainvillea;
          for (const [fx, fy] of [[-0.4, 1.4], [0.2, 2.2], [-0.1, 2.6], [0.4, 1.1]]) {
            gg.beginPath(); gg.arc(fx, fy, 0.28, 0, Math.PI * 2); gg.fill();
          }
          gg.fillStyle = C.marigold;
          gg.beginPath(); gg.arc(-0.2, 1.9, 0.22, 0, Math.PI * 2); gg.fill();
        }, C.bougainvillea, { lip: 0.75, depth: 0.75 });
      },
    });
    sideCard.position.set(s * 0.75, 0, 0);
    pv.add(sideCard);
    g.add(pv);
    buttresses.push([pv, s]);
  }

  g.userData.follow = (p) => {
    const k = smooth01(0.15, 0.85, p ?? 1);
    for (const [pv, s] of buttresses) pv.rotation.y = s * (Math.PI / 2) * k;
  };
  g.userData.follow(1);
  H.glowing(g);

  const handle = H.popup(null, null, { node: g, height: 6.6, x, z, yaw: AXIS_ROT, scale: MS, level: true, sight: true });
  // Only block the two floral pier feet — leave the central flower arch 100% walkable!
  const cs = Math.cos(AXIS_ROT), sn = Math.sin(AXIS_ROT);
  H.walk.solid(x - 3.1 * MS * cs, z + 3.1 * MS * sn, 0.95 * MS);
  H.walk.solid(x + 3.1 * MS * cs, z - 3.1 * MS * sn, 0.95 * MS);
  H.lamp(x - 3.0 * MS * cs, 2.2 * MS, z + 3.0 * MS * sn + 0.5, 0.85, 8);
  H.lamp(x + 3.0 * MS * cs, 2.2 * MS, z - 3.0 * MS * sn + 0.5, 0.85, 8);
  return handle;
}

// ---- 2. 主展览馆 (Enlarged Jiageng-Style Main Exhibition Hall) ----
export function buildMainHall(H, x, z, seed = 120) {
  const print = H.cardOpts(x, z, 1, null, 0.9);
  const g = boxFold({
    w: 9.6, d: 4.8, wallH: 3.9, roofH: 2.35, overhang: 0.72,
    paper: H.paper, seed, print,
    paints: {
      front: paintJiagengFacade({ arches: 5, plaque: '园博苑主展馆', hasDoor: true }),
      gable: paintJiagengFacade({ arches: 2, hasDoor: false }),
      roof:  paintGlazeRoof({ base: C.glazeTile, ridge: C.goldPlaque, rows: 6 }),
    },
  });
  g.name = '主展览馆';

  // Characteristic Jiageng double-eave upturned swallowtail crest riding the ridge!
  const crest = makeCard(swallowtailRoofPts(8.2, 1.75), {
    paper: H.paper, thickness: 0.08, edgeWidth: 0.06, back: 'mirror', folds: ['bottom'],
    seed: seed + 15, pxPerUnit: print.pxPerUnit ?? 44, effects: print.effects ?? 1,
    paint: paintGlazeRoof({ base: C.glazeBright, ridge: C.goldPlaque, rows: 4 }),
  });
  crest.position.set(0, -0.35, 0);
  g.userData.ridge.add(crest);

  H.glowing(g);
  const handle = H.popup(null, null, { node: g, height: 7.2, x, z, yaw: AXIS_ROT, scale: MS, level: true, sight: true });
  // Walkable footprint blocker strictly matching Main Hall walls (aligned with AXIS_ROT, leaving straight axis clear!)
  const cs = Math.cos(AXIS_ROT), sn = Math.sin(AXIS_ROT);
  const bx = x - sn * 2.3 * MS, bz = z - cs * 2.3 * MS;
  H.walk.wall(bx - 3.5 * MS * cs, bz + 3.5 * MS * sn, bx + 3.5 * MS * cs, bz - 3.5 * MS * sn, 1.6 * MS);
  H.lamp(x, 2.6 * MS, z + 1.0, 1.2, 10);
  H.lamp(x - 3.6 * MS * cs, 2.2 * MS, z + 0.9, 0.75, 8);
  H.lamp(x + 3.6 * MS * cs, 2.2 * MS, z + 0.9, 0.75, 8);
  return handle;
}

// ---- 3. 音乐喷泉 (Musical Fountain with Dancing Layered Paper Water Plumes) ----
export function buildFountain(H, x, z, seed = 140) {
  const g = new THREE.Group();
  g.name = '音乐喷泉';
  const print = H.cardOpts(x, z, 1, null, 0.85);
  const base = { paper: H.paper, thickness: 0.06, edgeWidth: 0.05, back: 'mirror', folds: ['bottom'], ...print };

  const plumePts = (w, h) => P2.fromDrawing((gg) => {
    const D = P2.draw2;
    D.ell(gg, 0, h * 0.55, w * 0.34, h * 0.45);
    D.ell(gg, -w * 0.28, h * 0.35, w * 0.22, h * 0.34);
    D.ell(gg, w * 0.28, h * 0.35, w * 0.22, h * 0.34);
    D.rect(gg, -w * 0.42, 0, w * 0.84, h * 0.22, 0.06);
  }, { w: w + 0.3, h: h + 0.2, res: 64, name: 'plume' });

  const paintPlume = (tint) => (P) => {
    P.gradient('#f6f2e6', tint, 0.6);
    P.felt(0.5);
    P.layer((gg) => {
      gg.fillStyle = '#fffaf0';
      for (let i = 0; i < 6; i++) {
        const px = P.box.x0 + P.box.w * (0.18 + i * 0.13);
        const py = P.box.y0 + P.box.h * (0.35 + (i % 2) * 0.25);
        gg.beginPath();
        gg.arc(px, py, P.box.w * 0.06, 0, Math.PI * 2);
        gg.fill();
      }
    }, '#fffaf0', { lip: 0.6, depth: 0.5 });
    P.glow((gg) => { gg.fillRect(P.box.x0 + P.box.w * 0.25, P.box.y0 + P.box.h * 0.2, P.box.w * 0.5, P.box.h * 0.55); });
  };

  const centerPlume = crossCard(plumePts(2.1, 3.0), { ...base, seed, paint: paintPlume('#8ec6d2') });
  const outerPlume = makeCard(plumePts(3.5, 1.55), { ...base, seed: seed + 1, paint: paintPlume('#70b4c4') });
  outerPlume.position.z = 0.38;
  g.add(centerPlume, outerPlume);

  H.glowing(g);
  const handle = H.popup(null, null, { node: g, height: 3.1, x, z, scale: MS, solid: 2.35, sight: false });
  H.onStep((t) => {
    // Gentle paper rotation-only dance (no scaling — law 10!)
    centerPlume.rotation.y = t * 0.45;
    centerPlume.position.y = Math.sin(t * 2.8) * 0.16;
    outerPlume.position.y = Math.cos(t * 2.2) * 0.1;
  });
  return handle;
}

// ---- 4. 江南园区 · 小桥流水人家 + 杨柳环绕 + 乌篷船 (Full Miniature Jiangnan Water Town!) ----
export function buildJiangnanPavilion(H, x, z, seed = 160) {
  const print = H.cardOpts(x, z, 1, null, 0.72);
  const makeCottage = (cx, cz, w, d, wallH, roofH, yaw, sOffset, winN = 3) => {
    const g = boxFold({
      w, d, wallH, roofH, overhang: 0.52,
      paper: H.paper, seed: seed + sOffset, print,
      paints: {
        front: paintJiangnanWall({ windows: winN }),
        gable: paintJiangnanWall({ windows: 1 }),
        roof:  paintSlateRoof({ base: C.slateTile, trim: C.jiangnanWall, rows: 5 }),
      },
    });
    // Iconic stepped horse-head gable crest (马头墙) riding the ridge
    const hw = w * 0.5;
    const mtw = makeCard([
      [-hw, 0], [hw, 0], [hw, 0.78], [hw * 0.8, 0.78], [hw * 0.8, 1.15], [hw * 0.55, 1.15], [hw * 0.55, 0.48],
      [-hw * 0.55, 0.48], [-hw * 0.55, 1.15], [-hw * 0.8, 1.15], [-hw * 0.8, 0.78], [-hw, 0.78],
    ], {
      paper: H.paper, thickness: 0.06, edgeWidth: 0.045, back: 'mirror', folds: ['bottom'],
      seed: seed + sOffset + 9, pxPerUnit: 36, effects: 1,
      paint: (P) => {
        P.gradient(C.jiangnanWall, '#d6cebe', 0.5); P.felt(0.75);
        P.layer((gg) => { gg.fillStyle = C.slateTile; gg.fillRect(P.box.x0 - 0.1, P.box.y1 - 0.2, P.box.w + 0.2, 0.2); }, C.slateTile, { lip: 0.6, depth: 0.6 });
      },
    });
    mtw.position.set(0, -0.4, 0);
    g.userData.ridge.add(mtw);
    H.glowing(g);
    const h = H.popup(null, null, { node: g, height: wallH + roofH + 0.6, x: cx, z: cz, yaw, scale: MS, level: true, sight: true });
    H.walk.solid(cx - Math.sin(yaw) * 0.6 * MS, cz - Math.cos(yaw) * 0.6 * MS, (w * 0.44) * MS);
    return h;
  };

  // Three staggered white-wall dark-tile Jiangnan houses hugging the lotus pond ("小桥流水人家"!)
  const mainH = makeCottage(x + 2.4, z - 1.2, 5.4, 3.4, 3.0, 1.75, -0.35, 0, 3);
  makeCottage(x - 6.6, z - 3.6, 4.2, 2.8, 2.5, 1.45, 0.42, 20, 2);
  makeCottage(x - 0.4, z + 4.2, 4.0, 2.6, 2.4, 1.4, -0.18, 40, 2);
  H.lamp(x, 1.8, z + 0.6, 0.9, 9);

  // Classic Jiangnan black-canopy Wupeng boat moored peacefully on the lotus pond!
  const wupeng = H.popup(shapeWupengBoat(), paintWupengBoat(), {
    x: x - 3.2, z: z + 1.7, yaw: 0.25, scale: 0.95 * MS, res: 0.72, sway: 0,
  });
  wupeng.group.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  H.onStep((t) => {
    wupeng.group.rotation.z = Math.sin(t * 1.4) * 0.045;
    wupeng.group.position.y = 0.03 + Math.sin(t * 1.8) * 0.03;
  });

  // Ring of 6 graceful Weeping Willows (杨柳环绕!) draping around the water-town pond!
  const rndW = P2.rng(seed + 77);
  const wilPts = shapeWillow(rndW, { w: 5.8, h: 7.4 });
  const wilMat = H.printed(wilPts, paintWillow(), { res: 0.7, cross: true });
  const willowSpots = [
    [x - 7.8, z - 0.4, 1.02], [x - 5.2, z + 4.2, 0.94], [x - 1.2, z - 4.6, 1.05],
    [x + 3.2, z + 2.6, 0.96], [x + 3.8, z - 3.6, 0.9], [x - 3.6, z - 5.2, 0.92],
  ];
  for (const [wx, wz, sc] of willowSpots) {
    H.popup(wilPts, null, { materials: wilMat, x: wx, z: wz, cross: true, scale: sc * MS, solid: 0.38, sway: 0.72 });
  }
  return mainH;
}

// ---- 5. 国际园 · 荷兰风车 (Tapered Octagonal Windmill with Spinning Paper Sails) ----
export function buildWindmill(H, x, z, seed = 180) {
  const print = H.cardOpts(x, z, 1, null, 0.62);
  const foot = P2.shape.ngon(8, 2.15);
  const g = prismFold(foot, {
    h: 5.4, roof: 'pyramid', roofH: 1.9, center: true,
    paper: H.paper, seed, print,
    paints: {
      wall: paintWindmillWall(),
      roof: paintSlateRoof({ base: '#3d5866', trim: C.whiteGranite, rows: 5 }),
    },
  });
  g.name = '国际园荷兰风车';

  // Spinning 4-blade paper lattice sails mounted proud of the upper tower face
  const sailHub = new THREE.Group();
  sailHub.position.set(0, 4.95, 2.38);
  const sailPts = P2.fromDrawing((gg) => {
    const D = P2.draw2;
    gg.save();
    gg.translate(0, 3.6);
    D.ell(gg, 0, 0, 0.36, 0.36);
    for (let i = 0; i < 4; i++) {
      gg.save();
      gg.rotate((i * Math.PI) / 2);
      D.rect(gg, -0.1, 0.2, 0.2, 2.85, 0.04);
      D.rect(gg, 0.08, 0.72, 0.68, 2.18, 0.08);
      gg.restore();
    }
    gg.restore();
  }, { w: 7.2, h: 7.2, res: 56, name: 'windmill-sails' });
  // Center sailPts vertically around (0, 0) for axle rotation
  const sb = P2.bbox(sailPts);
  const centeredSails = sailPts.map(([px, py]) => [px - (sb.x0 + sb.x1) / 2, py - (sb.y0 + sb.y1) / 2]);

  const sailCard = makeCard(centeredSails, {
    paper: H.paper, thickness: 0.06, edgeWidth: 0.05, back: 'mirror', folds: [],
    seed: seed + 12, pxPerUnit: print.pxPerUnit ?? 44, effects: print.effects ?? 1,
    paint: (P) => {
      P.gradient('#f6ecd4', '#e0cfa8', 0.5);
      P.felt(0.75);
      P.marks('grid', { color: C.minnanBrick, alpha: 0.55, size: 0.07 });
      P.layer((gg) => {
        gg.fillStyle = C.cedarWood;
        gg.fillRect(-0.14, -3.1, 0.28, 6.2);
        gg.fillRect(-3.1, -0.14, 6.2, 0.28);
        gg.fillStyle = C.flameRed;
        gg.beginPath();
        gg.arc(0, 0, 0.36, 0, Math.PI * 2);
        gg.fill();
      }, C.cedarWood, { lip: 0.7, depth: 0.7 });
      P.innerShade(C.ink, { alpha: 0.25, blurPx: 6 });
    },
  });
  sailHub.add(sailCard);
  g.add(sailHub);

  const baseFollow = g.userData.follow;
  g.userData.follow = (p) => {
    baseFollow(p);
    const k = smooth01(0.4, 1.0, p ?? 1);
    sailHub.visible = k > 0.02;
    sailHub.rotation.x = -(1 - k) * (Math.PI / 2);
  };
  g.userData.follow(1);

  H.glowing(g);
  const handle = H.popup(null, null, { node: g, height: 7.4, x, z, yaw: 0.42, scale: MS, solid: 2.35, level: true, sight: true });
  H.onStep((t) => { sailCard.rotation.z = -t * 0.65; });
  H.lamp(x + 0.9, 1.8, z + 1.2, 0.8, 8);
  return { handle, sailCard };
}

// ---- 6. 民族风情鼓楼 (3-Tier Stacked Hexagonal Ethnic Drum Tower) ----
export function buildDrumTower(H, x, z, seed = 200) {
  const g = new THREE.Group();
  g.name = '民族风情鼓楼';
  const print = H.cardOpts(x, z, 1, null, 0.62);

  const tiers = [
    { r: 2.3, y: 0,   h: 2.3, roofH: 1.05 },
    { r: 1.75, y: 2.3, h: 1.9, roofH: 0.95 },
    { r: 1.2, y: 4.2, h: 1.5, roofH: 1.4 },
  ];
  const parts = [];
  tiers.forEach((tr, idx) => {
    const p = prismFold(P2.shape.ngon(6, tr.r), {
      h: tr.h, roof: 'pyramid', roofH: tr.roofH, center: true,
      paper: H.paper, seed: seed + idx * 7, print,
      paints: {
        wall: paintTangBathhouse(),
        roof: paintSlateRoof({ base: idx === 2 ? '#3e5262' : C.slateTile, trim: C.goldPlaque, rows: 4 }),
      },
    });
    p.position.y = tr.y;
    g.add(p);
    parts.push({ node: p, baseY: tr.y, idx });
  });

  g.userData.follow = (p) => {
    const k = p ?? 1;
    for (const item of parts) {
      const tk = smooth01(item.idx * 0.16, 0.62 + item.idx * 0.16, k);
      item.node.position.y = item.baseY * tk;
      item.node.userData.follow?.(tk);
    }
  };
  g.userData.follow(1);

  H.glowing(g);
  const handle = H.popup(null, null, { node: g, height: 7.4, x, z, yaw: -0.22, scale: MS, solid: 2.5, level: true, sight: true });
  H.lamp(x - 0.8, 1.8, z + 1.2, 0.85, 8);
  return handle;
}

// ---- 7. 温泉岛 · 唐风滨水汤屋 (Tang-Style Waterfront Bathhouse) ----
export function buildHotSpringHouse(H, x, z, seed = 220) {
  const print = H.cardOpts(x, z, 1, null, 0.9);
  const g = boxFold({
    w: 6.4, d: 3.8, wallH: 3.0, roofH: 1.9, overhang: 0.65,
    paper: H.paper, seed, print,
    paints: {
      front: paintTangBathhouse(),
      gable: paintTangBathhouse(),
      roof:  paintSlateRoof({ base: '#584b44', trim: C.goldPlaque, rows: 6 }),
    },
  });
  g.name = '温泉岛唐风汤屋';

  // Hanging warm bathhouse wooden signboard on ridge
  const sign = makeCard(P2.shape.rect(2.4, 0.85), {
    paper: H.paper, thickness: 0.06, edgeWidth: 0.05, back: 'mirror', folds: ['bottom'],
    seed: seed + 9, pxPerUnit: print.pxPerUnit ?? 44, effects: print.effects ?? 1,
    paint: (P) => {
      P.gradient('#5c2e20', '#441e14', 0.5);
      P.felt(0.6);
      P.layer((gg) => {
        gg.fillStyle = C.goldPlaque;
        gg.fillRect(P.box.x0 + 0.08, P.box.y0 + 0.08, P.box.w - 0.16, 0.08);
        gg.fillRect(P.box.x0 + 0.08, P.box.y1 - 0.16, P.box.w - 0.16, 0.08);
      }, C.goldPlaque, { lip: 0.5, depth: 0.5 });
      P.draw((gg) => {
        gg.save();
        gg.translate(0, 0.43);
        gg.scale(1, -1);
        gg.fillStyle = '#ffe394';
        gg.font = '700 0.42px "Songti SC","Noto Serif SC",Georgia,serif';
        gg.textAlign = 'center';
        gg.textBaseline = 'middle';
        gg.fillText('海韵汤屋', 0, 0);
        gg.restore();
      });
    },
  });
  sign.position.set(0, -0.2, 0.06);
  g.userData.ridge.add(sign);

  H.glowing(g);
  const handle = H.popup(null, null, { node: g, height: 5.5, x, z, yaw: 0.16, scale: MS, level: true, sight: true });
  H.walk.solid(x - 0.3 * MS, z - 1.3 * MS, 2.4 * MS);
  H.lamp(x, 1.8, z + 1.0, 1.0, 9);
  return handle;
}

// ---- 8. 闽台岛 · 杏林阁 (Grand Enlarged 5-Tier Square Pagoda Centerpiece!) ----
export function buildXinglinPavilion(H, x, z, seed = 240) {
  const g = new THREE.Group();
  g.name = '杏林阁';
  const print = H.cardOpts(x, z, 1, null, 0.68);

  // Broad white-granite Sumeru pedestal base
  const plinth = prismFold(P2.shape.ngon(4, 4.35).map(([px, py]) => {
    const c = Math.cos(Math.PI / 4), s = Math.sin(Math.PI / 4);
    return [px * c - py * s, px * s + py * c];
  }), {
    h: 1.45, roof: 'flat', center: true,
    paper: H.paper, seed, print,
    paints: {
      wall: paintGraniteStone({ accent: C.minnanBrick, trimGold: true, courses: 3 }),
      roof: paintPlanks({ color: C.whiteGranite, count: 6 }),
    },
  });
  g.add(plinth);

  const squareFoot = (r) => {
    const h = r;
    return [[-h, -h], [h, -h], [h, h], [-h, h]];
  };

  // 5 stepped square stories with wide upturned orange-glazed eave collars
  const storySpecs = [
    { half: 2.75, y: 1.45, h: 2.2, roofH: 1.15, eaveW: 7.4, plaque: false },
    { half: 2.3,  y: 3.65, h: 2.0, roofH: 1.05, eaveW: 6.4, plaque: true },
    { half: 1.9,  y: 5.65, h: 1.85, roofH: 0.95, eaveW: 5.5, plaque: false },
    { half: 1.52, y: 7.5,  h: 1.65, roofH: 0.9,  eaveW: 4.5, plaque: false },
    { half: 1.15, y: 9.15, h: 1.45, roofH: 2.1,  eaveW: 3.6, plaque: false },
  ];

  const stories = [];
  storySpecs.forEach((sp, idx) => {
    const holder = new THREE.Group();
    holder.position.y = sp.y;
    const prism = prismFold(squareFoot(sp.half), {
      h: sp.h, roof: 'pyramid', roofH: sp.roofH, center: true,
      paper: H.paper, seed: seed + 10 + idx * 7, print,
      paints: {
        wall: paintXinglinStory({ tier: idx, verticalPlaque: sp.plaque }),
        roof: paintGlazeRoof({ base: idx % 2 ? C.glazeBright : C.glazeTile, ridge: C.goldPlaque, rows: 4 }),
      },
    });
    holder.add(prism);

    // Upturned flying-eave collar card facing the viewer so the unmistakable flying eaves silhouette pops!
    const eaveCard = makeCard(swallowtailRoofPts(sp.eaveW, 0.92), {
      paper: H.paper, thickness: 0.06, edgeWidth: 0.05, back: 'mirror', folds: ['bottom'],
      seed: seed + 60 + idx, pxPerUnit: print.pxPerUnit ?? 44, effects: print.effects ?? 1,
      paint: paintGlazeRoof({ base: C.glazeTile, ridge: C.goldPlaque, rows: 3 }),
    });
    eaveCard.position.set(0, sp.h - 0.14, sp.half * 0.72);
    holder.add(eaveCard);

    g.add(holder);
    stories.push({ holder, prism, baseY: sp.y, idx });
  });

  // Golden gourd spire finial on the pinnacle
  const finial = crossCard(P2.fromDrawing((gg) => {
    const D = P2.draw2;
    D.rect(gg, -0.22, 0, 0.44, 0.45, 0.08);
    D.ell(gg, 0, 0.72, 0.28, 0.34);
    D.ell(gg, 0, 1.22, 0.16, 0.24);
    D.poly(gg, [[-0.08, 1.38], [0.08, 1.38], [0, 1.85]]);
  }, { w: 0.8, h: 1.9, res: 64, name: 'finial' }), {
    paper: H.paper, thickness: 0.05, edgeWidth: 0.04, back: 'mirror', folds: ['bottom'],
    seed: seed + 90, pxPerUnit: 48, effects: 1,
    paint: (P) => {
      P.gradient('#fae084', '#c9932c', 0.5);
      P.felt(0.5);
      P.glow((gg) => { gg.fillRect(P.box.x0, P.box.y0, P.box.w, P.box.h); });
    },
  });
  finial.position.set(0, 12.45, 0);
  g.add(finial);

  g.userData.follow = (p) => {
    const k = p ?? 1;
    plinth.userData.follow?.(smooth01(0, 0.45, k));
    for (const s of stories) {
      const tk = smooth01(0.08 + s.idx * 0.1, 0.52 + s.idx * 0.1, k);
      s.holder.position.y = s.baseY * tk;
      s.prism.userData.follow?.(tk);
    }
    const fk = smooth01(0.75, 1.0, k);
    finial.position.y = 12.45 * fk;
    finial.visible = fk > 0.05;
  };
  g.userData.follow(1);

  H.glowing(g);
  const handle = H.popup(null, null, { node: g, height: 13.8, x, z, yaw: 0.04, scale: MS * 1.24, solid: 3.0, level: true, sight: true });
  H.lamp(x, 3.0, z + 2.4, 1.35, 13);
  H.lamp(x, 5.8, z + 2.0, 1.05, 12);
  return handle;
}

// ---- 9. 闽南红砖古厝 (Minnan Red-Brick Swallowtail House) ----
export function buildMinnanHouse(H, x, z, { yaw = -0.28, seed = 280 } = {}) {
  const print = H.cardOpts(x, z, 1, null, 0.88);
  const g = boxFold({
    w: 5.4, d: 3.4, wallH: 2.8, roofH: 1.75, overhang: 0.52,
    paper: H.paper, seed, print,
    paints: {
      front: paintJiagengFacade({ arches: 3, hasDoor: true }),
      gable: paintJiagengFacade({ arches: 1, hasDoor: false }),
      roof:  paintGlazeRoof({ base: C.minnanBrick, ridge: C.whiteGranite, rows: 5 }),
    },
  });
  g.name = '闽南红砖古厝';

  const swallowCrest = makeCard(swallowtailRoofPts(5.9, 1.1), {
    paper: H.paper, thickness: 0.07, edgeWidth: 0.05, back: 'mirror', folds: ['bottom'],
    seed: seed + 12, pxPerUnit: print.pxPerUnit ?? 44, effects: print.effects ?? 1,
    paint: paintGlazeRoof({ base: C.glazeTile, ridge: C.whiteGranite, rows: 3 }),
  });
  swallowCrest.position.set(0, -0.28, 0);
  g.userData.ridge.add(swallowCrest);

  H.glowing(g);
  const handle = H.popup(null, null, { node: g, height: 5.0, x, z, yaw, scale: MS, level: true, sight: true });
  H.walk.solid(x - Math.sin(yaw) * 0.8 * MS, z - Math.cos(yaw) * 0.8 * MS, 2.3 * MS);
  H.lamp(x, 1.8, z + 1.0, 0.8, 8);
  return handle;
}

// ---- 10. 中华教育岛 · 杏林书院 (Xinglin Classical Academy + Stone Archway) ----
export function buildXinglinAcademy(H, x, z, seed = 310) {
  const print = H.cardOpts(x, z, 1, null, 0.9);
  const g = boxFold({
    w: 7.4, d: 4.0, wallH: 3.3, roofH: 2.15, overhang: 0.65,
    paper: H.paper, seed, print,
    paints: {
      front: paintAcademyWall({ plaque: '杏林书院' }),
      gable: paintAcademyWall({ plaque: null }),
      roof:  paintSlateRoof({ base: C.slateTile, trim: C.goldPlaque, rows: 6 }),
    },
  });
  g.name = '杏林书院';

  H.glowing(g);
  const handle = H.popup(null, null, { node: g, height: 6.0, x, z, yaw: 0.2, scale: MS, level: true, sight: true });
  H.walk.solid(x, z - 1.5 * MS, 3.6 * MS);
  H.lamp(x + 0.4, 2.0, z + 1.2, 1.0, 9);

  // Small classical scholar stone archway in front courtyard (walkable arch opening!)
  const archX = x + 3.8 * MS, archZ = z + 3.6 * MS;
  const archCard = makeCard(
    [[-2.5, 0], [2.5, 0], [2.5, 3.3], [1.6, 3.3], [1.6, 3.9], [-1.6, 3.9], [-1.6, 3.3], [-2.5, 3.3]],
    {
      paper: H.paper, thickness: 0.08, edgeWidth: 0.05, back: 'mirror', folds: ['bottom'],
      seed: seed + 22, pxPerUnit: 38, effects: 1,
      holes: [[[-1.15, 0.08], [1.15, 0.08], [1.15, 2.55], [-1.15, 2.55]]],
      paint: paintGraniteStone({ accent: C.slateTile, trimGold: true, courses: 4 }),
    },
  );
  H.popup(null, null, { node: archCard, height: 4.0, x: archX, z: archZ, yaw: 0.25, scale: MS, level: true });
  H.walk.solid(archX - 1.9 * MS, archZ, 0.5 * MS);
  H.walk.solid(archX + 1.9 * MS, archZ, 0.5 * MS);
  return handle;
}

// ---- 11. 海上月光环 (Iconic Stepped Cut-Out Coastal Moon Ring over Xinglin Bay!) ----
export function buildMoonRing(H, x, z, seed = 340) {
  const g = new THREE.Group();
  g.name = '海上月光环';
  const print = H.cardOpts(x, z, 1, null, 0.95);
  const R_OUT = 4.6, R_IN = 3.25, CY = 4.85;

  const circlePts = (r, cy, n = 44) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      return [Math.cos(a) * r, cy + Math.sin(a) * r];
    });

  // Outer silhouette includes a wide coastal pier-plinth base so the circular ring stands on a flat crease!
  const outerPts = [[-3.1, 0], [3.1, 0]];
  for (let i = 0; i <= 40; i++) {
    const a = -0.35 * Math.PI + (i / 40) * 1.7 * Math.PI;
    outerPts.push([Math.cos(a) * R_OUT, CY + Math.sin(a) * R_OUT]);
  }
  const holePts = circlePts(R_IN, CY, 36);

  const ringPaint = (variant = 0) => (P) => {
    P.gradient(variant === 0 ? '#f4efe2' : '#d8e4e6', '#b8c8cc', 0.5);
    P.felt(0.7);
    // Steel truss lattice pattern around the circular ring
    P.layer((gg) => {
      gg.strokeStyle = variant === 0 ? '#748e98' : '#58727c';
      gg.lineWidth = 0.14;
      for (let i = 0; i < 24; i++) {
        const a0 = (i / 24) * Math.PI * 2;
        const a1 = ((i + 1) / 24) * Math.PI * 2;
        const rMid = (R_OUT + R_IN) * 0.5;
        gg.beginPath();
        gg.moveTo(Math.cos(a0) * (R_IN + 0.15), CY + Math.sin(a0) * (R_IN + 0.15));
        gg.lineTo(Math.cos(a1) * (R_OUT - 0.15), CY + Math.sin(a1) * (R_OUT - 0.15));
        gg.stroke();
        gg.beginPath();
        gg.arc(Math.cos(a0) * rMid, CY + Math.sin(a0) * rMid, 0.12, 0, Math.PI * 2);
        gg.fillStyle = '#e6dec8';
        gg.fill();
      }
    }, '#748e98', { lip: 0.65, depth: 0.65 });

    // Glowing golden-cream inner moon crescent band!
    P.layer((gg) => {
      gg.strokeStyle = C.moonGlow;
      gg.lineWidth = 0.42;
      gg.beginPath();
      gg.arc(0, CY, R_IN + 0.36, 0, Math.PI * 2);
      gg.stroke();
    }, C.moonGlow, { lip: 0.5, depth: 0.5 });

    // Granite base pedestal band
    P.layer((gg) => {
      gg.fillStyle = C.whiteGranite;
      gg.fillRect(-3.2, 0, 6.4, 0.9);
      gg.fillStyle = C.bayShoal;
      gg.fillRect(-3.2, 0, 6.4, 0.25);
    }, C.whiteGranite, { lip: 0.7, depth: 0.7 });

    P.glow((gg) => {
      gg.strokeStyle = '#ffffff';
      gg.lineWidth = 0.65;
      gg.beginPath();
      gg.arc(0, CY, R_IN + 0.42, 0, Math.PI * 2);
      gg.stroke();
    });
    P.innerShade('#445660', { alpha: 0.24, blurPx: 8 });
  };

  // Three stepped cardstock layers (front truss, glowing moon core, rear truss) for lush miniature depth!
  const base = { paper: H.paper, thickness: 0.1, edgeWidth: 0.06, holes: [holePts], back: 'mirror', folds: ['bottom'], glowColor: '#ffe49e', ...print };
  const backRing  = makeCard(outerPts, { ...base, seed: seed + 1, paint: ringPaint(1) });
  const midRing   = makeCard(outerPts, { ...base, seed: seed + 2, paint: ringPaint(0) });
  const frontRing = makeCard(outerPts, { ...base, seed: seed + 3, paint: ringPaint(0) });
  backRing.position.z  = -0.42;
  midRing.position.z   = 0;
  frontRing.position.z = 0.42;
  g.add(backRing, midRing, frontRing);

  H.glowing(g);
  const handle = H.popup(null, null, { node: g, height: 9.6, x, z, yaw: AXIS_ROT, scale: MS * 1.32, level: true, sight: false });
  H.lamp(x, 4.0, z + 2.0, 1.5, 14);
  return handle;
}

// ---- 12. 观月栈桥 (Open Wooden Viewing Jetty Extending Straight Along Ceremonial Axis!) ----
export function buildMoonJetty(H, jetty, seed = 360) {
  const depth = jetty.length;
  const yaw = jetty.yaw ?? 0;
  const print = H.cardOpts(jetty.x, jetty.z - depth / 2, 1, null, 0.72);
  const w = jetty.width, h = jetty.deckH;

  const postsFacePts = [
    [-w / 2, 0], [-w / 2 + 0.35, 0], [-w / 2 + 0.35, h * 0.55],
    [-0.18, h * 0.55], [-0.18, 0], [0.18, 0], [0.18, h * 0.55],
    [w / 2 - 0.35, h * 0.55], [w / 2 - 0.35, 0], [w / 2, 0],
    [w / 2, h], [-w / 2, h],
  ];

  const deck = platform({
    w, d: depth, h, paper: H.paper, seed, print,
    facePts: postsFacePts,
    supportPts: postsFacePts.map(([px, py]) => [px, py - h]),
    paints: {
      face:    paintPlanks({ color: C.cedarDark, count: 3 }),
      support: paintPlanks({ color: C.cedarDark, count: 3 }),
      deck:    paintPlanks({ color: C.cedarWood, count: 14 }),
    },
  });
  deck.name = '观月栈桥';

  const handle = H.popup(null, null, { node: deck, height: h + 1.2, x: jetty.x, z: jetty.z, yaw, level: true, sight: false });
  H.walk.add(deck);

  // Pair of warm wooden pier lanterns standing on the deck end facing the Moon Ring!
  const cs = Math.cos(yaw), sn = Math.sin(yaw);
  for (const sx of [-w * 0.4, w * 0.4]) {
    const post = makeCard(P2.fromDrawing((gg) => {
      const D = P2.draw2;
      D.rect(gg, -0.16, 0, 0.32, 0.2);
      D.rect(gg, -0.09, 0.15, 0.18, 1.65);
      D.rect(gg, -0.24, 1.7, 0.48, 0.52, 0.08);
      D.poly(gg, [[-0.36, 2.18], [0, 2.52], [0.36, 2.18]]);
    }, { w: 0.85, h: 2.6, res: 56, name: 'pier-lantern' }), {
      paper: H.paper, thickness: 0.05, edgeWidth: 0.04, back: 'mirror', folds: ['bottom'],
      seed: seed + (sx > 0 ? 11 : 12), pxPerUnit: 40, effects: 1,
      paint: (P) => {
        P.gradient(C.cedarDark, '#3e2314', 0.5);
        P.felt(0.6);
        P.layer((gg) => {
          gg.fillStyle = C.windowGlow;
          gg.fillRect(-0.16, 1.78, 0.32, 0.36);
        }, C.windowGlow, { lip: 0.4, depth: 0.4 });
        P.glow((gg) => { gg.fillRect(-0.15, 1.78, 0.3, 0.36); });
      },
    });
    H.glowing(post);
    const lz = -(depth - 0.5);
    const wx = jetty.x + sx * cs + lz * sn;
    const wz = jetty.z - sx * sn + lz * cs;
    H.popup(null, null, {
      node: post, height: 2.6, parent: deck.userData.deck,
      x: sx, z: lz, yaw: 0, scale: MS, order: handle.order + 0.35,
      solid: 0.32, wx, wz, base: h,
    });
    H.lamp(wx, h + 1.3, wz, 0.85, 8);
  }
  return handle;
}

// ---- 12b. 天鹅湖纸艺黑白天鹅 (Graceful Floating Black & White Paper Swans) ----
export function buildSwanLakeSwans(H, cx, cz, seed = 860, count = 4) {
  const swanPts = P2.fromDrawing((gg) => {
    const D = P2.draw2;
    D.ell(gg, -0.1, 0.28, 0.68, 0.3);
    D.poly(gg, [[-0.78, 0.32], [-0.45, 0.65], [-0.2, 0.38]]);
    D.rect(gg, 0.32, 0.36, 0.22, 0.66, 0.08);
    D.ell(gg, 0.48, 1.0, 0.22, 0.16);
    D.poly(gg, [[0.64, 1.04], [0.92, 0.94], [0.62, 0.9]]);
  }, { w: 2.0, h: 1.3, res: 56, name: 'paper-swan' });
  const swanPaint = (black = false) => (P) => {
    P.gradient(black ? '#48403c' : '#fbf6ea', black ? '#2a2422' : '#e6decb', 0.5);
    P.felt(0.7);
    P.layer((gg) => {
      gg.fillStyle = black ? '#38302c' : '#ece3d0';
      gg.beginPath(); gg.ellipse(-0.18, 0.36, 0.42, 0.18, 0.15, 0, Math.PI * 2); gg.fill();
      gg.fillStyle = black ? C.flameRed : C.glazeTile;
      gg.fillRect(0.62, 0.88, 0.3, 0.16);
    }, black ? '#38302c' : '#ece3d0', { lip: 0.6, depth: 0.6 });
    P.innerShade('#2a2018', { alpha: 0.24, blurPx: 4 });
  };
  const allSpots = [
    [cx - 1.4, cz - 1.6, 0.3, false],
    [cx + 1.2, cz + 0.7, -0.45, true],
    [cx - 0.9, cz + 2.1, 0.55, false],
    [cx + 1.1, cz - 2.1, -0.2, true],
    [cx - 2.1, cz + 0.3, 0.15, true],
    [cx + 0.2, cz - 0.5, -0.35, false],
    [cx + 2.0, cz + 1.9, 0.4, false],
  ];
  const swans = allSpots.slice(0, count).map(([sx, sz, yaw, isBlack], i) => {
    const h = H.popup(swanPts, swanPaint(isBlack), { x: sx, z: sz, yaw, scale: 0.98 * MS, res: 0.76, sway: 0 });
    h.group.traverse((o) => { if (o.isMesh) o.castShadow = false; });
    return { h, phase: i * 1.6 };
  });
  H.onStep((t) => {
    for (const s of swans) {
      s.h.group.rotation.z = Math.sin(t * 1.4 + s.phase) * 0.05;
      s.h.group.position.y = 0.03 + Math.sin(t * 1.8 + s.phase) * 0.035;
    }
  });
}

// ---- 12c. 天鹅咖啡馆 (Cozy Waterfront Swan Café with Striped Awning & Outdoor Patio!) ----
export function buildSwanCafe(H, x, z, seed = 875) {
  const print = H.cardOpts(x, z, 1, null, 0.74);
  const g = boxFold({
    w: 5.6, d: 3.4, wallH: 3.0, roofH: 1.75, overhang: 0.55,
    paper: H.paper, seed, print,
    paints: {
      front: paintSwanCafe({ plaque: '天鹅湖咖啡馆' }),
      gable: paintSwanCafe({ plaque: null }),
      roof:  paintSlateRoof({ base: '#4a6b5d', trim: '#f4ecdc', rows: 5 }),
    },
  });
  g.name = '天鹅咖啡馆';
  H.glowing(g);
  const handle = H.popup(null, null, { node: g, height: 5.2, x, z, yaw: -0.22, scale: MS, level: true, sight: true });
  H.walk.solid(x - Math.sin(-0.22) * 0.6 * MS, z - Math.cos(-0.22) * 0.6 * MS, 2.3 * MS);
  H.lamp(x, 1.8, z + 1.4, 0.95, 9);

  // Pair of cute café patio parasols in front!
  const umbPts = P2.fromDrawing((gg) => {
    const D = P2.draw2;
    D.rect(gg, -0.09, 0, 0.18, 1.9);
    D.poly(gg, [[-1.35, 1.78], [1.35, 1.78], [0.95, 2.32], [0, 2.55], [-0.95, 2.32]]);
    D.rect(gg, -0.45, 0, 0.9, 0.14, 0.04);
  }, { w: 3.0, h: 2.8, res: 56, name: 'cafe-parasol' });
  const umbPaint = (P) => {
    P.gradient('#fbf4e4', '#e4d6ba', 0.5); P.felt(0.7);
    P.layer((gg) => {
      gg.fillStyle = C.cedarWood; gg.fillRect(-0.09, 0, 0.18, 1.85);
      for (let i = -2; i <= 2; i++) {
        gg.fillStyle = i % 2 === 0 ? C.minnanBrick : '#fbf4e4';
        gg.fillRect(i * 0.54 - 0.27, 1.75, 0.54, 0.85);
      }
    }, C.minnanBrick, { lip: 0.7, depth: 0.7 });
  };
  for (const [ox, oz] of [[-1.8, 1.9], [1.7, 1.6]]) {
    H.popup(umbPts, umbPaint, { x: x + ox, z: z + oz, cross: true, scale: 0.85 * MS, solid: 0.35, res: 0.72 });
  }
  return handle;
}

// ---- 13. 跨岛白石拱桥 (Walkable Open Xiamen White-Granite / Timber Arch Bridge) ----
export function buildStoneArchBridge(H, b, seed = 400) {
  const g = new THREE.Group();
  g.name = b.name;
  const span = b.span, width = b.width, hs = span / 2, hw = width / 2;
  const D2R = Math.PI / 180;
  const A1 = 14 * D2R, A2 = 4.5 * D2R, rampShare = 0.54;
  const L1 = (rampShare * hs) / Math.cos(A1);
  const z1 = hs - L1 * Math.cos(A1);
  const h1 = L1 * Math.sin(A1);
  const L2 = z1 / Math.cos(A2) + 0.08;
  const deckH = (u) => {
    u = Math.abs(u);
    return u >= hs ? 0 : u >= z1 ? (hs - u) * Math.tan(A1) : h1 + (z1 - u) * Math.tan(A2);
  };

  const print = H.cardOpts(b.x, b.z, 1, null, 0.68);
  const isWood = b.style === 'wood';
  const deckCol = isWood ? C.cedarWood : C.granitePath;
  const sideCol = isWood ? C.cedarWood : C.whiteGranite;
  const base = { paper: H.paper, thickness: 0.08, edgeWidth: 0.06, pxPerUnit: print.pxPerUnit ?? 32, effects: print.effects ?? 1 };

  // Walkable ramps & crown deck panels (hinged on banks, folding flat on water)
  const ramps = [];
  for (const s of [1, -1]) {
    const F = new THREE.Group();
    F.position.set(0, 0.015, s * hs);
    F.rotation.y = s > 0 ? 0 : Math.PI;
    const rp = new THREE.Group();
    F.add(rp);
    rp.add(makeCard(P2.shape.rect(width, L1), {
      ...base, seed: seed + (s > 0 ? 1 : 2), back: 'kraft', folds: ['bottom', 'top'],
      paint: paintPlanks({ color: deckCol, count: Math.max(4, Math.round(L1 / 0.55)) }),
    }));
    const cp = new THREE.Group();
    cp.position.set(0, L1, 0.05);
    rp.add(cp);
    cp.add(makeCard(P2.shape.rect(width, L2), {
      ...base, seed: seed + (s > 0 ? 3 : 4), back: 'kraft', folds: ['bottom'],
      paint: paintPlanks({ color: deckCol, count: Math.max(3, Math.round(L2 / 0.55)) }),
    }));
    g.add(F);
    ramps.push({ rp, cp });
  }

  // Leaning arched Xiamen granite side parapets (with real semi-circular arch cutout!)
  const sideOutline = (railH) => {
    const ext = hs * 1.04;
    const aw = hs * 0.56, ah = Math.max(0.2, deckH(0) * 0.72);
    const pts = [[-ext, 0], [-aw, 0]];
    for (let i = 1; i < 16; i++) {
      const a = Math.PI - (Math.PI * i) / 16;
      pts.push([Math.cos(a) * aw, Math.sin(a) * ah]);
    }
    pts.push([aw, 0], [ext, 0]);
    for (let i = 0; i <= 24; i++) {
      const x = ext - (2 * ext * i) / 24;
      pts.push([x, deckH(x) + railH * (Math.abs(x) > hs ? 0.85 : 1)]);
    }
    return pts;
  };

  const paintBridgeSide = (P) => {
    const { box } = P;
    P.gradient(P2.shade(sideCol, 0.08), P2.shade(sideCol, -0.1), 0.5);
    P.felt(0.8);
    P.marks('brick', { color: P2.shade(sideCol, -0.32), alpha: 0.42, size: 0.065 });
    // Carved stone parapet coping along the curved deck top
    P.layer((gg) => {
      gg.fillStyle = isWood ? C.minnanBrick : P2.shade(C.whiteGranite, 0.08);
      gg.beginPath();
      for (let i = 0; i <= 32; i++) {
        const x = box.x0 + (box.w * i) / 32;
        const y = deckH(x) + 0.14;
        if (i === 0) gg.moveTo(x, y); else gg.lineTo(x, y);
      }
      gg.lineTo(box.x1 + 0.1, box.y1 + 0.1);
      gg.lineTo(box.x0 - 0.1, box.y1 + 0.1);
      gg.closePath();
      gg.fill();
      // Balustrade rhythm posts
      gg.fillStyle = isWood ? C.cedarDark : C.graniteShade;
      for (let i = 1; i < 8; i++) {
        const px = box.x0 + (box.w * i) / 8;
        gg.fillRect(px - 0.09, deckH(px) + 0.2, 0.18, 0.88);
      }
    }, sideCol, { lip: 0.8, depth: 0.8 });
    P.innerShade(C.ink, { alpha: 0.28, blurPx: 8 });
  };

  const sideCards = [];
  for (const sg of [1, -1]) {
    for (const outer of [false, true]) {
      const F = new THREE.Group();
      F.position.set(sg * (hw + 0.09 + (outer ? 0.26 : 0)), 0, 0);
      F.rotation.y = sg > 0 ? -Math.PI / 2 : Math.PI / 2;
      const pv = new THREE.Group();
      F.add(pv);
      const card = makeCard(sideOutline(outer ? 0.44 : 0.72), {
        ...base, seed: seed + 10 + (sg > 0 ? 0 : 4) + (outer ? 2 : 0),
        back: 'mirror', folds: ['bottom'], paint: paintBridgeSide,
      });
      if (outer) for (const m of card.material) m.color.multiplyScalar(0.84);
      pv.add(card);
      g.add(F);
      sideCards.push(pv);
    }
  }

  g.userData.follow = (p) => {
    const kr = smooth01(0, 0.6, p ?? 1);
    const ks = smooth01(0.35, 1.0, p ?? 1);
    for (const { rp, cp } of ramps) {
      rp.rotation.x = -Math.PI / 2 + A1 * kr;
      cp.rotation.x = -(A1 - A2) * kr;
    }
    for (const pv of sideCards) {
      pv.rotation.x = -Math.PI / 2 + 0.01 + (Math.PI / 2 - 0.01 - 18 * D2R) * ks;
    }
  };
  g.userData.follow(1);

  const EDGE = 0.55;
  g.userData.walk = {
    heightAt: (x, z) => (Math.abs(x) <= hw - 0.08 && Math.abs(z) <= hs + EDGE ? deckH(z) + 0.08 : null),
    halfSpan: hs, halfWidth: hw, deckH,
  };

  const handle = H.popup(null, null, { node: g, height: 3.0, x: b.x, z: b.z, yaw: b.yaw, self: true, sight: false });
  H.walk.add(g);
  H.lamp(b.x, deckH(0) + 1.8, b.z, 0.75, 10);
  return handle;
}

// ---- 14. Interactive Diegetic Landmark Stamp Lantern Post ----
let _stampLanternPts = null;
export function buildStampLantern(H, lm, seed = 500) {
  if (!_stampLanternPts) {
    _stampLanternPts = P2.fromDrawing((gg) => {
      const D = P2.draw2;
      D.rect(gg, -0.32, 0, 0.64, 0.24, 0.06);
      D.rect(gg, -0.11, 0.2, 0.22, 1.85);
      D.rect(gg, -0.44, 1.92, 0.88, 0.86, 0.14);
      D.poly(gg, [[-0.64, 2.7], [0, 3.18], [0.64, 2.7]]);
    }, { w: 1.4, h: 3.3, res: 64, name: 'stamp-lantern-shared' });
  }
  const pts = _stampLanternPts;

  const paint = (P) => {
    P.gradient(C.cedarWood, C.cedarDark, 0.5);
    P.felt(0.7);
    // Warm paper lantern body (unlit amber paper -> glows vividly when discovered!)
    P.layer((gg) => {
      gg.fillStyle = '#c49654';
      gg.fillRect(-0.34, 2.02, 0.68, 0.66);
      gg.fillStyle = C.glazeTile;
      gg.beginPath();
      gg.moveTo(-0.62, 2.7);
      gg.lineTo(0, 3.16);
      gg.lineTo(0.62, 2.7);
      gg.closePath();
      gg.fill();
    }, '#c49654', { lip: 0.65, depth: 0.7 });
    // Mini crimson stamp emblem inside the lantern pane
    P.draw((gg) => {
      gg.save();
      gg.translate(0, 2.35);
      gg.scale(1, -1);
      gg.fillStyle = '#8a221c';
      gg.font = '700 0.28px "Songti SC","Noto Serif SC",Georgia,serif';
      gg.textAlign = 'center';
      gg.textBaseline = 'middle';
      gg.fillText(lm.stamp, 0, 0);
      gg.restore();
    });
    P.glow((gg) => { gg.fillRect(-0.32, 2.04, 0.64, 0.62); });
    P.innerShade(C.ink, { alpha: 0.28, blurPx: 5 });
  };

  const handle = H.popup(pts, paint, {
    x: lm.postX, z: lm.postZ, cross: 'half', scale: MS, solid: 0.42, res: 0.85,
  });
  // Start dimly lit; catches warm bright glow when 黄未宝 discovers this landmark!
  const setters = [];
  handle.group.traverse((o) => {
    if (o.userData.setGlow) {
      o.userData.setGlow(0.2);
      setters.push(o.userData.setGlow);
    }
  });
  return {
    handle,
    lit: false,
    catchT: -1,
    setGlow: (v) => { for (const fn of setters) fn(v); },
  };
}

// ---- 15. 北方园区 · 沈阳园 (Northern Imperial Crimson-Wall Golden-Tile Pavilion) ----
export function buildNorthernPavilion(H, x, z, seed = 600) {
  const print = H.cardOpts(x, z, 1, null, 0.72);
  const g = boxFold({
    w: 5.6, d: 3.4, wallH: 3.0, roofH: 1.9, overhang: 0.62,
    paper: H.paper, seed, print,
    paints: {
      front: paintNorthernPalace({ plaque: '沈阳园' }),
      gable: paintNorthernPalace({ plaque: null }),
      roof:  paintGlazeRoof({ base: C.royalGold, ridge: '#f7dc7a', rows: 5 }),
    },
  });
  g.name = '北方园区沈阳园';
  const crest = makeCard(swallowtailRoofPts(5.2, 1.15), {
    paper: H.paper, thickness: 0.07, edgeWidth: 0.05, back: 'mirror', folds: ['bottom'],
    seed: seed + 11, pxPerUnit: print.pxPerUnit ?? 34, effects: print.effects ?? 1,
    paint: paintGlazeRoof({ base: '#e8b642', ridge: '#fff0b2', rows: 3 }),
  });
  crest.position.set(0, -0.25, 0);
  g.userData.ridge.add(crest);

  H.glowing(g);
  const handle = H.popup(null, null, { node: g, height: 5.4, x, z, yaw: -0.18, scale: MS, level: true, sight: true });
  H.walk.solid(x, z - 1.3 * MS, 2.5 * MS);
  H.lamp(x, 1.8, z + 1.0, 0.85, 8);
  return handle;
}

// ---- 16. 岭南园 · 东码头 (Cantonese Wok-Ear Courtyard + Walkable East Wooden Pier) ----
export function buildLingnanGarden(H, x, z, pier, seed = 630) {
  const print = H.cardOpts(x, z, 1, null, 0.72);
  const g = boxFold({
    w: 5.8, d: 3.5, wallH: 3.0, roofH: 1.75, overhang: 0.52,
    paper: H.paper, seed, print,
    paints: {
      front: paintLingnanWall({ windows: 3 }),
      gable: paintLingnanWall({ windows: 1 }),
      roof:  paintSlateRoof({ base: C.lingnanJade, trim: C.whiteGranite, rows: 5 }),
    },
  });
  g.name = '岭南园';

  // Characteristic Cantonese rounded "wok-ear" (镬耳山墙) gable ears on the ridge!
  const wokEarPts = P2.fromDrawing((gg) => {
    const D = P2.draw2;
    D.rect(gg, -2.7, 0, 5.4, 0.6, 0.06);
    D.ell(gg, -2.2, 0.78, 0.56, 0.52);
    D.ell(gg, 2.2, 0.78, 0.56, 0.52);
    D.rect(gg, -1.6, 0.35, 3.2, 0.35, 0.05);
  }, { w: 6.0, h: 1.5, res: 56, name: 'wok-ear' });
  const ear = makeCard(wokEarPts, {
    paper: H.paper, thickness: 0.06, edgeWidth: 0.05, back: 'mirror', folds: ['bottom'],
    seed: seed + 9, pxPerUnit: 36, effects: 1,
    paint: (P) => {
      P.gradient('#ece4d4', '#cfc5b2', 0.5); P.felt(0.7);
      P.layer((gg) => { gg.fillStyle = C.lingnanJade; gg.fillRect(P.box.x0, P.box.y1 - 0.24, P.box.w, 0.24); }, C.lingnanJade, { lip: 0.6, depth: 0.6 });
    },
  });
  ear.position.set(0, -0.35, 0);
  g.userData.ridge.add(ear);

  H.glowing(g);
  const handle = H.popup(null, null, { node: g, height: 5.2, x, z, yaw: -0.26, scale: MS, level: true, sight: true });
  H.walk.solid(x, z - 1.3 * MS, 2.6 * MS);
  H.lamp(x, 1.8, z + 1.0, 0.85, 8);

  // Walkable Open East Pier (东码头亲水木栈桥 extending east over Xinglin Bay!)
  const depth = pier.xEnd - pier.xStart;
  const w = pier.width, h = pier.deckH;
  const postsFacePts = [
    [-w / 2, 0], [-w / 2 + 0.4, 0], [-w / 2 + 0.4, h * 0.55],
    [-0.2, h * 0.55], [-0.2, 0], [0.2, 0], [0.2, h * 0.55],
    [w / 2 - 0.4, h * 0.55], [w / 2 - 0.4, 0], [w / 2, 0],
    [w / 2, h], [-w / 2, h],
  ];
  const deck = platform({
    w, d: depth, h, paper: H.paper, seed: seed + 20, print: H.cardOpts(pier.xStart + depth / 2, pier.z, 1, null, 0.72),
    facePts: postsFacePts,
    supportPts: postsFacePts.map(([px, py]) => [px, py - h]),
    paints: {
      face:    paintPlanks({ color: C.cedarDark, count: 3 }),
      support: paintPlanks({ color: C.cedarDark, count: 3 }),
      deck:    paintPlanks({ color: C.cedarWood, count: 12 }),
    },
  });
  deck.name = '东码头栈桥';
  // yaw = -Math.PI/2 makes local -z point along +x (east out over the bay!)
  H.popup(null, null, { node: deck, height: h + 1.0, x: pier.xStart, z: pier.z, yaw: -Math.PI / 2, level: true, sight: false });
  H.walk.add(deck);
  return handle;
}

// ---- 17. 海洋岛 · 滨海沙滩遮阳伞组 (Ocean Island Striped Beach Parasols) ----
export function buildBeachCove(H, x, z, seed = 660) {
  const parasols = [[x, z, 1.0, C.flameRed], [x + 2.5, z + 0.8, 0.88, '#4a8ea8'], [x - 2.2, z + 1.1, 0.85, C.marigold]];
  const umbPts = P2.fromDrawing((gg) => {
    const D = P2.draw2;
    D.rect(gg, -0.1, 0, 0.2, 2.1);
    D.poly(gg, [[-1.55, 1.95], [1.55, 1.95], [1.15, 2.55], [0, 2.85], [-1.15, 2.55]]);
    D.rect(gg, -0.5, 0, 1.0, 0.16, 0.05);
  }, { w: 3.4, h: 3.1, res: 56, name: 'beach-umbrella' });

  parasols.forEach(([px, pz, sc, col], idx) => {
    const paint = (P) => {
      P.gradient('#f5ecd6', '#e2d4b4', 0.5); P.felt(0.7);
      P.layer((gg) => {
        gg.fillStyle = C.cedarWood; gg.fillRect(-0.1, 0, 0.2, 2.05);
        for (let i = -2; i <= 2; i++) {
          gg.fillStyle = i % 2 === 0 ? col : '#f7f0de';
          gg.fillRect(i * 0.62 - 0.31, 1.92, 0.62, 0.95);
        }
      }, col, { lip: 0.75, depth: 0.75 });
      P.innerShade(C.ink, { alpha: 0.26, blurPx: 5 });
    };
    H.popup(umbPts, paint, { x: px, z: pz, cross: true, scale: sc * MS, solid: 0.45, res: 0.75 });
  });
}

// ---- 18. 教育岛 · 圣贤广场与名人雕像群 (Education Island Scholar Archway & Statues) ----
export function buildEduSquare(H, x, z, seed = 690) {
  // Walkable stone archway "名校展区"
  const archCard = makeCard(
    [[-2.9, 0], [2.9, 0], [2.9, 3.6], [1.8, 3.6], [1.8, 4.35], [-1.8, 4.35], [-1.8, 3.6], [-2.9, 3.6]],
    {
      paper: H.paper, thickness: 0.08, edgeWidth: 0.05, back: 'mirror', folds: ['bottom'],
      seed, pxPerUnit: 38, effects: 1,
      holes: [[[-1.35, 0.08], [1.35, 0.08], [1.35, 2.75], [-1.35, 2.75]]],
      paint: (P) => {
        paintGraniteStone({ accent: C.slateTile, trimGold: true, courses: 4 })(P);
        P.layer((gg) => {
          gg.fillStyle = '#243848'; gg.fillRect(-1.4, 3.45, 2.8, 0.68);
          gg.strokeStyle = C.goldPlaque; gg.lineWidth = 0.06; gg.strokeRect(-1.34, 3.51, 2.68, 0.56);
        }, '#243848', { lip: 0.6, depth: 0.7 });
        P.draw((gg) => {
          gg.save(); gg.translate(0, 3.79); gg.scale(1, -1);
          gg.fillStyle = '#ffdf88'; gg.font = '700 0.36px "Songti SC","Noto Serif SC",Georgia,serif';
          gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText('名校展区', 0, 0);
          gg.restore();
        });
      },
    },
  );
  H.popup(null, null, { node: archCard, height: 4.4, x, z, yaw: 0.12, scale: MS, level: true });
  H.walk.solid(x - 2.2 * MS, z, 0.5 * MS);
  H.walk.solid(x + 2.2 * MS, z, 0.5 * MS);

  // Grand Scholar Statues Ensemble (圣贤广场 7 尊先贤纸艺雕像群: 孔子/老子中央高台 + 6 尊两翼先贤雕像!)
  const statuePts = P2.fromDrawing((gg) => {
    const D = P2.draw2;
    D.rect(gg, -0.62, 0, 1.24, 0.98, 0.06);
    D.poly(gg, [[-0.5, 0.94], [0.5, 0.94], [0.38, 2.22], [-0.38, 2.22]]);
    D.ell(gg, 0, 2.52, 0.3, 0.32);
    D.rect(gg, -0.22, 2.74, 0.44, 0.2, 0.06); // classical scholar crown hat (儒冠)
  }, { w: 1.5, h: 3.1, res: 56, name: 'scholar-statue' });

  const statuePaint = (bronze = false) => (P) => {
    P.gradient(bronze ? '#8e846c' : '#dfd6c4', bronze ? '#5a5240' : '#b2a690', 0.5); P.felt(0.78);
    P.layer((gg) => {
      gg.fillStyle = C.whiteGranite; gg.fillRect(-0.58, 0.04, 1.16, 0.88);
      gg.fillStyle = C.goldPlaque; gg.fillRect(-0.36, 0.36, 0.72, 0.24);
      gg.fillStyle = bronze ? '#6b624c' : '#8a806e'; gg.fillRect(-0.38, 0.98, 0.76, 1.2);
      gg.fillStyle = bronze ? '#a69878' : '#f2e8d4';
      gg.beginPath(); gg.arc(0, 2.52, 0.24, 0, Math.PI * 2); gg.fill();
      gg.fillStyle = C.slateTile; gg.fillRect(-0.22, 2.74, 0.44, 0.2);
    }, bronze ? '#6b624c' : '#8a806e', { lip: 0.72, depth: 0.72 });
    P.innerShade(C.ink, { alpha: 0.32, blurPx: 6 });
  };
  const matBronze = H.printed(statuePts, statuePaint(true), { res: 0.72, cross: false });
  const matStone  = H.printed(statuePts, statuePaint(false), { res: 0.72, cross: false });

  // Central taller Sage Monument + 6 flanking Scholar Statues in a ceremonial semicircle!
  const ensemble = [
    [0, -3.4, 1.38, true],
    [-2.5, -2.9, 1.04, false], [2.5, -2.9, 1.04, false],
    [-4.5, -1.7, 0.98, true],  [4.5, -1.7, 0.98, true],
    [-5.6, -0.2, 0.94, false], [5.6, -0.2, 0.94, false],
  ];
  for (const [ox, oz, sc, isBronze] of ensemble) {
    H.popup(statuePts, null, {
      materials: isBronze ? matBronze : matStone,
      x: x + ox * MS, z: z + oz * MS,
      cross: 'half', scale: MS * sc, solid: 0.48, res: 0.72,
    });
  }
}

// ---- 19. 教育岛 · 儿童乐园 (Colorful Shade Canopy + Dual Slide + Swinging Swings + Rocking Seesaw + Sandcastle!) ----
export function buildKidsPark(H, x, z, seed = 720) {
  const print = H.cardOpts(x, z, 1, null, 0.65);
  // 1) 8-sided Striped Carnival Shade Canopy
  const tent = prismFold(P2.shape.ngon(8, 2.1), {
    h: 2.2, roof: 'pyramid', roofH: 1.85, center: true,
    paper: H.paper, seed, print,
    paints: {
      wall: (P) => {
        P.gradient('#f6ecd6', '#e4d5b6', 0.5); P.felt(0.7);
        P.layer((gg) => {
          gg.fillStyle = C.cedarWood;
          gg.fillRect(P.box.x0, P.box.y0, P.box.w * 0.16, P.box.h);
          gg.fillRect(P.box.x1 - P.box.w * 0.16, P.box.y0, P.box.w * 0.16, P.box.h);
          gg.fillStyle = C.marigold;
          gg.fillRect(P.box.x0, P.box.y0, P.box.w, P.box.h * 0.24);
        }, C.cedarWood, { lip: 0.65, depth: 0.65 });
      },
      roof: paintKidsCanopy(),
    },
  });
  tent.name = '儿童乐园';
  const handle = H.popup(null, null, { node: tent, height: 4.2, x, z, scale: MS, solid: 2.2, level: true });

  // 2) Grand Dual-Chute Playground Slide Tower (大型滑梯塔!)
  const slidePts = P2.fromDrawing((gg) => {
    const D = P2.draw2;
    D.rect(gg, -1.5, 0, 1.35, 2.35, 0.08);
    D.poly(gg, [[-1.75, 2.25], [-0.82, 3.05], [0.1, 2.25]]);
    D.poly(gg, [[-0.25, 2.1], [2.15, 0.2], [2.15, 0], [-0.25, 1.65]]);
    D.poly(gg, [[-1.4, 1.45], [-2.55, 0.18], [-2.55, 0], [-1.4, 1.08]]);
  }, { w: 5.2, h: 3.3, res: 56, name: 'kids-dual-slide' });
  H.popup(slidePts, (P) => {
    P.gradient(C.marigold, '#c98428', 0.5); P.felt(0.7);
    P.layer((gg) => {
      gg.fillStyle = C.flameRed; gg.fillRect(-1.75, 2.2, 1.9, 0.88);
      gg.fillStyle = '#5a94b4'; gg.fillRect(-0.25, 0, 2.45, 2.15);
      gg.fillStyle = '#e05842'; gg.fillRect(-2.6, 0, 1.25, 1.5);
      gg.fillStyle = C.cedarWood; gg.fillRect(-1.45, 0, 1.25, 2.25);
    }, C.flameRed, { lip: 0.72, depth: 0.72 });
    P.innerShade(C.ink, { alpha: 0.28, blurPx: 6 });
  }, { x: x + 2.8, z: z + 0.6, cross: 'half', scale: MS * 1.05, solid: 1.05, res: 0.72 });

  // 3) Open A-Frame Wooden Swing Set with Gently Swinging Paper Swings (纸艺秋千架!)
  const swingFramePts = P2.fromDrawing((gg) => {
    const D = P2.draw2;
    D.rect(gg, -1.9, 0, 0.28, 2.55, 0.05);
    D.rect(gg, 1.62, 0, 0.28, 2.55, 0.05);
    D.rect(gg, -2.05, 2.38, 4.1, 0.28, 0.06);
  }, { w: 4.4, h: 2.85, res: 56, name: 'kids-swing-frame' });
  const swingG = new THREE.Group();
  const base = { paper: H.paper, thickness: 0.06, edgeWidth: 0.045, back: 'mirror', folds: ['bottom'], pxPerUnit: 36, effects: 1 };
  const frameCard = makeCard(swingFramePts, {
    ...base, seed: seed + 15,
    holes: [[[-1.58, 0.08], [1.58, 0.08], [1.58, 2.32], [-1.58, 2.32]]],
    paint: (P) => { P.gradient(C.cedarWood, C.cedarDark, 0.5); P.felt(0.75); P.innerShade(C.ink, { alpha: 0.28, blurPx: 5 }); },
  });
  swingG.add(frameCard);
  const swingSeats = [-0.75, 0.75].map((sx, i) => {
    const piv = new THREE.Group();
    piv.position.set(sx, 2.42, 0.04);
    const seatCard = makeCard([[-0.35, -1.75], [0.35, -1.75], [0.35, -1.52], [0.22, -1.52], [0.22, 0], [-0.22, 0], [-0.22, -1.52], [-0.35, -1.52]], {
      ...base, seed: seed + 20 + i, folds: [],
      paint: (P) => {
        P.gradient('#f3e7ce', '#d8c8a8', 0.5); P.felt(0.6);
        P.layer((gg) => {
          gg.fillStyle = i === 0 ? C.flameRed : '#5a94b4';
          gg.fillRect(-0.36, -1.76, 0.72, 0.26);
        }, C.flameRed, { lip: 0.5, depth: 0.5 });
      },
    });
    piv.add(seatCard);
    swingG.add(piv);
    return piv;
  });
  H.popup(null, null, { node: swingG, height: 2.8, x: x - 2.6, z: z + 1.2, yaw: 0.25, scale: MS, solid: 0.9, level: true });
  H.onStep((t) => {
    swingSeats[0].rotation.x = Math.sin(t * 2.2) * 0.28;
    swingSeats[1].rotation.x = Math.sin(t * 2.2 + 1.6) * 0.24;
  });

  // 4) Playfully Rocking Seesaw (跷跷板!)
  const seesawG = new THREE.Group();
  const baseFulcrum = makeCard([[-0.5, 0], [0.5, 0], [0.15, 0.65], [-0.15, 0.65]], {
    ...base, seed: seed + 30,
    paint: (P) => { P.gradient(C.cedarWood, C.cedarDark, 0.5); P.felt(0.7); },
  });
  const beamPiv = new THREE.Group();
  beamPiv.position.set(0, 0.58, 0.08);
  const beamCard = makeCard([[-1.75, -0.14], [1.75, -0.14], [1.75, 0.28], [1.35, 0.28], [1.35, 0.14], [-1.35, 0.14], [-1.35, 0.28], [-1.75, 0.28]], {
    ...base, seed: seed + 31, folds: [],
    paint: (P) => {
      P.gradient(C.marigold, '#d49028', 0.5); P.felt(0.7);
      P.layer((gg) => {
        gg.fillStyle = C.flameRed; gg.fillRect(-1.76, -0.14, 0.6, 0.42);
        gg.fillStyle = '#5a94b4'; gg.fillRect(1.16, -0.14, 0.6, 0.42);
      }, C.flameRed, { lip: 0.6, depth: 0.6 });
    },
  });
  beamPiv.add(beamCard);
  seesawG.add(baseFulcrum, beamPiv);
  H.popup(null, null, { node: seesawG, height: 1.4, x: x + 0.6, z: z + 2.6, yaw: -0.18, scale: MS, solid: 0.7, level: true });
  H.onStep((t) => { beamPiv.rotation.z = Math.sin(t * 1.9) * 0.2; });

  // 5) Golden Sandpit Sandcastle & Beach Bucket (沙地小沙堡!)
  const castlePts = P2.fromDrawing((gg) => {
    const D = P2.draw2;
    D.rect(gg, -1.15, 0, 2.3, 0.85, 0.08);
    D.rect(gg, -1.05, 0.72, 0.58, 0.65, 0.06);
    D.rect(gg, 0.47, 0.72, 0.58, 0.65, 0.06);
    D.rect(gg, -0.36, 0.72, 0.72, 0.92, 0.06);
    D.poly(gg, [[-0.42, 1.58], [0, 2.02], [0.42, 1.58]]);
    D.rect(gg, 1.02, 0, 0.6, 0.6, 0.08);
  }, { w: 4.0, h: 2.3, res: 56, name: 'sandcastle' });
  const sc = H.popup(castlePts, (P) => {
    P.gradient('#f2deae', '#d4b474', 0.5); P.felt(0.85);
    P.layer((gg) => {
      gg.fillStyle = C.flameRed; gg.fillRect(-0.4, 1.56, 0.8, 0.46);
      gg.fillStyle = '#5a94b4'; gg.fillRect(1.24, 0, 0.58, 0.62);
      gg.fillStyle = '#7a5c32'; gg.fillRect(-0.18, 0.05, 0.36, 0.5);
    }, C.flameRed, { lip: 0.65, depth: 0.65 });
    P.innerShade(C.ink, { alpha: 0.25, blurPx: 5 });
  }, { x: x - 0.8, z: z - 2.2, cross: 'half', scale: MS * 0.9, solid: 0.65, res: 0.72 });
  sc.group.traverse((o) => { if (o.isMesh) o.castShadow = false; });

  return handle;
}

// ---- 20. D岛 · 生态湿地观鸟亭 (Hexagonal Reed-Thatch Birdwatching Pavilion) ----
export function buildWetlandPavilion(H, x, z, seed = 750) {
  const print = H.cardOpts(x, z, 1, null, 0.68);
  const g = prismFold(P2.shape.ngon(6, 2.35), {
    h: 3.1, roof: 'pyramid', roofH: 2.15, center: true,
    paper: H.paper, seed, print,
    paints: {
      wall: paintTangBathhouse(),
      roof: paintWetlandThatch(),
    },
  });
  g.name = '生态湿地观鸟亭';
  H.glowing(g);
  const handle = H.popup(null, null, { node: g, height: 5.4, x, z, scale: MS, solid: 2.55, level: true, sight: true });
  H.lamp(x + 0.8, 1.8, z + 1.2, 0.9, 9);
  return handle;
}

// ---- 21. 北岸圆月广场观月亭 (Scenic North Shore Moon-Viewing Pavilion Facing Moon Ring) ----
export function buildMoonNorthPlaza(H, x, z, seed = 780) {
  const print = H.cardOpts(x, z, 1, null, 0.65);
  const g = boxFold({
    w: 6.2, d: 3.2, wallH: 2.8, roofH: 1.7, overhang: 0.55,
    paper: H.paper, seed, print,
    paints: {
      front: paintJiagengFacade({ arches: 3, plaque: '圆月广场', hasDoor: true }),
      gable: paintGraniteStone({ accent: C.glazeTile, courses: 4 }),
      roof:  paintGlazeRoof({ base: C.glazeTile, ridge: C.goldPlaque, rows: 5 }),
    },
  });
  g.name = '北岸圆月广场';
  H.glowing(g);
  H.popup(null, null, { node: g, height: 4.8, x, z, yaw: 0, scale: MS, level: true, sight: false });
  H.lamp(x, 1.8, z + 1.2, 1.0, 10);
}

// ---- 22. 沙生植物馆 · 白色穹顶温室 (7-Slice White Glass Conservatory Dome + Saguaro Cacti!) ----
export function buildSucculentDome(H, x, z, seed = 880) {
  const handles = H.dome(x, z, {
    r: 4.2 * MS, h: 3.6 * MS, n: 7,
    paint: Array.from({ length: 7 }, (_, i) => paintConservatoryDome(i)),
    yaw: 0.15, res: 0.68, solid: 2.3,
  });
  for (const h of handles) H.glowing(h.group);
  H.lamp(x, 2.0, z + 1.6, 1.1, 10);

  // Flanking sculptural slotted-cross Saguaro Cacti!
  const cactusPts = P2.fromDrawing((gg) => {
    const D = P2.draw2;
    D.rect(gg, -0.35, 0, 0.7, 3.2, 0.32);
    D.rect(gg, -1.15, 1.35, 0.9, 0.44, 0.2);
    D.rect(gg, -1.15, 1.35, 0.44, 1.15, 0.2);
    D.rect(gg, 0.25, 1.65, 0.9, 0.44, 0.2);
    D.rect(gg, 0.71, 1.65, 0.44, 1.1, 0.2);
  }, { w: 2.6, h: 3.5, res: 56, name: 'saguaro-cactus' });
  const cactusPaint = paintSaguaroCactus();
  for (const [ox, oz, sc] of [[-2.9, 1.5, 0.95], [3.0, 1.2, 0.88], [-2.5, -1.8, 0.78]]) {
    H.popup(cactusPts, cactusPaint, { x: x + ox, z: z + oz, cross: true, scale: sc * MS, solid: 0.4, res: 0.72 });
  }
}

// ---- 23. 澳门园 · 微缩大三巴牌坊 (Stepped Baroque Sandstone Facade with 3 Real Arched Holes!) ----
export function buildMacauRuins(H, x, z, seed = 900) {
  const g = new THREE.Group();
  g.name = '澳门园大三巴牌坊';
  const print = H.cardOpts(x, z, 1, null, 0.78);
  const base = { paper: H.paper, thickness: 0.1, edgeWidth: 0.05, back: 'mirror', folds: ['bottom'], ...print };

  // Iconic stepped baroque St. Paul's Ruins silhouette with triangular pediment + rooftop cross!
  const facadePts = [
    [-3.1, 0], [3.1, 0], [3.1, 3.8],
    [2.65, 3.8], [2.45, 4.9], [1.95, 4.9],
    [1.65, 5.85], [0.22, 6.75], [0.22, 7.25], [0.46, 7.25], [0.46, 7.45],
    [0.14, 7.45], [0.14, 7.75], [-0.14, 7.75], [-0.14, 7.45], [-0.46, 7.45],
    [-0.46, 7.25], [-0.22, 7.25], [-0.22, 6.75], [-1.65, 5.85],
    [-1.95, 4.9], [-2.45, 4.9], [-2.65, 3.8], [-3.1, 3.8],
  ];
  const archHole = (cx, w, h) => {
    const hw = w / 2, pts = [[cx - hw, 0.08], [cx + hw, 0.08], [cx + hw, h * 0.62]];
    for (let i = 1; i < 9; i++) {
      const a = (i / 9) * Math.PI;
      pts.push([cx + Math.cos(a) * hw, h * 0.62 + Math.sin(a) * (h * 0.38)]);
    }
    pts.push([cx - hw, h * 0.62]);
    return pts;
  };
  const holes = [archHole(0, 1.35, 2.2), archHole(-1.85, 0.9, 1.7), archHole(1.85, 0.9, 1.7)];
  const front = makeCard(facadePts, { ...base, seed, holes, paint: paintMacauRuins() });
  const backRelief = makeCard(facadePts, { ...base, seed: seed + 1, holes, paint: paintMacauRuins() });
  backRelief.position.z = -0.32;
  g.add(backRelief, front);

  // Two rear granite buttresses so the historic facade stands strong from angled views
  for (const s of [-1, 1]) {
    const butt = makeCard([[-0.9, 0], [0.9, 0], [0.25, 3.2], [-0.9, 3.2]], {
      ...base, seed: seed + (s > 0 ? 4 : 5),
      paint: paintGraniteStone({ accent: '#c8af82', courses: 4 }),
    });
    butt.position.set(s * 2.5, 0, -0.95);
    butt.rotation.y = Math.PI / 2;
    g.add(butt);
  }

  H.glowing(g);
  const handle = H.popup(null, null, { node: g, height: 7.8, x, z, yaw: 0.14, scale: MS * 1.08, solid: 2.2, level: true, sight: true });
  H.lamp(x, 2.4, z + 1.4, 1.05, 10);
  return handle;
}

// ---- 24. 空明桥 · 网红红棕落羽杉林带 (Autumn Rust-Crimson Bald Cypress Shoreline Grove!) ----
export function buildCypressGrove(H, seed = 920) {
  const rnd = P2.rng(seed);
  const ptsA = shapeCypress(rnd, { w: 4.2, h: 8.6 });
  const ptsB = shapeCypress(rnd, { w: 3.7, h: 7.8 });
  const matRed   = H.printed(ptsA, paintCypress({ leaf: '#9c4024', accent: '#d87234' }), { res: 0.72, cross: true });
  const matAmber = H.printed(ptsB, paintCypress({ leaf: '#b86228', accent: '#e49e44' }), { res: 0.72, cross: true });
  // Cluster along both shores of 空明桥 (Main Island north cape & Hot Spring Island east bank)
  const spots = [
    [11.2, -2.6, 1.05, 0], [12.8, -4.4, 0.96, 1], [14.2, -2.2, 0.88, 0], [10.4, -5.2, 0.85, 1],
    [-0.4, -7.2, 1.04, 1], [-2.2, -8.8, 0.95, 0], [-0.8, -10.4, 0.9, 1], [1.4, -7.6, 0.86, 0],
  ];
  for (const [tx, tz, sc, k] of spots) {
    H.popup(k === 0 ? ptsA : ptsB, null, {
      materials: k === 0 ? matRed : matAmber, x: tx, z: tz, cross: true, scale: sc * MS, solid: 0.45, sway: 0.5,
    });
  }
}

// ---- 25. 巴蜀园 · 竹林飞檐茶亭 (Sichuan Curved-Eave Teahouse + Tall Jade Bamboo Grove!) ----
export function buildBashuGarden(H, x, z, seed = 940) {
  const print = H.cardOpts(x, z, 1, null, 0.68);
  const house = prismFold(P2.shape.ngon(6, 2.2), {
    h: 2.7, roof: 'pyramid', roofH: 1.85, center: true,
    paper: H.paper, seed, print,
    paints: {
      wall: paintTangBathhouse(),
      roof: paintSlateRoof({ base: '#3d505e', trim: C.goldPlaque, rows: 5 }),
    },
  });
  house.name = '巴蜀园茶亭';
  // Upturned Sichuan flying-eave crest card
  const eave = makeCard(swallowtailRoofPts(5.8, 1.15), {
    paper: H.paper, thickness: 0.06, edgeWidth: 0.05, back: 'mirror', folds: ['bottom'],
    seed: seed + 5, pxPerUnit: 34, effects: 1,
    paint: paintSlateRoof({ base: '#344654', trim: C.goldPlaque, rows: 3 }),
  });
  eave.position.set(0, 2.65, 1.5);
  house.add(eave);
  H.glowing(house);
  H.popup(null, null, { node: house, height: 4.8, x, z, scale: MS, solid: 2.3, level: true, sight: true });
  H.lamp(x, 1.8, z + 1.2, 0.85, 8);

  // Tall slotted-cross Jade Bamboo Clumps framing the teahouse!
  const bamPts = P2.fromDrawing((gg) => {
    const D = P2.draw2;
    D.rect(gg, -1.0, 0, 2.0, 6.2, 0.45);
    D.ell(gg, -1.1, 4.6, 0.72, 1.25);
    D.ell(gg, 1.1, 5.1, 0.72, 1.25);
    D.ell(gg, 0, 6.1, 1.05, 0.9);
  }, { w: 4.0, h: 7.4, res: 56, name: 'bamboo-clump' });
  const bamMat = H.printed(bamPts, paintBambooGrove(), { res: 0.7, cross: true });
  for (const [ox, oz, sc] of [[-2.6, -1.2, 1.0], [-2.0, 1.8, 0.88], [2.4, -1.8, 0.95], [0.2, -2.8, 1.05]]) {
    H.popup(bamPts, null, { materials: bamMat, x: x + ox, z: z + oz, cross: true, scale: sc * MS, solid: 0.42, sway: 0.65 });
  }
}

// ---- 26. 西安园 · 大唐古城阙楼 (Tang-Dynasty City Gate with Walkable Arch + Twin Que-Towers!) ----
export function buildXianGate(H, x, z, seed = 960) {
  const g = new THREE.Group();
  g.name = '西安园大唐古城';
  const print = H.cardOpts(x, z, 1, null, 0.72);
  const base = { paper: H.paper, thickness: 0.1, edgeWidth: 0.05, back: 'mirror', folds: ['bottom'], ...print };

  // Central crenellated Tang city gate wall with real walkable central arch cutout!
  const wallPts = [
    [-4.2, 0], [4.2, 0], [4.2, 3.8], [3.4, 3.8], [3.4, 3.4], [2.6, 3.4], [2.6, 3.8],
    [1.7, 3.8], [1.7, 3.4], [-1.7, 3.4], [-1.7, 3.8], [-2.6, 3.8], [-2.6, 3.4], [-3.4, 3.4], [-3.4, 3.8], [-4.2, 3.8],
  ];
  const archHole = [[-1.35, 0.08], [1.35, 0.08], [1.35, 1.85], [0.95, 2.45], [0, 2.7], [-0.95, 2.45], [-1.35, 1.85]];
  const wall = makeCard(wallPts, { ...base, seed, holes: [archHole], paint: paintXianGate() });
  g.add(wall);

  // Twin flanking Tang watchtowers (阙楼) rising on both sides!
  for (const s of [-1, 1]) {
    const tower = prismFold([[-1.0, -1.0], [1.0, -1.0], [1.0, 1.0], [-1.0, 1.0]], {
      h: 4.8, roof: 'pyramid', roofH: 1.55, center: true,
      paper: H.paper, seed: seed + (s > 0 ? 11 : 12), print,
      paints: {
        wall: paintNorthernPalace({ plaque: null }),
        roof: paintSlateRoof({ base: '#444c54', trim: C.goldPlaque, rows: 4 }),
      },
    });
    tower.position.set(s * 3.8, 0, -0.35);
    g.add(tower);
  }

  H.glowing(g);
  const handle = H.popup(null, null, { node: g, height: 6.5, x, z, yaw: -0.1, scale: MS, level: true, sight: true });
  H.walk.solid(x - 3.6 * MS, z, 1.3 * MS);
  H.walk.solid(x + 3.6 * MS, z, 1.3 * MS);
  H.lamp(x, 2.2, z + 1.2, 1.0, 9);
  return handle;
}

// ---- 27. 武汉园 · 晴川黄鹤楼阁 (3-Tier Octagonal Golden-Glazed Chu Pagoda!) ----
export function buildWuhanTower(H, x, z, seed = 980) {
  const g = new THREE.Group();
  g.name = '武汉园晴川阁';
  const print = H.cardOpts(x, z, 1, null, 0.65);
  const tiers = [
    { r: 2.35, y: 0,    h: 2.2, roofH: 1.05 },
    { r: 1.8,  y: 2.2,  h: 1.9, roofH: 0.95 },
    { r: 1.25, y: 4.1,  h: 1.6, roofH: 1.65 },
  ];
  const parts = [];
  tiers.forEach((tr, idx) => {
    const p = prismFold(P2.shape.ngon(8, tr.r), {
      h: tr.h, roof: 'pyramid', roofH: tr.roofH, center: true,
      paper: H.paper, seed: seed + idx * 7, print,
      paints: {
        wall: paintNorthernPalace({ plaque: idx === 0 ? '晴川阁' : null }),
        roof: paintGlazeRoof({ base: C.royalGold, ridge: '#fff0b2', rows: 4 }),
      },
    });
    p.position.y = tr.y;
    g.add(p);
    parts.push({ node: p, baseY: tr.y, idx });
  });
  g.userData.follow = (p) => {
    const k = p ?? 1;
    for (const item of parts) {
      const tk = smooth01(item.idx * 0.16, 0.62 + item.idx * 0.16, k);
      item.node.position.y = item.baseY * tk;
      item.node.userData.follow?.(tk);
    }
  };
  g.userData.follow(1);
  H.glowing(g);
  const handle = H.popup(null, null, { node: g, height: 7.6, x, z, scale: MS, solid: 2.4, level: true, sight: true });
  H.lamp(x, 2.2, z + 1.4, 0.95, 9);
  return handle;
}

// ---- 28. 木化石园（硅化木石林 — 7 Tall Slanted Petrified Wood Monolith Cards!）----
export function buildFossilWoodGarden(H, x, z, seed = 1000) {
  const rnd = P2.rng(seed);
  const tones = ['#9e8870', '#7e756a', '#b69c7a', '#6d6860', '#a88c6c'];
  const monolithPts = (w, h) => [
    [-w * 0.55, 0], [w * 0.55, 0], [w * 0.42, h * 0.72], [w * 0.12, h], [-w * 0.28, h * 0.92], [-w * 0.48, h * 0.55],
  ];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.3;
    const dist = i === 0 ? 0 : 1.1 + rnd() * 1.4;
    const mx = x + Math.cos(a) * dist;
    const mz = z + Math.sin(a) * dist * 0.8;
    const h = (i === 0 ? 5.6 : 3.2 + rnd() * 2.2) * MS;
    const w = h * (0.34 + rnd() * 0.12);
    H.popup(monolithPts(w, h), paintFossilWood(tones[i % tones.length]), {
      x: mx, z: mz, cross: i < 3 ? 'half' : false, yaw: (rnd() - 0.5) * 0.7, solid: w * 0.45, res: 0.72,
    });
  }
}

// ---- 29. 集美园 · 嘉庚白鹭雕塑广场 (Soaring Giant Origami White Egret Monument!) ----
export function buildJimeiEgretPlaza(H, x, z, seed = 1020) {
  const g = new THREE.Group();
  g.name = '集美园白鹭雕塑';
  const print = H.cardOpts(x, z, 1, null, 0.72);

  // Stepped Xiamen white-granite pedestal
  const plinth = prismFold(P2.shape.ngon(6, 2.0), {
    h: 1.2, roof: 'flat', center: true,
    paper: H.paper, seed, print,
    paints: {
      wall: paintGraniteStone({ accent: C.minnanBrick, trimGold: true, courses: 2 }),
      roof: paintPlanks({ color: C.whiteGranite, count: 4 }),
    },
  });
  g.add(plinth);

  // Soaring sculptural white Egret with wide swept wings rising from the pedestal!
  const egretSculptPts = P2.fromDrawing((gg) => {
    const D = P2.draw2;
    D.rect(gg, -0.3, 0, 0.6, 1.2, 0.1);
    D.ell(gg, 0, 1.6, 0.65, 0.55);
    // Wide outstretched soaring paper wings!
    D.poly(gg, [[-0.2, 1.5], [-3.0, 3.9], [-2.2, 2.3], [-0.4, 1.2]]);
    D.poly(gg, [[0.2, 1.5], [3.0, 3.9], [2.2, 2.3], [0.4, 1.2]]);
    D.rect(gg, -0.16, 1.9, 0.32, 1.1, 0.12);
    D.ell(gg, 0.08, 3.1, 0.34, 0.24);
    D.poly(gg, [[0.35, 3.16], [0.95, 3.0], [0.32, 2.92]]);
  }, { w: 6.4, h: 4.3, res: 56, name: 'giant-egret-sculpt' });

  const sculpt = crossCard(egretSculptPts, {
    paper: H.paper, thickness: 0.08, edgeWidth: 0.05, back: 'mirror', folds: ['bottom'],
    seed: seed + 5, pxPerUnit: 38, effects: 1,
    paint: (P) => {
      P.gradient('#fdf9f0', '#e6decb', 0.5); P.felt(0.65);
      P.layer((gg) => {
        gg.fillStyle = '#dcd4c2';
        gg.beginPath(); gg.moveTo(-0.3, 1.5); gg.lineTo(-2.8, 3.7); gg.lineTo(-1.8, 2.2); gg.closePath(); gg.fill();
        gg.beginPath(); gg.moveTo(0.3, 1.5); gg.lineTo(2.8, 3.7); gg.lineTo(1.8, 2.2); gg.closePath(); gg.fill();
        gg.fillStyle = C.goldPlaque; gg.fillRect(0.32, 2.9, 0.64, 0.26);
      }, '#dcd4c2', { lip: 0.8, depth: 0.8 });
      P.glow((gg) => { gg.fillRect(-0.5, 1.2, 1.0, 2.0); });
    },
  });
  sculpt.position.y = 1.15;
  g.add(sculpt);

  H.glowing(g);
  const handle = H.popup(null, null, { node: g, height: 5.8, x, z, yaw: -0.2, scale: MS, solid: 2.1, level: true, sight: true });
  H.lamp(x, 2.0, z + 1.4, 0.9, 9);
  return handle;
}

// ---- 30. 台湾园 · 日月潭宝岛亭 (Crimson Octagonal Sun-Moon Pavilion + Aboriginal Totem Arch!) ----
export function buildTaiwanGarden(H, x, z, seed = 1040) {
  const print = H.cardOpts(x, z, 1, null, 0.68);
  const pav = prismFold(P2.shape.ngon(8, 2.2), {
    h: 2.8, roof: 'pyramid', roofH: 1.9, center: true,
    paper: H.paper, seed, print,
    paints: {
      wall: paintTaiwanWall(),
      roof: paintGlazeRoof({ base: C.flameRed, ridge: C.goldPlaque, rows: 5 }),
    },
  });
  pav.name = '台湾园日月潭亭';
  H.glowing(pav);
  const handle = H.popup(null, null, { node: pav, height: 5.0, x, z, scale: MS, solid: 2.3, level: true, sight: true });
  H.lamp(x, 1.8, z + 1.2, 0.85, 8);
  return handle;
}

// ---- 31. 香港园 · 紫荆花雕塑广场 (Gilded 5-Petal Bauhinia Flower Monument on Granite Plinth!) ----
export function buildHongKongPlaza(H, x, z, seed = 1060) {
  const g = new THREE.Group();
  g.name = '香港园紫荆花广场';
  const print = H.cardOpts(x, z, 1, null, 0.72);

  const plinth = prismFold(P2.shape.ngon(8, 1.9), {
    h: 1.35, roof: 'flat', center: true,
    paper: H.paper, seed, print,
    paints: {
      wall: paintGraniteStone({ accent: C.goldPlaque, trimGold: true, courses: 2 }),
      roof: paintPlanks({ color: C.whiteGranite, count: 4 }),
    },
  });
  g.add(plinth);

  const flowerPts = P2.fromDrawing((gg) => {
    const D = P2.draw2;
    D.rect(gg, -0.24, 0, 0.48, 1.4, 0.08);
    // 5 lush sculpted Bauhinia petals radiating around (0, 2.55)
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      gg.save();
      gg.translate(Math.cos(a) * 0.95, 2.55 + Math.sin(a) * 0.95);
      gg.rotate(a);
      D.ell(gg, 0, 0, 0.98, 0.56);
      gg.restore();
    }
    D.ell(gg, 0, 2.55, 0.65, 0.65);
  }, { w: 4.4, h: 4.6, res: 56, name: 'bauhinia-sculpt' });

  const flower = crossCard(flowerPts, {
    paper: H.paper, thickness: 0.08, edgeWidth: 0.05, back: 'mirror', folds: ['bottom'],
    seed: seed + 5, pxPerUnit: 38, effects: 1,
    paint: (P) => {
      P.gradient('#fae084', '#c98e26', 0.5); P.felt(0.6);
      P.layer((gg) => {
        gg.fillStyle = '#fff0b2';
        gg.beginPath(); gg.arc(0, 2.55, 0.45, 0, Math.PI * 2); gg.fill();
        gg.fillStyle = '#b47418';
        gg.fillRect(-0.22, 0, 0.44, 1.4);
      }, '#fff0b2', { lip: 0.75, depth: 0.75 });
      P.glow((gg) => { gg.beginPath(); gg.arc(0, 2.55, 1.3, 0, Math.PI * 2); gg.fill(); });
    },
  });
  flower.position.y = 1.3;
  g.add(flower);

  H.glowing(g);
  const handle = H.popup(null, null, { node: g, height: 6.2, x, z, scale: MS, solid: 2.0, level: true, sight: true });
  H.lamp(x, 2.2, z + 1.4, 1.0, 9);
  return handle;
}

// ---- 32. 北京园 · 三重蓝瓦圆殿 (3-Tier Sapphire-Blue Glazed Circular Temple of Heaven!) ----
export function buildBeijingTemple(H, x, z, seed = 1080) {
  const g = new THREE.Group();
  g.name = '北京园三重蓝瓦圆殿';
  const print = H.cardOpts(x, z, 1, null, 0.65);

  // Circular white marble terraced altar base
  const altar = prismFold(P2.shape.ngon(10, 3.0), {
    h: 1.05, roof: 'flat', center: true, paper: H.paper, seed, print,
    paints: {
      wall: paintGraniteStone({ accent: '#2e5c9e', trimGold: true, courses: 2 }),
      roof: paintPlanks({ color: C.whiteGranite, count: 5 }),
    },
  });
  g.add(altar);

  const tiers = [
    { r: 2.25, y: 1.05, h: 1.85, roofH: 1.05 },
    { r: 1.72, y: 2.9,  h: 1.55, roofH: 0.95 },
    { r: 1.2,  y: 4.45, h: 1.35, roofH: 1.75 },
  ];
  const parts = [];
  tiers.forEach((tr, idx) => {
    const p = prismFold(P2.shape.ngon(10, tr.r), {
      h: tr.h, roof: 'pyramid', roofH: tr.roofH, center: true,
      paper: H.paper, seed: seed + 10 + idx * 7, print,
      paints: {
        wall: paintNorthernPalace({ plaque: null }),
        roof: paintBlueGlazeRoof({ base: idx === 2 ? '#3668b0' : '#285292', ridge: C.royalGold, rows: 4 }),
      },
    });
    p.position.y = tr.y;
    g.add(p);
    parts.push({ node: p, baseY: tr.y, idx });
  });

  g.userData.follow = (p) => {
    const k = p ?? 1;
    altar.userData.follow?.(smooth01(0, 0.45, k));
    for (const item of parts) {
      const tk = smooth01(0.08 + item.idx * 0.14, 0.56 + item.idx * 0.14, k);
      item.node.position.y = item.baseY * tk;
      item.node.userData.follow?.(tk);
    }
  };
  g.userData.follow(1);

  H.glowing(g);
  const handle = H.popup(null, null, { node: g, height: 7.8, x, z, scale: MS * 1.06, solid: 3.0, level: true, sight: true });
  H.lamp(x, 2.4, z + 2.0, 1.05, 10);
  return handle;
}

// ---- 33. 闽台岛 · 福建圆形土楼 (12-Sided Circular Hakka Earthen Tulou Ring Fortress!) ----
export function buildFujianTulou(H, x, z, seed = 1100) {
  const g = new THREE.Group();
  g.name = '福建圆形土楼';
  const print = H.cardOpts(x, z, 1, null, 0.65);

  const ring = prismFold(P2.shape.ngon(12, 3.3), {
    h: 3.35, roof: 'pyramid', roofH: 1.25, center: true,
    paper: H.paper, seed, print,
    paints: {
      wall: paintTulouWall(),
      roof: paintSlateRoof({ base: '#444e58', trim: '#c89a64', rows: 5 }),
    },
  });
  g.add(ring);

  // Inner courtyard dark circle roof cap hint + iconic crimson arched front gateway card!
  const gate = makeCard([[-1.1, 0], [1.1, 0], [1.1, 1.9], [-1.1, 1.9]], {
    paper: H.paper, thickness: 0.08, edgeWidth: 0.05, back: 'mirror', folds: ['bottom'],
    seed: seed + 15, pxPerUnit: 38, effects: 1,
    paint: (P) => {
      P.gradient(C.whiteGranite, C.graniteShade, 0.5); P.felt(0.75);
      P.layer((gg) => {
        gg.fillStyle = '#7e241c';
        gg.beginPath(); gg.moveTo(-0.55, 0); gg.lineTo(0.55, 0); gg.lineTo(0.55, 1.1);
        gg.arc(0, 1.1, 0.55, 0, Math.PI, false); gg.closePath(); gg.fill();
        gg.fillStyle = '#3a2216'; gg.fillRect(-0.7, 1.5, 1.4, 0.3);
      }, '#7e241c', { lip: 0.7, depth: 0.7 });
      P.glow((gg) => { gg.fillRect(-0.35, 0.2, 0.7, 0.9); });
    },
  });
  gate.position.set(0, 0, 3.38);
  g.add(gate);

  H.glowing(g);
  const handle = H.popup(null, null, { node: g, height: 4.8, x, z, yaw: -0.2, scale: MS, solid: 3.4, level: true, sight: true });
  H.lamp(x, 1.8, z + 2.2, 0.95, 9);
  return handle;
}

// ---- 34. 海洋岛 · 红白海滨灯塔 (Tall Tapered 10-Sided Red-White Striped Lighthouse!) ----
export function buildOceanLighthouse(H, x, z, seed = 1120) {
  const print = H.cardOpts(x, z, 1, null, 0.65);
  const g = prismFold(P2.shape.ngon(10, 1.85), {
    h: 7.4, roof: 'pyramid', roofH: 1.55, center: true,
    paper: H.paper, seed, print,
    paints: {
      wall: paintLighthouseWall(),
      roof: paintGlazeRoof({ base: C.flameRed, ridge: '#fbf5e6', rows: 4 }),
    },
  });
  g.name = '海洋岛海滨灯塔';
  H.glowing(g);
  const handle = H.popup(null, null, { node: g, height: 9.0, x, z, scale: MS, solid: 2.0, level: true, sight: true });
  H.lamp(x, 4.6, z + 1.2, 1.35, 13);
  return handle;
}

// ---- 35. 杭州园 · 三潭印月水中石塔 (3 Classic Gourd-Shaped Glowing Water Stone Lanterns!) ----
export function buildHangzhouThreePools(H, cx, cz, seed = 1140) {
  const pagodaPts = P2.fromDrawing((gg) => {
    const D = P2.draw2;
    D.rect(gg, -0.58, 0, 1.16, 0.32, 0.06);
    D.rect(gg, -0.26, 0.28, 0.52, 0.55, 0.06);
    D.ell(gg, 0, 1.15, 0.62, 0.55); // hollow round moon-lantern belly!
    D.poly(gg, [[-0.78, 1.55], [0.78, 1.55], [0, 2.05]]);
    D.ell(gg, 0, 2.2, 0.2, 0.26);
    D.poly(gg, [[-0.1, 2.38], [0.1, 2.38], [0, 2.75]]);
  }, { w: 1.8, h: 2.9, res: 56, name: 'three-pools-lantern' });

  const lanternPaint = (P) => {
    P.gradient('#dfd8c6', '#afa692', 0.5); P.felt(0.8);
    P.layer((gg) => {
      gg.fillStyle = '#5c5446'; gg.fillRect(-0.56, 0, 1.12, 0.3);
      gg.fillStyle = '#ffd87a';
      for (const ox of [-0.24, 0, 0.24]) {
        gg.beginPath(); gg.arc(ox, 1.15, 0.14, 0, Math.PI * 2); gg.fill();
      }
      gg.fillStyle = C.slateTile;
      gg.beginPath(); gg.moveTo(-0.74, 1.56); gg.lineTo(0.74, 1.56); gg.lineTo(0, 2.02); gg.closePath(); gg.fill();
    }, '#ffd87a', { lip: 0.7, depth: 0.7 });
    P.glow((gg) => { gg.beginPath(); gg.arc(0, 1.15, 0.34, 0, Math.PI * 2); gg.fill(); });
    P.innerShade(C.ink, { alpha: 0.28, blurPx: 5 });
  };

  const mat = H.printed(pagodaPts, lanternPaint, { res: 0.76, cross: true });
  const spots = [[cx, cz - 1.25], [cx - 1.45, cz + 0.95], [cx + 1.45, cz + 0.95]];
  for (const [lx, lz] of spots) {
    const h = H.popup(pagodaPts, null, { materials: mat, x: lx, z: lz, cross: true, scale: 1.05 * MS, sway: 0 });
    H.glowing(h.group);
    h.group.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  }
  H.lamp(cx, 1.5, cz, 0.85, 8);
}

// ---- 36. 法国园 · 奶油白凯旋门 (Walkable Limestone Triumphal Arch + Clipped Topiaries!) ----
export function buildFrenchArch(H, x, z, seed = 1160) {
  const g = new THREE.Group();
  g.name = '法国园凯旋门';
  const print = H.cardOpts(x, z, 1, null, 0.74);
  const base = { paper: H.paper, thickness: 0.1, edgeWidth: 0.05, back: 'mirror', folds: ['bottom'], ...print };

  const archPts = [[-3.1, 0], [3.1, 0], [3.1, 5.2], [3.35, 5.2], [3.35, 5.75], [-3.35, 5.75], [-3.35, 5.2], [-3.1, 5.2]];
  const holePts = [[-1.35, 0.08], [1.35, 0.08], [1.35, 2.35]];
  for (let i = 1; i < 10; i++) {
    const a = (i / 10) * Math.PI;
    holePts.push([Math.cos(a) * 1.35, 2.35 + Math.sin(a) * 1.35]);
  }
  holePts.push([-1.35, 2.35]);

  const front = makeCard(archPts, { ...base, seed, holes: [holePts], paint: paintArcDeTriomphe() });
  const back  = makeCard(archPts, { ...base, seed: seed + 1, holes: [holePts], paint: paintArcDeTriomphe() });
  back.position.z = -1.1;
  g.add(back, front);

  for (const s of [-1, 1]) {
    const side = makeCard([[-0.55, 0], [0.55, 0], [0.55, 5.2], [-0.55, 5.2]], {
      ...base, seed: seed + (s > 0 ? 4 : 5), paint: paintGraniteStone({ accent: '#d6c8ac', courses: 6 }),
    });
    side.position.set(s * 3.05, 0, -0.55);
    side.rotation.y = Math.PI / 2;
    g.add(side);
  }

  const handle = H.popup(null, null, { node: g, height: 5.8, x, z, yaw: 0.35, scale: MS, level: true, sight: true });
  H.walk.solid(x - 2.1 * MS, z, 0.9 * MS);
  H.walk.solid(x + 2.1 * MS, z, 0.9 * MS);
  H.lamp(x, 2.2, z + 1.4, 0.85, 8);
  return handle;
}

// ---- 37. 英国园 · 红色电话亭与玫瑰花廊 (Vermilion British K6 Booth + Rose Pergola!) ----
export function buildBritishGarden(H, x, z, seed = 1180) {
  const print = H.cardOpts(x, z, 1, null, 0.72);
  const booth = prismFold([[-0.85, -0.85], [0.85, -0.85], [0.85, 0.85], [-0.85, 0.85]], {
    h: 3.4, roof: 'pyramid', roofH: 0.65, center: true,
    paper: H.paper, seed, print,
    paints: {
      wall: paintBritishBooth(),
      roof: (P) => { P.gradient('#d4362a', '#9c2018', 0.5); P.felt(0.7); },
    },
  });
  booth.name = '英国园红电话亭';
  H.glowing(booth);
  const handle = H.popup(null, null, { node: booth, height: 4.1, x, z, yaw: -0.25, scale: MS, solid: 1.15, level: true, sight: true });
  H.lamp(x, 1.8, z + 1.0, 0.8, 8);

  // White blooming rose pergola arch right beside the red phone booth!
  const archPts = [[-2.4, 0], [2.4, 0], [2.4, 2.6]];
  for (let i = 0; i <= 14; i++) {
    const a = (i / 14) * Math.PI;
    archPts.push([Math.cos(a) * 2.4, 2.6 + Math.sin(a) * 1.8]);
  }
  archPts.push([-2.4, 2.6]);
  const holePts = [[-1.5, 0.08], [1.5, 0.08], [1.5, 2.4]];
  for (let i = 1; i < 10; i++) {
    const a = (i / 10) * Math.PI;
    holePts.push([Math.cos(a) * 1.5, 2.4 + Math.sin(a) * 1.1]);
  }
  holePts.push([-1.5, 2.4]);
  const roseArch = makeCard(archPts, {
    paper: H.paper, thickness: 0.08, edgeWidth: 0.05, back: 'mirror', folds: ['bottom'],
    seed: seed + 12, pxPerUnit: 36, effects: 1, holes: [holePts],
    paint: (P) => {
      P.gradient('#fbf6ea', '#e6decb', 0.5); P.felt(0.7);
      P.layer((gg) => {
        gg.fillStyle = '#5a8a56';
        for (let i = 0; i <= 10; i++) {
          const a = (i / 10) * Math.PI;
          gg.beginPath(); gg.arc(Math.cos(a) * 2.0, 2.6 + Math.sin(a) * 1.45, 0.34, 0, Math.PI * 2); gg.fill();
        }
        gg.fillStyle = C.bougainvillea;
        for (let i = 1; i < 10; i++) {
          const a = (i / 10) * Math.PI;
          gg.beginPath(); gg.arc(Math.cos(a) * 1.95, 2.65 + Math.sin(a) * 1.4, 0.22, 0, Math.PI * 2); gg.fill();
        }
      }, C.bougainvillea, { lip: 0.7, depth: 0.7 });
    },
  });
  H.popup(null, null, { node: roseArch, height: 4.4, x: x + 1.8, z: z - 1.2, yaw: -0.25, scale: MS, level: true });
  return handle;
}

// ---- 38. 厦门园 · 白色三角钢琴与三角梅花瀑 (Sculptural White Origami Grand Piano + Bougainvillea!) ----
export function buildXiamenPianoGarden(H, x, z, seed = 1200) {
  const g = new THREE.Group();
  g.name = '厦门园钢琴花瀑';
  const print = H.cardOpts(x, z, 1, null, 0.74);
  const base = { paper: H.paper, thickness: 0.08, edgeWidth: 0.05, back: 'mirror', folds: ['bottom'], ...print };

  // Stepped marble platform base
  const plinth = prismFold(P2.shape.ngon(8, 2.5), {
    h: 0.7, roof: 'flat', center: true, paper: H.paper, seed, print,
    paints: {
      wall: paintGraniteStone({ accent: C.bougainvillea, trimGold: true, courses: 2 }),
      roof: paintPlanks({ color: '#f4eedf', count: 5 }),
    },
  });
  g.add(plinth);

  // Sculptural White Grand Piano silhouette (body + black/white keyboard + propped open wing lid!)
  const pianoPts = P2.fromDrawing((gg) => {
    const D = P2.draw2;
    D.rect(gg, -1.7, 0, 0.28, 1.35, 0.05);
    D.rect(gg, 1.35, 0, 0.28, 1.35, 0.05);
    D.rect(gg, -0.15, 0, 0.28, 1.35, 0.05);
    D.rect(gg, -1.85, 1.15, 3.7, 0.85, 0.14);
    // Open angled grand piano lid!
    D.poly(gg, [[-1.75, 1.9], [1.45, 3.35], [1.65, 3.05], [-1.35, 1.85]]);
    D.rect(gg, 1.1, 1.85, 0.14, 1.25);
  }, { w: 4.0, h: 3.6, res: 56, name: 'grand-piano' });

  const piano = crossCard(pianoPts, {
    ...base, seed: seed + 5,
    paint: (P) => {
      P.gradient('#fdfaf2', '#e8e0cc', 0.5); P.felt(0.65);
      // Black & white piano keys strip + golden lyre pedal detail!
      P.layer((gg) => {
        gg.fillStyle = '#282420';
        gg.fillRect(-1.7, 1.28, 3.4, 0.32);
        gg.fillStyle = '#fffdf8';
        for (let k = 0; k < 12; k++) {
          gg.fillRect(-1.62 + k * 0.27, 1.3, 0.22, 0.28);
        }
        gg.fillStyle = '#282420';
        for (let k = 0; k < 11; k++) {
          if (k % 7 === 2 || k % 7 === 6) continue;
          gg.fillRect(-1.46 + k * 0.27, 1.42, 0.12, 0.16);
        }
        gg.fillStyle = C.goldPlaque;
        gg.fillRect(-0.1, 0.2, 0.2, 0.8);
      }, '#282420', { lip: 0.7, depth: 0.7 });
      P.glow((gg) => { gg.fillRect(-1.5, 1.25, 3.0, 0.4); });
      P.innerShade('#6e6456', { alpha: 0.24, blurPx: 5 });
    },
  });
  piano.position.y = 0.68;
  g.add(piano);

  H.glowing(g);
  const handle = H.popup(null, null, { node: g, height: 4.4, x, z, yaw: -0.25, scale: MS, solid: 2.5, level: true, sight: true });
  H.lamp(x, 2.0, z + 1.5, 0.95, 9);

  // Cascading Magenta Bougainvillea Flower Waterfall spilling beside the piano!
  const rnd = P2.rng(seed + 30);
  const wfPts = P2.roughen(P2.shape.mound(rnd, { w: 4.8, h: 2.9, lobes: 7, depth: 0.18 }), rnd);
  H.popup(wfPts, (P) => {
    P.gradient(C.bougainvillea, '#942848', 0.5); P.felt(0.78);
    P.layer((gg) => {
      for (let i = 0; i < 20; i++) {
        const fx = -2.0 + (i % 5) * 1.0 + (P.r() - 0.5) * 0.4;
        const fy = 0.4 + Math.floor(i / 5) * 0.58;
        gg.fillStyle = i % 3 === 0 ? '#f6b8ca' : i % 3 === 1 ? C.flameRed : '#fdf0d4';
        gg.beginPath(); gg.arc(fx, fy, 0.26, 0, Math.PI * 2); gg.fill();
      }
    }, '#f6b8ca', { lip: 0.75, depth: 0.75 });
  }, { x: x + 2.3, z: z - 0.6, yaw: -0.3, scale: MS, solid: 0.85, res: 0.72 });
  return handle;
}

// ---- 39. 温泉岛 · 日式枯山水石庭 (Crimson Torii Gate + Zen Moss Rocks + Stone Lantern!) ----
export function buildZenGarden(H, x, z, seed = 1220) {
  const base = { paper: H.paper, thickness: 0.08, edgeWidth: 0.05, back: 'mirror', folds: ['bottom'], pxPerUnit: 38, effects: 1 };

  // Crimson Torii Garden Gate (walkable central arch!)
  const toriiPts = P2.fromDrawing((gg) => {
    const D = P2.draw2;
    D.rect(gg, -1.65, 0, 0.34, 3.25, 0.05);
    D.rect(gg, 1.31, 0, 0.34, 3.25, 0.05);
    D.rect(gg, -2.0, 2.55, 4.0, 0.28, 0.05);
    D.poly(gg, [[-2.45, 3.35], [2.45, 3.35], [2.2, 3.0], [-2.2, 3.0]]);
    D.rect(gg, -0.22, 2.75, 0.44, 0.45, 0.04);
  }, { w: 5.2, h: 3.6, res: 56, name: 'zen-torii' });
  const torii = makeCard(toriiPts, {
    ...base, seed,
    holes: [[[-1.28, 0.08], [1.28, 0.08], [1.28, 2.5], [-1.28, 2.5]]],
    paint: (P) => {
      P.gradient('#cc3b2b', '#962418', 0.5); P.felt(0.75);
      P.layer((gg) => {
        gg.fillStyle = '#2e2a28';
        gg.fillRect(-1.68, 0, 0.38, 0.5); gg.fillRect(1.3, 0, 0.38, 0.5);
        gg.fillRect(-2.45, 3.22, 4.9, 0.16);
        gg.fillStyle = C.goldPlaque; gg.fillRect(-0.18, 2.8, 0.36, 0.32);
      }, '#2e2a28', { lip: 0.7, depth: 0.7 });
      P.innerShade('#48140e', { alpha: 0.3, blurPx: 6 });
    },
  });
  const handle = H.popup(null, null, { node: torii, height: 3.6, x: x + 2.8, z, yaw: Math.PI / 2, scale: MS, level: true });

  // 3 Sculptural Moss-and-Granite Zen Stones standing in the raked white gravel!
  const zenRockPts = (w, h) => [[-w / 2, 0], [w / 2, 0], [w * 0.38, h * 0.72], [0, h], [-w * 0.42, h * 0.65]];
  const rockPaint = (P) => {
    P.gradient('#8c887e', '#5e5a52', 0.5); P.felt(0.85);
    P.layer((gg) => {
      gg.fillStyle = '#5e7e4e';
      gg.fillRect(P.box.x0, P.box.y0, P.box.w, P.box.h * 0.28);
    }, '#5e7e4e', { lip: 0.65, depth: 0.65 });
    P.innerShade('#2a2824', { alpha: 0.32, blurPx: 6 });
  };
  for (const [ox, oz, w, h] of [[-0.6, -0.4, 2.2, 2.5], [0.8, 0.7, 1.5, 1.4], [-1.5, 0.9, 1.4, 1.2]]) {
    H.popup(zenRockPts(w, h), rockPaint, { x: x + ox, z: z + oz, cross: 'half', scale: MS, solid: 0.55, res: 0.72 });
  }
  H.lamp(x + 2.6, 1.6, z, 0.8, 8);
  return handle;
}

// ---- 40. 南京园 · 明城墙与江南贡院牌坊 (Ming Grey City Wall + 贡院 Archway!) ----
export function buildNanjingGarden(H, x, z, seed = 1240) {
  const print = H.cardOpts(x, z, 1, null, 0.7);
  const base = { paper: H.paper, thickness: 0.1, edgeWidth: 0.05, back: 'mirror', folds: ['bottom'], ...print };
  const wallPts = [[-4.2, 0], [4.2, 0], [4.2, 3.6], [3.4, 3.6], [3.4, 3.15], [2.6, 3.15], [2.6, 3.6], [1.7, 3.6], [1.7, 3.15], [-1.7, 3.15], [-1.7, 3.6], [-2.6, 3.6], [-2.6, 3.15], [-3.4, 3.15], [-3.4, 3.6], [-4.2, 3.6]];
  const arch = [[-1.35, 0.08], [1.35, 0.08], [1.35, 1.8], [0.95, 2.4], [0, 2.62], [-0.95, 2.4], [-1.35, 1.8]];
  const wall = makeCard(wallPts, {
    ...base, seed, holes: [arch],
    paint: (P) => {
      paintXianGate()(P);
      P.layer((gg) => {
        gg.fillStyle = '#fdf4dc'; gg.fillRect(-1.4, 2.8, 2.8, 0.7);
        gg.strokeStyle = C.royalRed; gg.lineWidth = 0.06; gg.strokeRect(-1.34, 2.86, 2.68, 0.58);
      }, '#fdf4dc', { lip: 0.6, depth: 0.7 });
      P.draw((gg) => {
        gg.save(); gg.translate(0, 3.15); gg.scale(1, -1);
        gg.fillStyle = '#7c2432'; gg.font = '700 0.34px "Songti SC","Noto Serif SC",Georgia,serif';
        gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText('江南贡院', 0, 0);
        gg.restore();
      });
    },
  });
  const g = new THREE.Group(); g.add(wall); g.name = '南京园贡院牌坊';
  H.glowing(g);
  const handle = H.popup(null, null, { node: g, height: 3.7, x, z, yaw: -0.15, scale: MS, level: true, sight: true });
  H.walk.solid(x - 3.6 * MS, z, 1.1 * MS); H.walk.solid(x + 3.6 * MS, z, 1.1 * MS);
  H.lamp(x, 2.0, z + 1.2, 0.9, 8);
  return handle;
}

// ---- 41. 济南园 · 大明湖趵突泉亭 (Water-Pavilion + 3 Gushing Paper Springs!) ----
export function buildJinanSpring(H, x, z, seed = 1260) {
  const print = H.cardOpts(x, z, 1, null, 0.7);
  const pav = prismFold(P2.shape.ngon(6, 1.9), {
    h: 2.4, roof: 'pyramid', roofH: 1.35, center: true, paper: H.paper, seed, print,
    paints: {
      wall: paintJiangnanWall({ windows: 2 }),
      roof: paintSlateRoof({ base: '#3d505e', trim: C.goldPlaque, rows: 4 }),
    },
  });
  pav.name = '趵突泉亭';
  H.glowing(pav);
  const handle = H.popup(null, null, { node: pav, height: 4.0, x: x - 1.6, z, scale: MS, solid: 2.0, level: true });

  // Three gushing spring plumes (蓝/白纸艺喷涌泉水!)
  const jetPts = P2.fromDrawing((gg) => {
    const D = P2.draw2;
    D.rect(gg, -0.42, 0, 0.84, 0.6, 0.06);
    D.ell(gg, 0, 1.1, 0.5, 0.62);
    D.ell(gg, -0.34, 0.78, 0.24, 0.42);
    D.ell(gg, 0.34, 0.78, 0.24, 0.42);
  }, { w: 1.6, h: 1.8, res: 56, name: 'spring-jet' });
  const jetPaint = (P) => {
    P.gradient('#f4fbfc', '#9cd0da', 0.55); P.felt(0.5);
    P.layer((gg) => { gg.fillStyle = '#fffef8'; for (let i = 0; i < 5; i++) { gg.beginPath(); gg.arc(P.box.x0 + P.box.w * (0.25 + i * 0.13), P.box.y0 + P.box.h * (0.35 + (i % 2) * 0.3), P.box.w * 0.07, 0, Math.PI * 2); gg.fill(); } }, '#fffef8', { lip: 0.5, depth: 0.5 });
    P.glow((gg) => { gg.fillRect(P.box.x0 + P.box.w * 0.2, P.box.y0 + P.box.h * 0.3, P.box.w * 0.6, P.box.h * 0.5); });
  };
  for (const [ox, oz, sc] of [[0, 0.4, 1.0], [1.5, 1.4, 0.82], [2.8, 0.6, 0.68]]) {
    const h = H.popup(jetPts, jetPaint, { x: x + ox, z: z + oz, cross: true, scale: sc * MS, solid: 0.5, res: 0.7 });
    H.glowing(h.group);
  }
  H.lamp(x + 1.4, 1.6, z + 0.6, 0.85, 8);
  return handle;
}

// ---- 42. 苏州园 · 漏窗月亮门 (White Wall with Walkable Round Moon Door + Taihu Rock!) ----
export function buildSuzhouGarden(H, x, z, seed = 1280) {
  const base = { paper: H.paper, thickness: 0.1, edgeWidth: 0.05, back: 'mirror', folds: ['bottom'], pxPerUnit: 40, effects: 1 };
  const wallPts = [[-3.2, 0], [3.2, 0], [3.2, 2.4], [1.85, 2.4], [1.85, 2.75], [-1.85, 2.75], [-1.85, 2.4], [-3.2, 2.4]];
  const moon = [];
  for (let i = 0; i < 32; i++) { const a = (i / 32) * Math.PI * 2; moon.push([Math.cos(a) * 1.45, 1.55 + Math.sin(a) * 1.45]); }
  const wall = makeCard(wallPts, {
    ...base, seed, holes: [moon],
    paint: (P) => {
      paintJiangnanWall({ windows: 0 })(P);
      P.layer((gg) => {
        gg.fillStyle = C.slateTile; gg.fillRect(P.box.x0 - 0.1, P.box.y1 - 0.3, P.box.w + 0.2, 0.3);
      }, C.slateTile, { lip: 0.6, depth: 0.6 });
    },
  });
  const g = new THREE.Group(); g.add(wall); g.name = '苏州园月亮门';
  const handle = H.popup(null, null, { node: g, height: 2.8, x, z, yaw: 0.1, scale: MS, level: true });
  H.walk.solid(x - 2.6 * MS, z, 0.55 * MS); H.walk.solid(x + 2.6 * MS, z, 0.55 * MS);

  // 太湖石 sculpted rock beside the moon door
  const taihuPts = P2.roughen(P2.fromDrawing((gg) => {
    const D = P2.draw2;
    D.ell(gg, 0, 1.0, 0.55, 1.0); D.ell(gg, -0.5, 0.6, 0.4, 0.5); D.ell(gg, 0.5, 0.7, 0.4, 0.55);
  }, { w: 1.8, h: 2.1, res: 56, name: 'taihu-rock' }), P2.rng(seed + 7), { amp: 0.08 });
  H.popup(taihuPts, (P) => {
    P.gradient('#d6d0c0', '#9a9284', 0.5); P.felt(0.85);
    P.layer((gg) => { gg.fillStyle = '#7a7266'; gg.beginPath(); gg.arc(-0.2, 0.9, 0.16, 0, Math.PI * 2); gg.fill(); }, '#7a7266', { lip: 0.6, depth: 0.6 });
  }, { x: x + 2.4, z: z - 0.4, cross: 'half', scale: MS, solid: 0.55, res: 0.72 });
  return handle;
}

// ---- 43. 上海园 · 石库门里弄 (Red-Brick Shikumen Lane Gate!) ----
export function buildShanghaiShikumen(H, x, z, seed = 1300) {
  const print = H.cardOpts(x, z, 1, null, 0.72);
  const g = boxFold({
    w: 5.2, d: 3.2, wallH: 3.2, roofH: 1.5, overhang: 0.4, paper: H.paper, seed, print,
    paints: {
      front: (P) => {
        paintJiagengFacade({ arches: 3, hasDoor: true })(P);
        P.layer((gg) => {
          gg.fillStyle = '#fdf4dc'; gg.fillRect(-1.4, P.box.y1 - P.box.h * 0.34, 2.8, 0.66);
          gg.strokeStyle = '#4a4a4a'; gg.lineWidth = 0.06; gg.strokeRect(-1.34, P.box.y1 - P.box.h * 0.28, 2.68, 0.54);
        }, '#fdf4dc', { lip: 0.6, depth: 0.7 });
        P.draw((gg) => {
          gg.save(); gg.translate(0, P.box.y1 - P.box.h * 0.01); gg.scale(1, -1);
          gg.fillStyle = '#4a4a4a'; gg.font = '700 0.34px "Songti SC","Noto Serif SC",Georgia,serif';
          gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText('石库门', 0, 0); gg.restore();
        });
      },
      gable: paintJiagengFacade({ arches: 1, hasDoor: false }),
      roof: paintGlazeRoof({ base: C.slateTile, ridge: '#fdf4dc', rows: 5 }),
    },
  });
  g.name = '上海园石库门';
  H.glowing(g);
  const handle = H.popup(null, null, { node: g, height: 5.0, x, z, yaw: 0.2, scale: MS, level: true, sight: true });
  H.walk.solid(x, z - 1.3 * MS, 2.4 * MS);
  H.lamp(x, 2.0, z + 1.2, 0.9, 8);
  return handle;
}

// ---- 44. 青岛园 · 欧式红顶八大关小屋 (German Red-Roof Yellow-Wall Villa!) ----
export function buildQingdaoVilla(H, x, z, seed = 1320) {
  const print = H.cardOpts(x, z, 1, null, 0.72);
  const g = boxFold({
    w: 5.4, d: 3.4, wallH: 2.8, roofH: 2.0, overhang: 0.55, paper: H.paper, seed, print,
    paints: {
      front: (P) => {
        P.gradient('#f0e3c0', '#d8c498', 0.5); P.felt(0.8);
        P.layer((gg) => { gg.fillStyle = C.whiteGranite; gg.fillRect(P.box.x0 - 0.1, P.box.y0, P.box.w + 0.2, P.box.h * 0.24); }, C.whiteGranite, { lip: 0.7, depth: 0.7 });
        for (let i = 0; i < 3; i++) {
          const wx = P.box.x0 + P.box.w * (0.1 + i * 0.3);
          const wy = P.box.y0 + P.box.h * 0.3;
          const ww = P.box.w * 0.2, wh = P.box.h * 0.42;
          P.layer((gg) => { gg.fillStyle = C.whiteGranite; gg.fillRect(wx, wy, ww, wh); }, C.whiteGranite, { lip: 0.6, depth: 0.6 });
          P.layer((gg) => {
            gg.fillStyle = C.windowGlow;
            gg.fillRect(wx + ww * 0.14, wy + wh * 0.14, ww * 0.72, wh * 0.66);
            gg.fillStyle = C.whiteGranite;
            gg.fillRect(wx + ww * 0.46, wy, ww * 0.08, wh);
            gg.fillRect(wx, wy + wh * 0.46, ww, wh * 0.08);
          }, C.windowGlow, { lip: 0.4, depth: 0.4 });
          P.glow((gg) => { gg.fillRect(wx + ww * 0.08, wy + wh * 0.08, ww * 0.84, wh * 0.82); });
        }
      },
      gable: paintGraniteStone({ accent: '#d8c498', courses: 4 }),
      roof: paintGlazeRoof({ base: '#c24732', ridge: C.whiteGranite, rows: 6 }),
    },
  });
  g.name = '青岛园红顶小屋';
  H.glowing(g);
  const handle = H.popup(null, null, { node: g, height: 5.0, x, z, yaw: -0.25, scale: MS, level: true, sight: true });
  H.walk.solid(x, z - 1.3 * MS, 2.5 * MS);
  H.lamp(x, 2.0, z + 1.2, 0.85, 8);
  return handle;
}

// ---- 45. 大连/哈尔滨园 · 俄式彩色洋葱顶亭 (Russian Onion-Dome Pavilion!) ----
export function buildHarbinOnionDome(H, x, z, seed = 1340) {
  const print = H.cardOpts(x, z, 1, null, 0.68);
  const drum = prismFold(P2.shape.ngon(8, 1.5), {
    h: 2.2, roof: 'none', center: true, paper: H.paper, seed, print,
    paints: { wall: paintOnionDome({ base: '#3f7f9c', trim: '#f0d488', band: '#d45a38' }) },
  });
  const g = new THREE.Group(); g.add(drum); g.name = '哈尔滨园洋葱顶亭';

  // Colourful onion dome crown (turquoise bulb with gold spire!)
  const onionPts = P2.fromDrawing((gg) => {
    const D = P2.draw2;
    D.ell(gg, 0, 0.55, 0.85, 0.85);
    D.poly(gg, [[-0.28, 1.15], [0.28, 1.15], [0, 2.05]]);
    D.ell(gg, 0, 2.2, 0.18, 0.2);
  }, { w: 2.2, h: 2.5, res: 56, name: 'onion-dome' });
  const onion = crossCard(onionPts, {
    paper: H.paper, thickness: 0.07, edgeWidth: 0.05, back: 'mirror', folds: ['bottom'],
    seed: seed + 5, pxPerUnit: 36, effects: 1,
    paint: paintOnionDome({ base: '#3f9c8c', trim: '#f0d488', band: '#d45a38' }),
  });
  onion.position.y = 2.15;
  g.add(onion);

  H.glowing(g);
  const handle = H.popup(null, null, { node: g, height: 4.8, x, z, scale: MS, solid: 1.7, level: true, sight: true });
  H.lamp(x, 2.4, z + 1.2, 0.85, 8);
  return handle;
}

// ---- 46. 重庆园 · 吊脚楼与山城石梯 (Open Stilt-House on Posts + Stone Steps!) ----
export function buildChongqingStilt(H, x, z, seed = 1360) {
  const print = H.cardOpts(x, z, 1, null, 0.66);
  const postsPts = [
    [-1.5, 0], [-1.05, 0], [-1.05, 2.1], [-0.5, 2.1], [-0.5, 0], [0.5, 0], [0.5, 2.1], [1.05, 2.1], [1.05, 0], [1.5, 0], [1.5, 2.3], [-1.5, 2.3],
  ];
  const deck = platform({
    w: 3.4, d: 2.4, h: 2.3, paper: H.paper, seed, print,
    facePts: postsPts, supportPts: postsPts.map(([px, py]) => [px, py - 2.3]),
    paints: {
      face: paintPlanks({ color: C.cedarDark, count: 3 }),
      support: paintPlanks({ color: C.cedarDark, count: 3 }),
      deck: paintPlanks({ color: C.cedarWood, count: 6 }),
    },
  });
  const house = boxFold({
    w: 2.9, d: 2.0, wallH: 2.0, roofH: 1.3, overhang: 0.45, paper: H.paper, seed: seed + 10, print,
    paints: {
      front: paintTangBathhouse(), gable: paintTangBathhouse(),
      roof: paintSlateRoof({ base: '#4a443c', trim: C.goldPlaque, rows: 4 }),
    },
  });
  deck.userData.deck.add(house);
  deck.name = '重庆园吊脚楼';
  H.glowing(deck);
  const handle = H.popup(null, null, { node: deck, height: 4.8, x, z, yaw: 0.15, level: true, sight: true });
  H.walk.add(deck);
  H.lamp(x, 2.2, z + 1.4, 0.85, 8);
  return handle;
}

// ---- 47. 广州园 · 五羊雕塑 (Five-Goats Stone Sculpture on Granite Base!) ----
export function buildGuangzhouFiveGoats(H, x, z, seed = 1380) {
  const g = new THREE.Group(); g.name = '广州园五羊雕塑';
  const print = H.cardOpts(x, z, 1, null, 0.72);
  const plinth = prismFold(P2.shape.ngon(8, 1.9), {
    h: 1.0, roof: 'flat', center: true, paper: H.paper, seed, print,
    paints: { wall: paintGraniteStone({ accent: C.goldPlaque, trimGold: true, courses: 2 }), roof: paintPlanks({ color: C.whiteGranite, count: 4 }) },
  });
  g.add(plinth);
  const goatPts = P2.fromDrawing((gg) => {
    const D = P2.draw2;
    D.rect(gg, -0.55, 0, 0.2, 0.7); D.rect(gg, 0.35, 0, 0.2, 0.7);
    D.ell(gg, 0, 0.95, 0.85, 0.4);
    D.ell(gg, 0.55, 1.3, 0.32, 0.3);
    D.poly(gg, [[0.42, 1.55], [0.34, 1.9], [0.6, 1.75], [0.52, 1.5]]);
    D.rect(gg, 0.6, 1.55, 0.2, 0.1, 0.04);
  }, { w: 1.8, h: 2.0, res: 56, name: 'five-goats' });
  const goats = [[0, 0, 1.25], [-0.8, -0.6, 0.9], [0.9, -0.5, 0.82]];
  for (const [gx, gz, sc] of goats) {
    const c = crossCard(goatPts, {
      paper: H.paper, thickness: 0.07, edgeWidth: 0.05, back: 'mirror', folds: ['bottom'],
      seed: seed + (gx > 0 ? 4 : 3), pxPerUnit: 36, effects: 1, paint: paintGoat(),
    });
    c.position.set(gx, 0.95, gz);
    g.add(c);
  }
  H.glowing(g);
  const handle = H.popup(null, null, { node: g, height: 3.0, x, z, scale: MS, solid: 2.0, level: true, sight: true });
  H.lamp(x, 1.8, z + 1.2, 0.85, 8);
  return handle;
}

// ---- 48. 海洋岛 · 网红落日秋千与相框 (Sunset Swing + Photo Frame over Xinglin Bay!) ----
export function buildSunsetSwing(H, x, z, seed = 1400) {
  const base = { paper: H.paper, thickness: 0.07, edgeWidth: 0.05, back: 'mirror', folds: ['bottom'], pxPerUnit: 36, effects: 1 };
  // A-frame swing with gently swaying seat!
  const framePts = P2.fromDrawing((gg) => {
    const D = P2.draw2;
    D.rect(gg, -1.7, 0, 0.26, 2.9, 0.05);
    D.rect(gg, 1.44, 0, 0.26, 2.9, 0.05);
    D.rect(gg, -1.85, 2.7, 3.7, 0.28, 0.06);
  }, { w: 4.0, h: 3.2, res: 56, name: 'sunset-swing-frame' });
  const g = new THREE.Group();
  g.add(makeCard(framePts, { ...base, seed, holes: [[[-1.4, 0.08], [1.4, 0.08], [1.4, 2.6], [-1.4, 2.6]]], paint: (P) => { P.gradient(C.cedarWood, C.cedarDark, 0.5); P.felt(0.75); } }));
  const seatPiv = new THREE.Group(); seatPiv.position.set(0, 2.7, 0.06);
  seatPiv.add(makeCard([[-0.5, -2.1], [0.5, -2.1], [0.5, -1.88], [-0.5, -1.88]], { ...base, seed: seed + 3, folds: [], paint: (P) => { P.gradient(C.marigold, '#c98428', 0.5); P.felt(0.7); } }));
  g.add(seatPiv);
  H.popup(null, null, { node: g, height: 3.3, x, z, yaw: -0.2, scale: MS, solid: 0.9, level: true });
  H.onStep((t) => { seatPiv.rotation.x = Math.sin(t * 1.9) * 0.22; });

  // Oversized wooden photo frame facing the bay!
  const frame2 = makeCard([[-2.2, 0], [2.2, 0], [2.2, 3.4], [1.6, 3.4], [1.6, 2.6], [-1.6, 2.6], [-1.6, 3.4], [-2.2, 3.4]], {
    ...base, seed: seed + 6, holes: [[[-1.55, 0.08], [1.55, 0.08], [1.55, 2.5], [-1.55, 2.5]]],
    paint: (P) => { P.gradient('#fdf6e6', '#e6d7b8', 0.5); P.felt(0.75); P.layer((gg) => { gg.fillStyle = C.bougainvillea; gg.fillRect(-1.0, 3.2, 2.0, 0.24); }, C.bougainvillea, { lip: 0.6, depth: 0.6 }); },
  });
  H.popup(null, null, { node: frame2, height: 3.5, x: x + 2.4, z: z - 0.8, yaw: -0.25, scale: MS, level: true });
  return g;
}

// ---- 49. D岛 · 红树林生态科普栈道 (Mangrove Boardwalk + Red Mangrove Cypress!) ----
export function buildMangroveBoardwalk(H, x, z, seed = 1420) {
  const print = H.cardOpts(x, z, 1, null, 0.64);
  const deck = platform({
    w: 2.2, d: 7.0, h: 0.5, paper: H.paper, seed, print,
    paints: { face: paintPlanks({ color: C.cedarDark, count: 2 }), support: paintPlanks({ color: C.cedarDark, count: 2 }), deck: paintPlanks({ color: C.cedarWood, count: 10 }) },
  });
  deck.name = '红树林科普栈道';
  const handle = H.popup(null, null, { node: deck, height: 1.2, x, z, yaw: 0.35, level: true, sight: true });
  H.walk.add(deck);

  // Red mangrove cypress trees flanking the boardwalk!
  const rnd = P2.rng(seed + 9);
  const mgPts = shapeCypress(rnd, { w: 3.6, h: 6.8 });
  const mgMat = H.printed(mgPts, paintCypress({ leaf: '#7a3c28', accent: '#a85a34' }), { res: 0.68, cross: true });
  for (const [ox, oz, sc] of [[-2.4, -1.8, 1.0], [2.5, -0.5, 0.9], [-2.8, 1.6, 0.88], [2.7, 2.6, 0.94], [-2.2, 3.4, 0.82]]) {
    H.popup(mgPts, null, { materials: mgMat, x: x + ox, z: z + oz, cross: true, scale: sc * MS, solid: 0.4, sway: 0.55 });
  }
  return handle;
}

// ---- 50. 教育岛 · 状元游街雕塑 (Zhongyuan Scholar on Galloping Horse Monument!) ----
export function buildScholarParade(H, x, z, seed = 1440) {
  const print = H.cardOpts(x, z, 1, null, 0.72);
  const plinth = prismFold(P2.shape.ngon(8, 2.0), {
    h: 1.0, roof: 'flat', center: true, paper: H.paper, seed, print,
    paints: { wall: paintGraniteStone({ accent: C.goldPlaque, trimGold: true, courses: 2 }), roof: paintPlanks({ color: C.whiteGranite, count: 4 }) },
  });
  const g = new THREE.Group(); g.add(plinth); g.name = '状元游街雕塑';

  const horsePts = P2.fromDrawing((gg) => {
    const D = P2.draw2;
    D.rect(gg, -1.0, 0, 0.28, 1.1); D.rect(gg, 0.72, 0, 0.28, 1.1);
    D.ell(gg, 0, 1.35, 1.2, 0.5);
    D.poly(gg, [[-1.15, 1.7], [-0.75, 1.7], [-0.85, 1.15], [-1.15, 1.15]]);
    D.poly(gg, [[-1.05, 1.75], [-0.95, 1.75], [-0.95, 1.4], [-1.05, 1.4]]);
    D.ell(gg, -0.95, 1.15, 0.28, 0.22);
    D.poly(gg, [[-0.95, 1.05], [-1.05, 1.6], [-0.82, 1.55]]);
    // Rider
    D.poly(gg, [[-0.55, 1.8], [0.1, 1.8], [0.0, 2.7], [-0.5, 2.7]]);
    D.ell(gg, -0.28, 2.9, 0.26, 0.28);
  }, { w: 2.6, h: 3.3, res: 56, name: 'scholar-horse' });

  const sculpt = crossCard(horsePts, {
    paper: H.paper, thickness: 0.08, edgeWidth: 0.05, back: 'mirror', folds: ['bottom'],
    seed: seed + 5, pxPerUnit: 36, effects: 1, paint: paintHorseRider({ coat: '#7c3022', horse: '#8a8278' }),
  });
  sculpt.position.y = 0.95;
  g.add(sculpt);

  H.glowing(g);
  const handle = H.popup(null, null, { node: g, height: 4.4, x, z, yaw: -0.15, scale: MS, solid: 2.1, level: true, sight: true });
  H.lamp(x, 2.2, z + 1.2, 0.9, 8);
  return handle;
}




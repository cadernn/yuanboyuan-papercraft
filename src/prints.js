// 纸艺园博苑 — Layered-Collage Paper Prints & Chunky Cut Silhouettes
// Every print is built as stacked paper layers (P.layer with lit-side lip & warm soft drop shadow, P.felt, P.marks,
// P.innerShade, and P.glow for illuminated panes) in Xiamen Minnan coastal colours.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { C } from './palette.js';

const { shade, mix, rgba, fillLeaf, fillLimb, limbPoint, scallopTiles } = P2;

// ---- Shared Paper Helpers ----
function paperBase(P, topCol, botCol, felt = 0.75) {
  P.gradient(topCol, botCol, 0.55);
  P.felt(felt);
}

function drawGlowingWindow(P, x, y, w, h, { frame = C.cedarDark, pane = C.windowGlow, arch = false } = {}) {
  const f = Math.min(w, h) * 0.14;
  P.layer((g) => {
    g.fillStyle = frame;
    if (arch) {
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + w, y);
      g.lineTo(x + w, y + h * 0.62);
      g.arc(x + w / 2, y + h * 0.62, w / 2, 0, Math.PI, false);
      g.closePath();
      g.fill();
    } else {
      g.fillRect(x, y, w, h);
    }
  }, frame, { lip: 0.7, depth: 0.7 });

  const px = x + f, py = y + f, pw = w - f * 2, ph = h - f * 2;
  P.layer((g) => {
    g.fillStyle = pane;
    if (arch) {
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(px + pw, py);
      g.lineTo(px + pw, py + ph * 0.6);
      g.arc(px + pw / 2, py + ph * 0.6, pw / 2, 0, Math.PI, false);
      g.closePath();
      g.fill();
    } else {
      g.fillRect(px, py, pw, ph);
    }
    // Warm sunlit pane center & wooden muntins
    g.fillStyle = mix(pane, '#fff9e6', 0.48);
    g.fillRect(px + pw * 0.15, py + ph * 0.15, pw * 0.7, ph * 0.65);
    g.fillStyle = frame;
    g.fillRect(px + pw * 0.46, py, pw * 0.08, ph);
    g.fillRect(px, py + ph * 0.46, pw, ph * 0.08);
  }, pane, { lip: 0.4, depth: 0.4 });

  P.glow((g) => {
    g.fillRect(px + pw * 0.08, py + ph * 0.08, pw * 0.84, ph * 0.82);
  });
}

// ---- 1. Architectural Prints ----

/** Minnan Red-Brick + White Granite Plinth + Jiageng Arch Colonnade (Main Exhibition Hall) */
export function paintJiagengFacade({ arches = 5, plaque = null, hasDoor = true } = {}) {
  return (P) => {
    const { box } = P;
    paperBase(P, shade(C.minnanBrick, 0.08), shade(C.minnanBrick, -0.14), 0.85);
    P.marks('brick', { color: shade(C.minnanBrick, -0.34), alpha: 0.52, size: 0.055 });
    P.marks('dot', { color: '#f3e3cc', alpha: 0.22, size: 0.018, density: 0.45 });

    // Lower white Xiamen granite plinth
    const plinthH = box.h * 0.2;
    P.layer((g) => {
      g.fillStyle = C.whiteGranite;
      g.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, plinthH);
    }, C.whiteGranite, { lip: 0.85, depth: 0.8 });

    // Upper white granite cornice & ornamental frieze band
    P.layer((g) => {
      g.fillStyle = C.whiteGranite;
      g.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.12, box.w + 0.2, box.h * 0.12);
      g.fillStyle = C.goldPlaque;
      g.fillRect(box.x0 + box.w * 0.04, box.y1 - box.h * 0.15, box.w * 0.92, box.h * 0.035);
    }, C.whiteGranite, { lip: 0.85, depth: 0.85 });

    // White granite Jiageng colonnade pilasters & arched windows
    const padX = box.w * 0.07;
    const spanW = box.w - padX * 2;
    const bayW = spanW / arches;
    P.layer((g) => {
      g.fillStyle = shade(C.whiteGranite, -0.04);
      for (let i = 0; i <= arches; i++) {
        const px = box.x0 + padX + i * bayW - bayW * 0.09;
        g.fillRect(px, box.y0 + plinthH * 0.8, bayW * 0.18, box.h * 0.72);
      }
    }, C.whiteGranite, { lip: 0.8, depth: 0.85 });

    for (let i = 0; i < arches; i++) {
      const cx = box.x0 + padX + (i + 0.5) * bayW;
      const isMid = hasDoor && i === Math.floor(arches / 2);
      if (isMid) {
        // Grand red-lacquer arched entrance portal
        const dw = bayW * 0.66, dh = box.h * 0.56;
        P.layer((g) => {
          g.fillStyle = C.minnanDark;
          g.beginPath();
          g.moveTo(cx - dw / 2, box.y0);
          g.lineTo(cx + dw / 2, box.y0);
          g.lineTo(cx + dw / 2, box.y0 + dh * 0.65);
          g.arc(cx, box.y0 + dh * 0.65, dw / 2, 0, Math.PI, false);
          g.closePath();
          g.fill();
        }, C.minnanDark, { lip: 0.7, depth: 0.8 });
        // Warm glowing interior vestibule
        P.layer((g) => {
          g.fillStyle = C.windowGlow;
          g.fillRect(cx - dw * 0.34, box.y0 + dh * 0.1, dw * 0.68, dh * 0.64);
        }, C.windowGlow, { lip: 0.4, depth: 0.4 });
        P.glow((g) => { g.fillRect(cx - dw * 0.3, box.y0 + dh * 0.12, dw * 0.6, dh * 0.6); });
      } else {
        drawGlowingWindow(P, cx - bayW * 0.3, box.y0 + plinthH + box.h * 0.14, bayW * 0.6, box.h * 0.42, {
          frame: C.whiteGranite, pane: C.windowGlow, arch: true,
        });
      }
    }

    if (plaque) {
      const pw = box.w * 0.36, ph = box.h * 0.17;
      const px = box.x0 + (box.w - pw) / 2, py = box.y1 - box.h * 0.31;
      P.layer((g) => {
        g.fillStyle = '#5a1b16';
        g.fillRect(px, py, pw, ph);
        g.strokeStyle = C.goldPlaque;
        g.lineWidth = Math.max(0.04, ph * 0.11);
        g.strokeRect(px + ph * 0.08, py + ph * 0.08, pw - ph * 0.16, ph - ph * 0.16);
      }, '#5a1b16', { lip: 0.75, depth: 0.9 });
      P.draw((g) => {
        // Text in Y-up coordinate space must flip Y to stay readable upright!
        g.save();
        g.translate(px + pw / 2, py + ph / 2);
        g.scale(1, -1);
        g.fillStyle = '#ffdf88';
        g.font = `700 ${ph * 0.56}px "Songti SC","Noto Serif SC",Georgia,serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(plaque, 0, 0);
        g.restore();
      });
    }
    P.innerShade(C.ink, { alpha: 0.32, blurPx: 10 });
  };
}

/** Glazed Tangerine-Orange Minnan / Jiageng Roof Tiles (layered scalloped courses + gilded ridge) */
export function paintGlazeRoof({ base = C.glazeTile, ridge = C.goldPlaque, rows = 6 } = {}) {
  return (P) => {
    const { box } = P;
    paperBase(P, shade(base, 0.14), shade(base, -0.14), 0.7);
    scallopTiles(P, box, { color: base, rows });
    // Horizontal tile rib accents & cream gilded ridge strip at top
    P.layer((g) => {
      g.fillStyle = ridge;
      g.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.13, box.w + 0.2, box.h * 0.13);
      g.fillStyle = shade(base, -0.35);
      g.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.07);
    }, ridge, { lip: 0.8, depth: 0.85 });
    P.innerShade(shade(base, -0.58), { alpha: 0.35, blurPx: 10 });
  };
}

/** Dark Blue-Grey Slate Tile Roof (Jiangnan Pavilion, Xinglin Academy, Ethnic Drum Tower) */
export function paintSlateRoof({ base = C.slateTile, trim = C.whiteGranite, rows = 6 } = {}) {
  return (P) => {
    const { box } = P;
    paperBase(P, shade(base, 0.12), shade(base, -0.18), 0.75);
    scallopTiles(P, box, { color: base, rows });
    P.layer((g) => {
      g.fillStyle = trim;
      g.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.11, box.w + 0.2, box.h * 0.11);
      g.fillStyle = shade(base, -0.3);
      g.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.06);
    }, trim, { lip: 0.7, depth: 0.75 });
    P.innerShade('#18222c', { alpha: 0.38, blurPx: 10 });
  };
}

/** Xinglin Pavilion Story Wall (Crimson Lacquer Pillars, Carved Balustrade & Warm Glowing Lattice) */
export function paintXinglinStory({ tier = 0, verticalPlaque = false } = {}) {
  return (P) => {
    const { box } = P;
    const cream = shade(C.whiteGranite, 0.05);
    paperBase(P, cream, shade(cream, -0.12), 0.75);

    // Carved lower white-granite balustrade
    const railH = box.h * 0.24;
    P.layer((g) => {
      g.fillStyle = C.whiteGranite;
      g.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, railH);
      g.fillStyle = shade(C.graniteShade, -0.2);
      for (let i = 1; i < 6; i++) {
        g.fillRect(box.x0 + (box.w * i) / 6 - box.w * 0.018, box.y0 + railH * 0.15, box.w * 0.036, railH * 0.72);
      }
    }, C.whiteGranite, { lip: 0.8, depth: 0.8 });

    // Crimson timber frame & upper Dougong bracket frieze
    const red = '#a83428';
    P.layer((g) => {
      g.fillStyle = red;
      g.fillRect(box.x0, box.y0 + railH * 0.8, box.w * 0.13, box.h);
      g.fillRect(box.x1 - box.w * 0.13, box.y0 + railH * 0.8, box.w * 0.13, box.h);
      g.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.18, box.w + 0.2, box.h * 0.18);
      g.fillStyle = C.goldPlaque;
      for (let i = 0; i < 5; i++) {
        g.fillRect(box.x0 + box.w * (0.14 + i * 0.17), box.y1 - box.h * 0.13, box.w * 0.08, box.h * 0.07);
      }
    }, red, { lip: 0.75, depth: 0.8 });

    // Warm lattice windows across the center
    const winCount = tier === 0 ? 3 : 2;
    const innerW = box.w * 0.68;
    const startX = box.x0 + box.w * 0.16;
    const gap = innerW * 0.08;
    const ww = (innerW - gap * (winCount - 1)) / winCount;
    for (let i = 0; i < winCount; i++) {
      drawGlowingWindow(P, startX + i * (ww + gap), box.y0 + railH + box.h * 0.08, ww, box.h * 0.46, {
        frame: '#6b221a', pane: C.windowGlow,
      });
    }

    if (verticalPlaque) {
      const pw = box.w * 0.22, ph = box.h * 0.62;
      const px = box.x0 + (box.w - pw) / 2, py = box.y0 + box.h * 0.22;
      P.layer((g) => {
        g.fillStyle = '#5e1410';
        g.fillRect(px, py, pw, ph);
        g.strokeStyle = C.goldPlaque;
        g.lineWidth = Math.max(0.03, pw * 0.1);
        g.strokeRect(px + pw * 0.08, py + pw * 0.08, pw * 0.84, ph - pw * 0.16);
      }, '#5e1410', { lip: 0.8, depth: 0.9 });
      P.draw((g) => {
        const chars = ['杏', '林', '阁'];
        g.fillStyle = '#ffe284';
        g.font = `700 ${pw * 0.64}px "Songti SC","Noto Serif SC",Georgia,serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        chars.forEach((ch, idx) => {
          g.save();
          // Y-up: top char is at higher y
          g.translate(px + pw / 2, py + ph * (0.78 - idx * 0.28));
          g.scale(1, -1);
          g.fillText(ch, 0, 0);
          g.restore();
        });
      });
    }
    P.innerShade(C.ink, { alpha: 0.3, blurPx: 8 });
  };
}

/** Xiamen White Granite Stonework (Pedestals, Bridges, Archways, South Gate) */
export function paintGraniteStone({ accent = C.minnanBrick, trimGold = false, courses = 5 } = {}) {
  return (P) => {
    const { box } = P;
    paperBase(P, shade(C.whiteGranite, 0.07), shade(C.graniteShade, -0.06), 0.8);
    P.marks('brick', { color: shade(C.graniteShade, -0.28), alpha: 0.42, size: Math.max(0.05, 1 / (courses * 2.2)) });
    P.marks('dot', { color: '#5c5244', alpha: 0.18, size: 0.016, density: 0.5 });
    P.layer((g) => {
      g.fillStyle = accent;
      g.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.12, box.w + 0.2, box.h * 0.12);
      if (trimGold) {
        g.fillStyle = C.goldPlaque;
        g.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.16, box.w + 0.2, box.h * 0.045);
      }
    }, accent, { lip: 0.75, depth: 0.8 });
    P.innerShade(C.ink, { alpha: 0.28, blurPx: 8 });
  };
}

/** Jiangnan Whitewashed Horse-Head Wall with Dark Timber Lattice */
export function paintJiangnanWall({ windows = 2 } = {}) {
  return (P) => {
    const { box } = P;
    paperBase(P, shade(C.jiangnanWall, 0.05), shade(C.jiangnanWall, -0.1), 0.85);
    P.marks('dot', { color: '#8f8474', alpha: 0.2, size: 0.02, density: 0.4 });
    // Slate stone plinth + dark timber top cornice
    P.layer((g) => {
      g.fillStyle = C.slateTile;
      g.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.16);
      g.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.12, box.w + 0.2, box.h * 0.12);
    }, C.slateTile, { lip: 0.75, depth: 0.8 });

    // Wooden columns & warm glowing lattice windows
    const pad = box.w * 0.12;
    const span = box.w - pad * 2;
    const wW = (span / windows) * 0.65;
    for (let i = 0; i < windows; i++) {
      const cx = box.x0 + pad + ((i + 0.5) * span) / windows;
      drawGlowingWindow(P, cx - wW / 2, box.y0 + box.h * 0.3, wW, box.h * 0.42, {
        frame: C.cedarDark, pane: C.windowGlow,
      });
    }
    P.innerShade('#3a3228', { alpha: 0.28, blurPx: 8 });
  };
}

/** Tang-Style Cedar Timber & Shoji Screen Bathhouse (Hot Spring Island) */
export function paintTangBathhouse() {
  return (P) => {
    const { box } = P;
    paperBase(P, '#e8dac2', '#d2be9e', 0.85);
    // Warm cedar columns & horizontal beams
    P.layer((g) => {
      g.fillStyle = C.cedarWood;
      g.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.16);
      g.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.16, box.w + 0.2, box.h * 0.16);
      for (let i = 0; i <= 3; i++) {
        g.fillRect(box.x0 + (box.w * i) / 3 - box.w * 0.045, box.y0, box.w * 0.09, box.h);
      }
    }, C.cedarWood, { lip: 0.8, depth: 0.85 });

    // Glowing Shoji lattice screens
    for (let i = 0; i < 3; i++) {
      const sx = box.x0 + box.w * (0.08 + i * 0.31);
      drawGlowingWindow(P, sx, box.y0 + box.h * 0.24, box.w * 0.22, box.h * 0.5, {
        frame: C.cedarDark, pane: '#ffd884',
      });
    }
    P.innerShade(C.ink, { alpha: 0.3, blurPx: 8 });
  };
}

/** Dutch Windmill Wall (Warm Terracotta & Cream Banded Masonry + Porthole) */
export function paintWindmillWall() {
  return (P) => {
    const { box } = P;
    paperBase(P, shade(C.minnanBrick, 0.12), shade(C.minnanBrick, -0.15), 0.8);
    P.marks('brick', { color: shade(C.minnanBrick, -0.35), alpha: 0.45, size: 0.07 });
    P.layer((g) => {
      g.fillStyle = C.whiteGranite;
      g.fillRect(box.x0 - 0.1, box.y0 + box.h * 0.48, box.w + 0.2, box.h * 0.14);
      g.fillStyle = '#3e6d68';
      g.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.15);
    }, C.whiteGranite, { lip: 0.75, depth: 0.75 });
    drawGlowingWindow(P, box.x0 + box.w * 0.3, box.y0 + box.h * 0.68, box.w * 0.4, box.h * 0.2, {
      frame: C.whiteGranite, pane: C.windowGlow,
    });
    P.innerShade(C.ink, { alpha: 0.3, blurPx: 8 });
  };
}

/** Xinglin Academy Classical Wall (Crimson Pillars, Stone Plinth, Scholar Lattice) */
export function paintAcademyWall({ plaque = '杏林书院' } = {}) {
  return (P) => {
    const { box } = P;
    paperBase(P, '#ebe2cf', '#d5c8b0', 0.85);
    P.layer((g) => {
      g.fillStyle = C.graniteShade;
      g.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.18);
      g.fillStyle = '#7e2f24';
      for (let i = 0; i <= 4; i++) {
        g.fillRect(box.x0 + box.w * (0.04 + i * 0.22), box.y0 + box.h * 0.14, box.w * 0.055, box.h * 0.86);
      }
      g.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.15, box.w + 0.2, box.h * 0.15);
    }, '#7e2f24', { lip: 0.75, depth: 0.8 });

    for (let i = 0; i < 4; i++) {
      const wx = box.x0 + box.w * (0.11 + i * 0.22);
      drawGlowingWindow(P, wx, box.y0 + box.h * 0.26, box.w * 0.14, box.h * 0.42, {
        frame: '#54261c', pane: C.windowGlow,
      });
    }
    if (plaque) {
      const pw = box.w * 0.34, ph = box.h * 0.17;
      const px = box.x0 + (box.w - pw) / 2, py = box.y1 - box.h * 0.3;
      P.layer((g) => {
        g.fillStyle = '#243848';
        g.fillRect(px, py, pw, ph);
        g.strokeStyle = C.goldPlaque;
        g.lineWidth = Math.max(0.03, ph * 0.1);
        g.strokeRect(px + ph * 0.08, py + ph * 0.08, pw - ph * 0.16, ph - ph * 0.16);
      }, '#243848', { lip: 0.7, depth: 0.85 });
      P.draw((g) => {
        g.save();
        g.translate(px + pw / 2, py + ph / 2);
        g.scale(1, -1);
        g.fillStyle = '#ffdf84';
        g.font = `700 ${ph * 0.56}px "Songti SC","Noto Serif SC",Georgia,serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(plaque, 0, 0);
        g.restore();
      });
    }
    P.innerShade(C.ink, { alpha: 0.28, blurPx: 8 });
  };
}

/** Plank / Stone Deck (bridges, jetties, plazas) */
export function paintPlanks({ color = C.cedarWood, count = 8, vertical = false } = {}) {
  return (P) => {
    const { box } = P;
    paperBase(P, shade(color, 0.1), shade(color, -0.12), 0.85);
    P.layer((g) => {
      for (let i = 0; i < count; i++) {
        g.fillStyle = i % 2 ? shade(color, -0.08) : shade(color, 0.06);
        const f0 = i / count, f1 = (i + 1) / count;
        if (vertical) {
          g.fillRect(box.x0 + box.w * f0 + box.w * 0.01, box.y0 - 0.1, box.w * (f1 - f0) - box.w * 0.02, box.h + 0.2);
        } else {
          g.fillRect(box.x0 - 0.1, box.y0 + box.h * f0 + box.h * 0.01, box.w + 0.2, box.h * (f1 - f0) - box.h * 0.02);
        }
      }
    }, color, { lip: 0.65, depth: 0.7 });
    P.innerShade(C.ink, { alpha: 0.22, blurPx: 6 });
  };
}

// ---- 2. Subtropical Xiamen Botanical Silhouettes & Prints ----

/** Broad Banyan / Phoenix Tree Silhouette: 6-9 chunky crown lobes on a sturdy flared trunk */
export function shapeBanyan(rnd, { w = 6.2, h = 7.6, lobes = 7 } = {}) {
  const tw = w * 0.16;
  const cy = h * 0.63;
  const rx = w * 0.5, ry = h * 0.37;
  const pts = [[tw * 1.15, 0], [tw * 0.78, h * 0.28]];
  for (let i = 0; i <= 36; i++) {
    const a = -0.35 * Math.PI + (i / 36) * 1.7 * Math.PI;
    const lob = 1 + 0.13 * Math.sin(a * lobes + 0.7) + 0.06 * Math.cos(a * (lobes - 2));
    pts.push([Math.cos(a) * rx * lob, cy + Math.sin(a) * ry * lob]);
  }
  pts.push([-tw * 0.78, h * 0.28], [-tw * 1.15, 0]);
  return P2.roughen(pts, rnd, { amp: 0.06 }).map(([x, y]) => [x, y < 0.06 ? 0 : y]);
}

/** Layered Banyan Tree Print (warm gnarled trunk, aerial roots, moss canopy, cream/gold sunlit leaves) */
export function paintBanyan({ leaf = C.banyanLeaf, blossom = null } = {}) {
  return (P) => {
    const { box, r: rnd } = P;
    const cx = (box.x0 + box.x1) / 2;
    const cy = box.y0 + box.h * 0.62;
    paperBase(P, shade(leaf, 0.1), shade(leaf, -0.2), 0.85);

    // Inner lighter canopy crown panel
    P.layer((g) => {
      g.fillStyle = mix(leaf, C.banyanLight, 0.55);
      g.beginPath();
      g.ellipse(cx - box.w * 0.04, cy + box.h * 0.03, box.w * 0.36, box.h * 0.25, -0.1, 0, Math.PI * 2);
      g.fill();
    }, C.banyanLight, { lip: 0.85, depth: 0.85 });

    // Sturdy trunk + spreading branches + aerial roots
    const trunk = C.cedarDark;
    P.layer((g) => {
      g.fillStyle = trunk;
      fillLimb(g, cx, box.y0 - 0.1, cx + box.w * 0.02, box.y0 + box.h * 0.25, cx, box.y0 + box.h * 0.52, box.w * 0.18, box.w * 0.08);
      const tips = [[-0.28, 0.68], [-0.15, 0.78], [0.02, 0.82], [0.2, 0.76], [0.3, 0.64]];
      for (const [tx, ty] of tips) {
        fillLimb(g, cx, box.y0 + box.h * 0.45, cx + box.w * tx * 0.5, box.y0 + box.h * (0.45 + (ty - 0.45) * 0.6),
          cx + box.w * tx, box.y0 + box.h * ty, box.w * 0.065, box.w * 0.024);
      }
      // Subtle hanging banyan aerial roots
      if (!blossom) {
        for (const rx of [-0.22, -0.12, 0.14, 0.24]) {
          g.fillRect(cx + box.w * rx, box.y0 + box.h * 0.22, box.w * 0.024, box.h * 0.26);
        }
      }
    }, trunk, { lip: 0.7, depth: 0.8 });

    // Big bold countable leaves (18-24 leaves, ~1/7 of crown width) + optional Phoenix flame blossoms!
    const accA = blossom || C.marigold;
    const accB = blossom ? '#f4a261' : '#e8dec0';
    P.layer((g) => {
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2 + rnd() * 0.35;
        const r = 0.2 + rnd() * 0.72;
        const lx = cx + Math.cos(a) * box.w * 0.38 * r;
        const ly = cy + Math.sin(a) * box.h * 0.27 * r;
        const sz = box.w * (0.12 + rnd() * 0.05);
        g.fillStyle = i % 3 === 0 ? shade(leaf, -0.25) : i % 3 === 1 ? accA : accB;
        fillLeaf(g, lx, ly, sz, a + (rnd() - 0.5) * 0.9, 0.38);
      }
    }, accA, { lip: 0.75, depth: 0.75 });

    // If blooming Phoenix Flame Tree (凤凰木), add vivid coral-crimson flower clusters across top canopy!
    if (blossom) {
      P.layer((g) => {
        for (let i = 0; i < 14; i++) {
          const a = rnd() * Math.PI * 2;
          const r = 0.15 + rnd() * 0.76;
          const fx = cx + Math.cos(a) * box.w * 0.37 * r;
          const fy = cy + box.h * 0.06 + Math.sin(a) * box.h * 0.24 * r;
          const rad = box.w * (0.042 + rnd() * 0.024);
          g.fillStyle = i % 4 === 0 ? '#f6d884' : blossom;
          for (let p = 0; p < 5; p++) {
            const pa = (p / 5) * Math.PI * 2;
            g.beginPath();
            g.arc(fx + Math.cos(pa) * rad * 0.7, fy + Math.sin(pa) * rad * 0.7, rad * 0.58, 0, Math.PI * 2);
            g.fill();
          }
        }
      }, blossom, { lip: 0.85, depth: 0.8 });
    }
    P.innerShade(C.ink, { alpha: 0.34, blurPx: 10 });
  };
}

/** Royal Coconut Palm Silhouette (chunky drooping frond fan on curved sturdy ringed trunk) */
export function shapePalm(rnd, { w = 5.4, h = 8.4 } = {}) {
  const pts = P2.fromDrawing((g) => {
    const D = P2.draw2;
    // Sturdy gently leaning trunk
    D.poly(g, [[-0.45, 0], [0.45, 0], [0.28, 4.8], [-0.28, 4.8]]);
    // 6 chunky drooping palm fronds
    const fronds = [
      [-1.95, 5.1, -0.5, 0.42], [-1.6, 6.2, 0.18, 0.4], [-0.55, 6.95, 0.75, 0.38],
      [0.55, 6.95, -0.75, 0.38], [1.6, 6.2, -0.18, 0.4], [1.95, 5.1, 0.5, 0.42],
    ];
    for (const [fx, fy, rot, r] of fronds) {
      g.save();
      g.translate(fx * 0.62, fy * 0.92);
      g.rotate(rot);
      D.ell(g, 0, 0, 1.32, r);
      g.restore();
    }
    D.ell(g, 0, 5.3, 0.75, 0.65);
  }, { w: 4.8, h: 7.4, res: 72, name: 'palm' });
  const sx = w / 4.8, sy = h / 7.4;
  return P2.roughen(pts.map(([x, y]) => [x * sx, y * sy]), rnd, { amp: 0.05 }).map(([x, y]) => [x, y < 0.06 ? 0 : y]);
}

export function paintPalm() {
  return (P) => {
    const { box } = P;
    const cx = (box.x0 + box.x1) / 2;
    paperBase(P, shade(C.palmLeaf, 0.14), shade(C.palmLeaf, -0.18), 0.8);

    // Ringed warm palm trunk
    P.layer((g) => {
      g.fillStyle = '#a88a68';
      fillLimb(g, cx, box.y0 - 0.1, cx + box.w * 0.02, box.y0 + box.h * 0.35, cx, box.y0 + box.h * 0.68, box.w * 0.16, box.w * 0.09);
      g.fillStyle = '#6e563e';
      for (let i = 1; i <= 7; i++) {
        const y = box.y0 + box.h * (i * 0.085);
        g.fillRect(cx - box.w * 0.08, y, box.w * 0.16, box.h * 0.018);
      }
    }, '#a88a68', { lip: 0.75, depth: 0.8 });

    // Layered frond ribs & sunlit gold-green leaflets + coconuts
    P.layer((g) => {
      const angs = [-2.5, -1.9, -1.2, -0.5, 0.2, 0.85];
      for (let i = 0; i < angs.length; i++) {
        const a = angs[i];
        const x1 = cx + Math.cos(a) * box.w * 0.46;
        const y1 = box.y0 + box.h * 0.76 + Math.sin(a) * box.h * 0.22;
        g.fillStyle = i % 2 ? shade(C.palmLeaf, 0.22) : shade(C.palmLeaf, -0.15);
        fillLeaf(g, (cx + x1) * 0.5, (box.y0 + box.h * 0.74 + y1) * 0.5, box.w * 0.42, a, 0.24);
      }
      g.fillStyle = '#8b5a2b';
      for (const [ox, oy] of [[-0.06, 0.67], [0.06, 0.66], [0, 0.63]]) {
        g.beginPath();
        g.arc(cx + box.w * ox, box.y0 + box.h * oy, box.w * 0.052, 0, Math.PI * 2);
        g.fill();
      }
    }, shade(C.palmLeaf, 0.18), { lip: 0.8, depth: 0.8 });
    P.innerShade(C.ink, { alpha: 0.3, blurPx: 8 });
  };
}

/** Coastal Bald Cypress (落羽杉) Silhouette & Print — 4 stacked scalloped foliage tiers */
export function shapeCypress(rnd, { w = 4.2, h = 8.4 } = {}) {
  const pts = P2.fromDrawing((g) => {
    const D = P2.draw2;
    D.rect(g, -0.28, 0, 0.56, 2.2, 0.06);
    const tiers = [
      [1.85, 1.5, 2.1], [1.55, 3.0, 2.0], [1.2, 4.4, 1.9], [0.82, 5.7, 1.8],
    ];
    for (const [rw, y0, th] of tiers) {
      D.poly(g, [[-rw, y0], [rw, y0], [rw * 0.35, y0 + th], [-rw * 0.35, y0 + th]]);
      D.ell(g, 0, y0 + th * 0.85, rw * 0.42, th * 0.26);
    }
  }, { w: 4.0, h: 7.8, res: 72, name: 'cypress' });
  const sx = w / 4.0, sy = h / 7.8;
  return P2.roughen(pts.map(([x, y]) => [x * sx, y * sy]), rnd, { amp: 0.05 }).map(([x, y]) => [x, y < 0.06 ? 0 : y]);
}

export function paintCypress({ leaf = C.cypressLeaf, accent = '#b8763e' } = {}) {
  return (P) => {
    const { box } = P;
    const cx = (box.x0 + box.x1) / 2;
    paperBase(P, shade(leaf, 0.12), shade(leaf, -0.2), 0.85);
    P.layer((g) => {
      g.fillStyle = C.cedarDark;
      g.fillRect(cx - box.w * 0.09, box.y0, box.w * 0.18, box.h * 0.32);
    }, C.cedarDark, { lip: 0.7, depth: 0.75 });
    for (let t = 0; t < 4; t++) {
      const y0 = box.y0 + box.h * (0.2 + t * 0.18);
      const rw = box.w * (0.44 - t * 0.085);
      const col = t === 3 ? mix(leaf, accent, 0.42) : shade(leaf, -0.06 + t * 0.08);
      P.layer((g) => {
        g.fillStyle = col;
        g.beginPath();
        g.moveTo(cx - rw, y0);
        g.quadraticCurveTo(cx, y0 - box.h * 0.04, cx + rw, y0);
        g.lineTo(cx, y0 + box.h * 0.22);
        g.closePath();
        g.fill();
      }, col, { lip: 0.85, depth: 0.85 });
    }
    P.innerShade(C.ink, { alpha: 0.34, blurPx: 9 });
  };
}

/** Bougainvillea / Subtropical Flowering Shrub Print */
export function paintBougainvillea({ leaf = C.bushJade, flower = C.bougainvillea } = {}) {
  return (P) => {
    const { box, r: rnd } = P;
    const cx = (box.x0 + box.x1) / 2;
    paperBase(P, shade(leaf, 0.12), shade(leaf, -0.18), 0.85);
    P.layer((g) => {
      g.fillStyle = mix(leaf, '#e6dfb8', 0.28);
      g.beginPath();
      g.ellipse(cx, box.y0 + box.h * 0.46, box.w * 0.36, box.h * 0.32, 0, 0, Math.PI * 2);
      g.fill();
    }, mix(leaf, '#e6dfb8', 0.28), { lip: 0.8, depth: 0.75 });

    // Countable bold flowers & cream buds
    P.layer((g) => {
      for (let i = 0; i < 11; i++) {
        const fx = box.x0 + box.w * (0.14 + rnd() * 0.72);
        const fy = box.y0 + box.h * (0.22 + rnd() * 0.62);
        const r = box.w * (0.045 + rnd() * 0.025);
        g.fillStyle = i % 3 === 0 ? '#f6e7c4' : flower;
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * Math.PI * 2;
          g.beginPath();
          g.arc(fx + Math.cos(a) * r * 0.65, fy + Math.sin(a) * r * 0.65, r * 0.55, 0, Math.PI * 2);
          g.fill();
        }
        g.fillStyle = C.goldPlaque;
        g.beginPath();
        g.arc(fx, fy, r * 0.32, 0, Math.PI * 2);
        g.fill();
      }
    }, flower, { lip: 0.75, depth: 0.75 });
    P.innerShade(C.ink, { alpha: 0.3, blurPx: 8 });
  };
}

/** Layered Garden Hillock / Ocean Island Flower Sea Sail Print */
export function paintFloralHill({ base = C.banyanLight, crest = '#f4ebd4', flower = null } = {}) {
  return (P) => {
    const { box, r: rnd } = P;
    paperBase(P, shade(base, 0.14), shade(base, -0.2), 0.85);
    // Sunlit upper ridge band + darker lower foliage terrace step (3 value steps!)
    P.layer((g) => {
      g.fillStyle = mix(base, crest, 0.44);
      g.beginPath();
      g.ellipse((box.x0 + box.x1) / 2, box.y1 - box.h * 0.26, box.w * 0.44, box.h * 0.28, 0, 0, Math.PI * 2);
      g.fill();
    }, mix(base, crest, 0.44), { lip: 0.85, depth: 0.75 });

    // Darker contrasting leaf sprigs across the hill face
    const darkSprig = shade(base, -0.38);
    P.layer((g) => {
      g.fillStyle = darkSprig;
      for (let i = 0; i < 16; i++) {
        const sx = box.x0 + box.w * (0.08 + rnd() * 0.84);
        const sy = box.y0 + box.h * (0.1 + rnd() * 0.62);
        fillLeaf(g, sx, sy, box.w * (0.08 + rnd() * 0.04), (rnd() - 0.5) * 1.4, 0.35);
      }
    }, darkSprig, { lip: 0.6, depth: 0.7 });

    if (flower) {
      P.layer((g) => {
        for (let i = 0; i < 22; i++) {
          const fx = box.x0 + box.w * (0.08 + rnd() * 0.84);
          const fy = box.y0 + box.h * (0.16 + rnd() * 0.66);
          const r = box.w * (0.036 + rnd() * 0.024);
          g.fillStyle = i % 3 === 0 ? crest : flower;
          for (let p = 0; p < 5; p++) {
            const a = (p / 5) * Math.PI * 2;
            g.beginPath();
            g.arc(fx + Math.cos(a) * r * 0.55, fy + Math.sin(a) * r * 0.55, r * 0.52, 0, Math.PI * 2);
            g.fill();
          }
          g.fillStyle = C.ink;
          g.beginPath();
          g.arc(fx, fy, r * 0.26, 0, Math.PI * 2);
          g.fill();
        }
      }, flower, { lip: 0.7, depth: 0.7 });
    }
    P.innerShade(shade(base, -0.58), { alpha: 0.36, blurPx: 10 });
  };
}

/** Xiamen Coastal Granite Rock Outcrop Print */
export function paintCoastalRock({ color = '#b5ab98' } = {}) {
  return (P) => {
    const { box } = P;
    paperBase(P, shade(color, 0.14), shade(color, -0.12), 0.85);
    P.layer((g) => {
      g.fillStyle = shade(color, -0.24);
      g.beginPath();
      g.moveTo(box.x0 + box.w * 0.54, box.y1);
      g.lineTo(box.x1 + 0.1, box.y0 - 0.1);
      g.lineTo(box.x0 + box.w * 0.4, box.y0 - 0.1);
      g.closePath();
      g.fill();
    }, shade(color, -0.24), { lip: 0.7, depth: 0.8 });
    P.marks('dot', { color: '#5b5244', alpha: 0.28, size: 0.025, density: 0.5 });
    P.innerShade(C.ink, { alpha: 0.32, blurPx: 8 });
  };
}

/** Moored Minnan Painted Paper Sampan Boat */
export function shapeSampan() {
  return P2.fromDrawing((g) => {
    const D = P2.draw2;
    D.poly(g, [[-1.2, 0.42], [1.2, 0.42], [0.82, 0], [-0.82, 0]]);
    D.rect(g, -0.05, 0.38, 0.1, 1.55);
    D.poly(g, [[0.02, 0.52], [0.02, 1.85], [0.95, 0.62]]);
    D.poly(g, [[-0.04, 0.62], [-0.04, 1.52], [-0.58, 0.7]]);
  }, { w: 2.5, h: 2.0, res: 72, name: 'sampan' });
}

export function paintSampan({ hull = C.minnanBrick, stripe = C.glazeTile } = {}) {
  return (P) => {
    const { box } = P;
    paperBase(P, '#f4ead4', '#e4d5b8', 0.8);
    P.layer((g) => {
      g.fillStyle = stripe;
      for (let i = 0; i < 4; i++) {
        g.fillRect(box.x0, box.y0 + box.h * (0.35 + i * 0.14), box.w, box.h * 0.06);
      }
    }, stripe, { lip: 0.5, depth: 0.5 });
    P.layer((g) => {
      g.fillStyle = hull;
      g.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.24);
      g.fillStyle = C.goldPlaque;
      g.fillRect(box.x0 - 0.1, box.y0 + box.h * 0.16, box.w + 0.2, box.h * 0.045);
    }, hull, { lip: 0.75, depth: 0.8 });
    P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 });
  };
}

/** Coastal White Egret (厦门市鸟 · 白鹭) */
export function shapeEgret() {
  return P2.fromDrawing((g) => {
    const D = P2.draw2;
    D.rect(g, -0.18, 0, 0.12, 0.55);
    D.rect(g, 0.06, 0, 0.12, 0.55);
    D.ell(g, 0, 0.72, 0.45, 0.28);
    D.rect(g, 0.24, 0.82, 0.16, 0.48, 0.06);
    D.ell(g, 0.34, 1.32, 0.18, 0.14);
    D.poly(g, [[0.46, 1.38], [0.76, 1.3], [0.46, 1.24]]);
  }, { w: 1.4, h: 1.5, res: 72, name: 'egret' });
}

export function paintEgret() {
  return (P) => {
    const { box } = P;
    paperBase(P, '#f8f2e4', '#e4dcc8', 0.75);
    P.layer((g) => {
      g.fillStyle = '#d4cbb8';
      g.beginPath();
      g.ellipse(box.x0 + box.w * 0.42, box.y0 + box.h * 0.48, box.w * 0.24, box.h * 0.14, -0.2, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = C.marigold;
      g.fillRect(box.x0 + box.w * 0.72, box.y0 + box.h * 0.8, box.w * 0.26, box.h * 0.1);
      g.fillStyle = '#5a4e3e';
      g.fillRect(box.x0 + box.w * 0.32, box.y0, box.w * 0.32, box.h * 0.36);
    }, '#d4cbb8', { lip: 0.65, depth: 0.65 });
    P.innerShade('#6e6250', { alpha: 0.25, blurPx: 5 });
  };
}

// ---- 3. Additional Regional Garden & Island Prints ----

/** Northern Imperial Garden Wall (北方园区 · 沈阳园: crimson wall, marble base, golden bracket frieze) */
export function paintNorthernPalace({ plaque = '沈阳园' } = {}) {
  return (P) => {
    const { box } = P;
    paperBase(P, shade(C.royalRed, 0.08), shade(C.royalRed, -0.18), 0.8);
    // White marble plinth + blue-green imperial Dougong eaves band
    P.layer((g) => {
      g.fillStyle = C.whiteGranite;
      g.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.2);
      g.fillStyle = '#325a68';
      g.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.18, box.w + 0.2, box.h * 0.18);
      g.fillStyle = C.royalGold;
      g.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.22, box.w + 0.2, box.h * 0.05);
    }, '#325a68', { lip: 0.8, depth: 0.85 });

    for (let i = 0; i < 3; i++) {
      const wx = box.x0 + box.w * (0.12 + i * 0.28);
      drawGlowingWindow(P, wx, box.y0 + box.h * 0.28, box.w * 0.2, box.h * 0.4, {
        frame: C.royalGold, pane: C.windowGlow,
      });
    }
    if (plaque) {
      const pw = box.w * 0.32, ph = box.h * 0.17;
      const px = box.x0 + (box.w - pw) / 2, py = box.y1 - box.h * 0.36;
      P.layer((g) => {
        g.fillStyle = '#1c344a';
        g.fillRect(px, py, pw, ph);
        g.strokeStyle = C.royalGold;
        g.lineWidth = Math.max(0.03, ph * 0.1);
        g.strokeRect(px + ph * 0.08, py + ph * 0.08, pw - ph * 0.16, ph - ph * 0.16);
      }, '#1c344a', { lip: 0.7, depth: 0.8 });
      P.draw((g) => {
        g.save();
        g.translate(px + pw / 2, py + ph / 2);
        g.scale(1, -1);
        g.fillStyle = '#ffe588';
        g.font = `700 ${ph * 0.56}px "Songti SC","Noto Serif SC",Georgia,serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(plaque, 0, 0);
        g.restore();
      });
    }
    P.innerShade(C.ink, { alpha: 0.32, blurPx: 8 });
  };
}

/** Lingnan Cantonese Courtyard Wall (岭南园: grey-brick plinth, cream plaster, jade-green Manchu stained-glass windows) */
export function paintLingnanWall({ windows = 3 } = {}) {
  return (P) => {
    const { box } = P;
    paperBase(P, '#ede4d2', '#d6cbb6', 0.85);
    P.marks('brick', { color: '#9c9484', alpha: 0.32, size: 0.065 });
    P.layer((g) => {
      g.fillStyle = '#62706e';
      g.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.24);
      g.fillStyle = C.lingnanJade;
      g.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.14, box.w + 0.2, box.h * 0.14);
    }, C.lingnanJade, { lip: 0.75, depth: 0.8 });

    const pad = box.w * 0.1, span = box.w - pad * 2, ww = (span / windows) * 0.64;
    for (let i = 0; i < windows; i++) {
      const cx = box.x0 + pad + ((i + 0.5) * span) / windows;
      drawGlowingWindow(P, cx - ww / 2, box.y0 + box.h * 0.34, ww, box.h * 0.4, {
        frame: C.lingnanJade, pane: i % 2 ? '#ffd26a' : '#8ed0c4', arch: true,
      });
    }
    P.innerShade(C.ink, { alpha: 0.28, blurPx: 8 });
  };
}

/** Children's Park Striped Carnival Awning (儿童乐园彩色遮阳篷) */
export function paintKidsCanopy() {
  return (P) => {
    const { box } = P;
    paperBase(P, '#f4ebd4', '#e4d6b8', 0.75);
    const cols = [C.flameRed, '#f4e7c8', C.marigold, '#5a94b4', C.bougainvillea, '#f4e7c8'];
    P.layer((g) => {
      for (let i = 0; i < 6; i++) {
        g.fillStyle = cols[i % cols.length];
        g.fillRect(box.x0 + (box.w * i) / 6, box.y0 - 0.1, box.w / 6 + 0.02, box.h + 0.2);
      }
      g.fillStyle = C.goldPlaque;
      g.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.12);
    }, C.flameRed, { lip: 0.7, depth: 0.75 });
    P.innerShade(C.ink, { alpha: 0.26, blurPx: 7 });
  };
}

/** Wetland Reed Thatch Roof (D岛湿地观鸟亭茅草坡顶) */
export function paintWetlandThatch() {
  return (P) => {
    const { box } = P;
    paperBase(P, '#d4b472', '#a88444', 0.88);
    P.marks('hatch', { color: '#6e4e24', alpha: 0.45, size: 0.055, angle: 0.1 });
    P.layer((g) => {
      for (let row = 0; row < 4; row++) {
        g.fillStyle = row % 2 ? '#c49e58' : '#b28c4a';
        g.fillRect(box.x0 - 0.1, box.y0 + box.h * (row * 0.24), box.w + 0.2, box.h * 0.18);
      }
      g.fillStyle = C.cedarDark;
      g.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.1, box.w + 0.2, box.h * 0.1);
    }, '#c49e58', { lip: 0.8, depth: 0.8 });
    P.innerShade(C.ink, { alpha: 0.34, blurPx: 8 });
  };
}

// ---- 4. Distinctive Top-30 Signature Prints ----

/** White Botanical Conservatory Glass Dome Slice (沙生植物馆白色穹顶温室) */
export function paintConservatoryDome(sliceIdx = 0) {
  return (P) => {
    const { box } = P;
    const cx = (box.x0 + box.x1) / 2;
    paperBase(P, '#eef4f5', '#c8dce0', 0.55);
    // Curved steel white greenhouse ribs & sunlit glass panes
    P.layer((g) => {
      g.fillStyle = '#a2cbd4';
      g.beginPath();
      g.ellipse(cx, box.y0 + box.h * 0.12, box.w * 0.44, box.h * 0.78, 0, 0, Math.PI, false);
      g.fill();
      g.strokeStyle = '#f6f2e8';
      g.lineWidth = Math.max(0.08, box.w * 0.032);
      for (let i = -2; i <= 2; i++) {
        g.beginPath();
        g.moveTo(cx + i * box.w * 0.16, box.y0);
        g.quadraticCurveTo(cx + i * box.w * 0.1, box.y0 + box.h * 0.55, cx, box.y1);
        g.stroke();
      }
      for (let r = 1; r <= 3; r++) {
        g.beginPath();
        g.moveTo(box.x0, box.y0 + box.h * (r * 0.24));
        g.lineTo(box.x1, box.y0 + box.h * (r * 0.24));
        g.stroke();
      }
      g.fillStyle = C.whiteGranite;
      g.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.14);
    }, '#f6f2e8', { lip: 0.7, depth: 0.7 });
    // Warm greenhouse glow at dusk/night!
    if (sliceIdx % 2 === 0) {
      P.glow((g) => {
        g.beginPath();
        g.ellipse(cx, box.y0 + box.h * 0.18, box.w * 0.34, box.h * 0.62, 0, 0, Math.PI, false);
        g.fill();
      });
    }
    P.innerShade('#4a6670', { alpha: 0.26, blurPx: 8 });
  };
}

/** Pleated Paper Saguaro Cactus Print (沙生植物馆巨型仙人掌) */
export function paintSaguaroCactus() {
  return (P) => {
    const { box } = P;
    paperBase(P, '#5d8e5c', '#3c6842', 0.8);
    P.layer((g) => {
      g.fillStyle = '#79a86e';
      for (let i = 0; i < 5; i++) {
        g.fillRect(box.x0 + box.w * (0.16 + i * 0.16), box.y0, box.w * 0.05, box.h);
      }
      // Golden desert cactus blooms on tips!
      g.fillStyle = C.marigold;
      for (const [fx, fy] of [[0.5, 0.94], [0.22, 0.68], [0.78, 0.74]]) {
        g.beginPath();
        g.arc(box.x0 + box.w * fx, box.y0 + box.h * fy, box.w * 0.09, 0, Math.PI * 2);
        g.fill();
      }
    }, '#79a86e', { lip: 0.7, depth: 0.7 });
    P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 });
  };
}

/** Macau St. Paul's Ruins Baroque Sandstone Facade (澳门园 · 大三巴牌坊) */
export function paintMacauRuins() {
  return (P) => {
    const { box } = P;
    paperBase(P, '#ebd8b2', '#c8af82', 0.85);
    P.marks('brick', { color: '#8f754e', alpha: 0.38, size: 0.048 });
    // Horizontal baroque entablature cornices & classical pilasters
    P.layer((g) => {
      g.fillStyle = '#f5e8cc';
      for (const y of [0.34, 0.58, 0.78]) {
        g.fillRect(box.x0 - 0.1, box.y0 + box.h * y, box.w + 0.2, box.h * 0.055);
      }
      g.fillStyle = '#d8c094';
      for (const x of [0.08, 0.26, 0.42, 0.58, 0.74, 0.9]) {
        g.fillRect(box.x0 + box.w * x - box.w * 0.025, box.y0, box.w * 0.05, box.h * 0.78);
      }
      // Baroque carved statue niches & gilded upper rosette
      g.fillStyle = '#7c623f';
      for (const nx of [0.34, 0.5, 0.66]) {
        g.fillRect(box.x0 + box.w * nx - box.w * 0.04, box.y0 + box.h * 0.42, box.w * 0.08, box.h * 0.13);
      }
      g.fillStyle = C.goldPlaque;
      g.beginPath();
      g.arc(box.x0 + box.w * 0.5, box.y0 + box.h * 0.69, box.w * 0.06, 0, Math.PI * 2);
      g.fill();
    }, '#f5e8cc', { lip: 0.85, depth: 0.85 });
    // Warm architectural uplight glow on arches & pediment
    P.glow((g) => {
      g.fillRect(box.x0 + box.w * 0.36, box.y0 + box.h * 0.62, box.w * 0.28, box.h * 0.14);
    });
    P.innerShade(C.ink, { alpha: 0.34, blurPx: 8 });
  };
}

/** Sichuan Bamboo Grove Print (巴蜀园 · 翠竹林) */
export function paintBambooGrove() {
  return (P) => {
    const { box, r: rnd } = P;
    paperBase(P, '#5d8e58', '#3c6842', 0.8);
    // Segmented pale jade bamboo culms
    P.layer((g) => {
      const stalks = [0.22, 0.38, 0.54, 0.72, 0.84];
      for (const sx of stalks) {
        const x = box.x0 + box.w * sx;
        g.fillStyle = sx === 0.54 ? '#90b672' : '#739f62';
        g.fillRect(x - box.w * 0.04, box.y0, box.w * 0.08, box.h);
        g.fillStyle = '#335234';
        for (let k = 1; k <= 5; k++) {
          g.fillRect(x - box.w * 0.05, box.y0 + box.h * (k * 0.17), box.w * 0.1, box.h * 0.022);
        }
      }
    }, '#739f62', { lip: 0.75, depth: 0.75 });
    // Crisp pointed bamboo leaf fans
    P.layer((g) => {
      for (let i = 0; i < 18; i++) {
        const lx = box.x0 + box.w * (0.1 + rnd() * 0.8);
        const ly = box.y0 + box.h * (0.35 + rnd() * 0.6);
        g.fillStyle = i % 3 === 0 ? '#a8ca82' : '#4a7a4a';
        fillLeaf(g, lx, ly, box.w * 0.22, (rnd() - 0.5) * 1.4, 0.22);
      }
    }, '#a8ca82', { lip: 0.7, depth: 0.7 });
    P.innerShade(C.ink, { alpha: 0.3, blurPx: 7 });
  };
}

/** Xi'an Tang City Gate Wall (西安园 · 大唐古城阙楼) */
export function paintXianGate() {
  return (P) => {
    const { box } = P;
    paperBase(P, '#8a867c', '#635f56', 0.85);
    P.marks('brick', { color: '#3f3b34', alpha: 0.5, size: 0.055 });
    P.layer((g) => {
      // Crenellated stone parapet + crimson Tang watchtower band
      g.fillStyle = '#aba69a';
      g.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.24, box.w + 0.2, box.h * 0.24);
      g.fillStyle = C.royalRed;
      g.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.32, box.w + 0.2, box.h * 0.09);
      g.fillStyle = C.goldPlaque;
      g.fillRect(box.x0 + box.w * 0.36, box.y1 - box.h * 0.22, box.w * 0.28, box.h * 0.14);
    }, C.royalRed, { lip: 0.75, depth: 0.8 });
    P.draw((g) => {
      g.save();
      g.translate((box.x0 + box.x1) / 2, box.y1 - box.h * 0.15);
      g.scale(1, -1);
      g.fillStyle = '#4f1712';
      g.font = `700 ${box.h * 0.1}px "Songti SC","Noto Serif SC",Georgia,serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('长安城', 0, 0);
      g.restore();
    });
    P.innerShade(C.ink, { alpha: 0.34, blurPx: 8 });
  };
}

/** Petrified Fossil Wood Monolith Print (木化石园 · 硅化木石林) */
export function paintFossilWood(tone = '#9e8870') {
  return (P) => {
    const { box } = P;
    paperBase(P, shade(tone, 0.15), shade(tone, -0.18), 0.9);
    // Vertical petrified bark ridges & warm agate-cream mineral veins
    P.layer((g) => {
      g.fillStyle = shade(tone, -0.32);
      g.fillRect(box.x0 + box.w * 0.52, box.y0, box.w * 0.48, box.h);
      g.fillStyle = mix(tone, '#f2e6ce', 0.5);
      for (let i = 0; i < 4; i++) {
        g.fillRect(box.x0 + box.w * (0.14 + i * 0.2), box.y0, box.w * 0.045, box.h * (0.75 + (i % 2) * 0.2));
      }
    }, shade(tone, -0.32), { lip: 0.75, depth: 0.8 });
    P.marks('hatch', { color: '#3f3022', alpha: 0.35, size: 0.06, angle: 1.5 });
    P.innerShade(C.ink, { alpha: 0.35, blurPx: 8 });
  };
}

/** Taiwan Sun-Moon Pavilion Wall (台湾园 · 日月潭宝岛亭) */
export function paintTaiwanWall() {
  return (P) => {
    const { box } = P;
    paperBase(P, '#ecdcc2', '#d2be9e', 0.8);
    P.layer((g) => {
      g.fillStyle = C.flameRed;
      g.fillRect(box.x0, box.y0, box.w * 0.16, box.h);
      g.fillRect(box.x1 - box.w * 0.16, box.y0, box.w * 0.16, box.h);
      g.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.2, box.w + 0.2, box.h * 0.2);
      // Geometric indigenous diamond motif band along frieze
      g.fillStyle = C.goldPlaque;
      for (let i = 0; i < 4; i++) {
        const cx = box.x0 + box.w * (0.2 + i * 0.2);
        const cy = box.y1 - box.h * 0.1;
        g.beginPath();
        g.moveTo(cx, cy + box.h * 0.07);
        g.lineTo(cx + box.w * 0.06, cy);
        g.lineTo(cx, cy - box.h * 0.07);
        g.lineTo(cx - box.w * 0.06, cy);
        g.closePath();
        g.fill();
      }
    }, C.flameRed, { lip: 0.75, depth: 0.8 });
    drawGlowingWindow(P, box.x0 + box.w * 0.26, box.y0 + box.h * 0.22, box.w * 0.48, box.h * 0.48, {
      frame: '#6b221a', pane: C.windowGlow,
    });
    P.innerShade(C.ink, { alpha: 0.3, blurPx: 7 });
  };
}

// ---- 5. Park Cats, Benches & Signposts (Cute Paper Wildlife & Props) ----

/** Chunky Paper Park Cat Silhouette (小猫) */
export function shapeCat() {
  return P2.fromDrawing((g) => {
    const D = P2.draw2;
    D.rect(g, -0.45, 0, 0.2, 0.42, 0.06);
    D.rect(g, 0.25, 0, 0.2, 0.42, 0.06);
    D.ell(g, 0, 0.52, 0.56, 0.34);
    D.ell(g, 0.42, 0.88, 0.34, 0.3);
    D.poly(g, [[0.18, 1.05], [0.28, 1.32], [0.42, 1.12]]);
    D.poly(g, [[0.44, 1.12], [0.6, 1.32], [0.68, 1.04]]);
    D.rect(g, -0.68, 0.55, 0.22, 0.62, 0.1);
  }, { w: 1.7, h: 1.5, res: 64, name: 'paper-cat' });
}

export function paintCat({ coat = '#dc9348', patch = '#f6eedb' } = {}) {
  return (P) => {
    const { box } = P;
    paperBase(P, shade(coat, 0.1), shade(coat, -0.14), 0.78);
    P.layer((g) => {
      g.fillStyle = patch;
      g.beginPath(); g.ellipse(box.x0 + box.w * 0.52, box.y0 + box.h * 0.34, box.w * 0.24, box.h * 0.16, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = shade(coat, -0.35);
      for (const sx of [0.34, 0.46, 0.58]) {
        g.fillRect(box.x0 + box.w * sx, box.y0 + box.h * 0.42, box.w * 0.045, box.h * 0.15);
      }
      g.fillStyle = '#261810';
      g.beginPath(); g.arc(box.x0 + box.w * 0.67, box.y0 + box.h * 0.63, box.w * 0.032, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(box.x0 + box.w * 0.79, box.y0 + box.h * 0.63, box.w * 0.032, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#e48a98';
      g.beginPath(); g.arc(box.x0 + box.w * 0.73, box.y0 + box.h * 0.56, box.w * 0.028, 0, Math.PI * 2); g.fill();
    }, patch, { lip: 0.65, depth: 0.65 });
    P.innerShade(C.ink, { alpha: 0.28, blurPx: 5 });
  };
}

/** Wooden Garden Bench Silhouette & Print (公园长椅) */
export function shapeBench() {
  return P2.fromDrawing((g) => {
    const D = P2.draw2;
    D.rect(g, -1.05, 0, 0.24, 0.92, 0.04);
    D.rect(g, 0.81, 0, 0.24, 0.92, 0.04);
    D.rect(g, -1.2, 0.44, 2.4, 0.3, 0.06);
    D.rect(g, -1.16, 0.72, 2.32, 0.5, 0.08);
  }, { w: 2.6, h: 1.4, res: 56, name: 'park-bench' });
}

export function paintBench() {
  return (P) => {
    const { box } = P;
    paperBase(P, shade(C.cedarWood, 0.14), shade(C.cedarWood, -0.15), 0.82);
    P.layer((g) => {
      g.fillStyle = C.cedarDark;
      g.fillRect(box.x0, box.y0, box.w, box.h * 0.34);
      g.fillStyle = '#b47846';
      g.fillRect(box.x0, box.y0 + box.h * 0.54, box.w, box.h * 0.16);
      g.fillRect(box.x0, box.y0 + box.h * 0.76, box.w, box.h * 0.16);
    }, '#b47846', { lip: 0.7, depth: 0.7 });
    P.innerShade(C.ink, { alpha: 0.3, blurPx: 5 });
  };
}

/** Handcrafted Wooden Park Signpost (园路指示牌) */
export function shapeSignpost() {
  return P2.fromDrawing((g) => {
    const D = P2.draw2;
    D.rect(g, -0.14, 0, 0.28, 2.2, 0.05);
    D.poly(g, [[-0.85, 1.45], [0.75, 1.45], [1.05, 1.65], [0.75, 1.85], [-0.85, 1.85]]);
    D.poly(g, [[-1.02, 1.05], [-0.72, 0.86], [0.72, 0.86], [0.72, 1.24], [-0.72, 1.24]]);
  }, { w: 2.3, h: 2.4, res: 56, name: 'park-sign' });
}

export function paintSignpost() {
  return (P) => {
    const { box } = P;
    paperBase(P, '#c29258', '#8f6234', 0.82);
    P.layer((g) => {
      g.fillStyle = '#f2e6cc';
      g.fillRect(box.x0 + box.w * 0.18, box.y0 + box.h * 0.64, box.w * 0.62, box.h * 0.1);
      g.fillRect(box.x0 + box.w * 0.22, box.y0 + box.h * 0.4, box.w * 0.54, box.h * 0.1);
    }, '#f2e6cc', { lip: 0.65, depth: 0.65 });
    P.innerShade(C.ink, { alpha: 0.28, blurPx: 5 });
  };
}

/** Handcrafted Classical Park Streetlamp (中式/闽南园林路灯 — glowing warm paper lantern!) */
export function shapeLamp() {
  return P2.fromDrawing((g) => {
    const D = P2.draw2;
    D.rect(g, -0.32, 0, 0.64, 0.26, 0.06);
    D.rect(g, -0.11, 0.2, 0.22, 2.35, 0.04);
    D.rect(g, -0.36, 2.42, 0.72, 0.72, 0.1);
    D.poly(g, [[-0.56, 3.06], [0, 3.55], [0.56, 3.06]]);
  }, { w: 1.3, h: 3.7, res: 56, name: 'park-lamp' });
}

export function paintLamp() {
  return (P) => {
    const { box } = P;
    paperBase(P, '#5a4332', '#3a281c', 0.75);
    P.layer((g) => {
      g.fillStyle = C.graniteShade;
      g.fillRect(box.x0, box.y0, box.w, box.h * 0.1);
      g.fillStyle = '#f8d278';
      g.fillRect(box.x0 + box.w * 0.26, box.y0 + box.h * 0.68, box.w * 0.48, box.h * 0.16);
      g.fillStyle = C.glazeTile;
      g.fillRect(box.x0, box.y0 + box.h * 0.84, box.w, box.h * 0.16);
    }, '#f8d278', { lip: 0.65, depth: 0.65 });
    P.glow((g) => {
      g.fillRect(box.x0 + box.w * 0.28, box.y0 + box.h * 0.69, box.w * 0.44, box.h * 0.14);
    });
    P.innerShade(C.ink, { alpha: 0.26, blurPx: 5 });
  };
}

/** Graceful Weeping Willow Silhouette & Print (江南水乡 · 垂柳) */
export function shapeWillow(rnd, { w = 5.8, h = 7.6 } = {}) {
  const pts = P2.fromDrawing((g) => {
    const D = P2.draw2;
    D.rect(g, -0.42, 0, 0.84, 3.6, 0.16);
    // Arching domed willow canopy with soft drooping curtain lobes reaching low!
    D.ell(g, 0, 5.1, 2.35, 1.95);
    D.ell(g, -1.85, 3.45, 0.88, 1.9);
    D.ell(g, 1.85, 3.45, 0.88, 1.9);
    D.ell(g, -0.95, 3.0, 0.85, 1.85);
    D.ell(g, 0.95, 3.0, 0.85, 1.85);
  }, { w: 5.8, h: 7.4, res: 64, name: 'weeping-willow' });
  const sx = w / 5.8, sy = h / 7.4;
  return P2.roughen(pts.map(([x, y]) => [x * sx, y * sy]), rnd, { amp: 0.05 }).map(([x, y]) => [x, y < 0.06 ? 0 : y]);
}

export function paintWillow() {
  return (P) => {
    const { box, r: rnd } = P;
    const cx = (box.x0 + box.x1) / 2;
    paperBase(P, '#8db06c', '#5b824e', 0.8);
    // Warm leaning willow trunk peeking between drooping curtains
    P.layer((g) => {
      g.fillStyle = C.cedarDark;
      fillLimb(g, cx, box.y0 - 0.1, cx + box.w * 0.04, box.y0 + box.h * 0.3, cx, box.y0 + box.h * 0.56, box.w * 0.15, box.w * 0.07);
    }, C.cedarDark, { lip: 0.7, depth: 0.75 });
    // Cascading vertical willow frond ribbons in 3 fresh paper-green steps!
    P.layer((g) => {
      for (let i = 0; i < 11; i++) {
        const fx = box.x0 + box.w * (0.1 + i * 0.08);
        const topY = box.y0 + box.h * (0.72 + Math.sin((i / 10) * Math.PI) * 0.22);
        const botY = box.y0 + box.h * (0.16 + (i % 3) * 0.08);
        g.fillStyle = i % 3 === 0 ? '#a8c67e' : i % 3 === 1 ? '#729a5c' : '#537a46';
        g.fillRect(fx - box.w * 0.032, botY, box.w * 0.064, topY - botY);
        for (let k = 0; k < 4; k++) {
          const ly = botY + ((topY - botY) * (k + 0.5)) / 4;
          fillLeaf(g, fx + (rnd() - 0.5) * box.w * 0.04, ly, box.w * 0.11, -Math.PI / 2 + (rnd() - 0.5) * 0.4, 0.24);
        }
      }
    }, '#a8c67e', { lip: 0.75, depth: 0.75 });
    P.innerShade(C.ink, { alpha: 0.28, blurPx: 8 });
  };
}

/** Swan Café Facade Print (天鹅湖咖啡馆 — warm cream plaster, sage trim, striped awning, warm windows!) */
export function paintSwanCafe({ plaque = '天鹅湖咖啡馆' } = {}) {
  return (P) => {
    const { box } = P;
    paperBase(P, '#f4ecdc', '#ded0b6', 0.8);
    // Lower sage wainscoting + striped coral/cream cafe awning
    P.layer((g) => {
      g.fillStyle = '#5a8474';
      g.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.24);
      g.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.14, box.w + 0.2, box.h * 0.14);
      // Striped café awning band!
      const ay = box.y1 - box.h * 0.34, ah = box.h * 0.16;
      for (let i = 0; i < 8; i++) {
        g.fillStyle = i % 2 === 0 ? C.minnanBrick : '#fbf4e4';
        g.fillRect(box.x0 + (box.w * i) / 8, ay, box.w / 8 + 0.02, ah);
      }
    }, '#5a8474', { lip: 0.8, depth: 0.85 });

    // Glowing cozy café windows & glass door
    drawGlowingWindow(P, box.x0 + box.w * 0.1, box.y0 + box.h * 0.28, box.w * 0.26, box.h * 0.34, { frame: '#446658', pane: '#ffd67a', arch: true });
    drawGlowingWindow(P, box.x0 + box.w * 0.64, box.y0 + box.h * 0.28, box.w * 0.26, box.h * 0.34, { frame: '#446658', pane: '#ffd67a', arch: true });
    drawGlowingWindow(P, box.x0 + box.w * 0.42, box.y0 + box.h * 0.04, box.w * 0.16, box.h * 0.56, { frame: C.cedarDark, pane: '#ffe094' });

    if (plaque) {
      const pw = box.w * 0.44, ph = box.h * 0.15;
      const px = box.x0 + (box.w - pw) / 2, py = box.y1 - box.h * 0.17;
      P.layer((g) => {
        g.fillStyle = '#3b584c';
        g.fillRect(px, py, pw, ph);
        g.strokeStyle = C.goldPlaque;
        g.lineWidth = Math.max(0.03, ph * 0.1);
        g.strokeRect(px + ph * 0.08, py + ph * 0.08, pw - ph * 0.16, ph - ph * 0.16);
      }, '#3b584c', { lip: 0.7, depth: 0.8 });
      P.draw((g) => {
        g.save();
        g.translate(px + pw / 2, py + ph / 2);
        g.scale(1, -1);
        g.fillStyle = '#fff0c4';
        g.font = `700 ${ph * 0.54}px "Songti SC","Noto Serif SC",Georgia,serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(plaque, 0, 0);
        g.restore();
      });
    }
    P.innerShade(C.ink, { alpha: 0.28, blurPx: 8 });
  };
}

/** Jiangnan Black-Canopy Wupeng Boat (乌篷船) */
export function shapeWupengBoat() {
  return P2.fromDrawing((g) => {
    const D = P2.draw2;
    D.poly(g, [[-1.35, 0.36], [1.35, 0.36], [0.9, 0], [-0.9, 0]]);
    D.ell(g, 0, 0.44, 0.68, 0.44);
  }, { w: 2.9, h: 1.0, res: 56, name: 'wupeng-boat' });
}

export function paintWupengBoat() {
  return (P) => {
    const { box } = P;
    paperBase(P, C.cedarWood, C.cedarDark, 0.8);
    P.layer((g) => {
      g.fillStyle = '#333a42';
      g.beginPath(); g.ellipse((box.x0 + box.x1) / 2, box.y0 + box.h * 0.52, box.w * 0.26, box.h * 0.42, 0, 0, Math.PI, false); g.fill();
      g.fillStyle = '#e8dec6';
      g.fillRect(box.x0 + box.w * 0.12, box.y0 + box.h * 0.22, box.w * 0.76, box.h * 0.08);
    }, '#333a42', { lip: 0.7, depth: 0.7 });
    P.innerShade(C.ink, { alpha: 0.32, blurPx: 5 });
  };
}

// ---- 6. Eight High-Contrast Signature Prints (Beijing Blue Roof, Tulou, Lighthouse, Arch, Booth, Piano, Zen) ----

/** Imperial Sapphire-Blue Glazed Roof Tiles (北京园 · 天坛祈年殿蓝瓦) */
export function paintBlueGlazeRoof({ base = '#2e5c9e', ridge = C.royalGold, rows = 5 } = {}) {
  return (P) => {
    const { box } = P;
    paperBase(P, shade(base, 0.14), shade(base, -0.18), 0.72);
    scallopTiles(P, box, { color: base, rows });
    P.layer((g) => {
      g.fillStyle = ridge;
      g.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.12, box.w + 0.2, box.h * 0.12);
      g.fillStyle = '#1b3866';
      g.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.08);
    }, ridge, { lip: 0.75, depth: 0.8 });
    P.innerShade('#122240', { alpha: 0.36, blurPx: 9 });
  };
}

/** Fujian Circular Rammed-Earth Tulou Wall (闽台岛 · 福建圆形土楼夯土外墙) */
export function paintTulouWall() {
  return (P) => {
    const { box } = P;
    paperBase(P, '#d4aa72', '#a87d48', 0.88);
    P.marks('brick', { color: '#7a562c', alpha: 0.32, size: 0.065 });
    // Stone foundation + 2 upper tiers of dark-wood shuttered windows!
    P.layer((g) => {
      g.fillStyle = C.graniteShade;
      g.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.24);
      g.fillStyle = C.cedarDark;
      g.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.1, box.w + 0.2, box.h * 0.1);
    }, C.graniteShade, { lip: 0.75, depth: 0.8 });
    for (const wy of [0.46, 0.7]) {
      for (const wx of [0.22, 0.62]) {
        drawGlowingWindow(P, box.x0 + box.w * wx, box.y0 + box.h * wy, box.w * 0.18, box.h * 0.15, {
          frame: C.cedarDark, pane: C.windowGlow,
        });
      }
    }
    P.innerShade(C.ink, { alpha: 0.32, blurPx: 8 });
  };
}

/** Red-and-White Striped Coastal Lighthouse Wall (海洋岛 · 红白海滨灯塔) */
export function paintLighthouseWall() {
  return (P) => {
    const { box } = P;
    paperBase(P, '#fbf5e6', '#e4dbc6', 0.72);
    P.layer((g) => {
      for (let i = 0; i < 6; i++) {
        g.fillStyle = i % 2 === 0 ? C.flameRed : '#fbf5e6';
        g.fillRect(box.x0 - 0.1, box.y0 + (box.h * i) / 6, box.w + 0.2, box.h / 6 + 0.02);
      }
      g.fillStyle = C.slateTile;
      g.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.16, box.w + 0.2, box.h * 0.16);
    }, C.flameRed, { lip: 0.75, depth: 0.75 });
    // Glowing upper lighthouse lantern glass band!
    P.layer((g) => {
      g.fillStyle = '#ffe588';
      g.fillRect(box.x0 + box.w * 0.16, box.y1 - box.h * 0.14, box.w * 0.68, box.h * 0.11);
    }, '#ffe588', { lip: 0.5, depth: 0.5 });
    P.glow((g) => {
      g.fillRect(box.x0 + box.w * 0.12, box.y1 - box.h * 0.15, box.w * 0.76, box.h * 0.13);
    });
    P.innerShade(C.ink, { alpha: 0.28, blurPx: 7 });
  };
}

/** French Limestone Triumphal Arch Print (法国园 · 奶油白凯旋门) */
export function paintArcDeTriomphe() {
  return (P) => {
    const { box } = P;
    paperBase(P, '#f4ecd8', '#d6c8ac', 0.84);
    P.marks('brick', { color: '#9c8e72', alpha: 0.34, size: 0.05 });
    P.layer((g) => {
      g.fillStyle = '#fbf5e6';
      g.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.2, box.w + 0.2, box.h * 0.06);
      g.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.06, box.w + 0.2, box.h * 0.06);
      g.fillStyle = '#c4b496';
      // Classical sculpted relief medallions flanking the central arch
      for (const mx of [0.16, 0.84]) {
        g.beginPath(); g.arc(box.x0 + box.w * mx, box.y0 + box.h * 0.62, box.w * 0.075, 0, Math.PI * 2); g.fill();
        g.fillRect(box.x0 + box.w * (mx - 0.07), box.y0 + box.h * 0.22, box.w * 0.14, box.h * 0.26);
      }
      g.fillStyle = C.goldPlaque;
      g.fillRect(box.x0 + box.w * 0.24, box.y1 - box.h * 0.14, box.w * 0.52, box.h * 0.055);
    }, '#fbf5e6', { lip: 0.8, depth: 0.8 });
    P.innerShade(C.ink, { alpha: 0.3, blurPx: 8 });
  };
}

/** British Red K6 Telephone Box Wall (英国园 · 红色电话亭) */
export function paintBritishBooth() {
  return (P) => {
    const { box } = P;
    paperBase(P, '#d4362a', '#9c2018', 0.72);
    P.layer((g) => {
      g.fillStyle = '#f8f2e4';
      g.fillRect(box.x0 + box.w * 0.16, box.y0 + box.h * 0.2, box.w * 0.68, box.h * 0.58);
      g.fillStyle = '#c22a20';
      for (let i = 1; i <= 3; i++) {
        g.fillRect(box.x0 + box.w * 0.16, box.y0 + box.h * (0.2 + i * 0.145), box.w * 0.68, box.h * 0.03);
      }
      g.fillRect(box.x0 + box.w * 0.48, box.y0 + box.h * 0.2, box.w * 0.04, box.h * 0.58);
      g.fillStyle = '#fbf5e6';
      g.fillRect(box.x0 + box.w * 0.2, box.y1 - box.h * 0.15, box.w * 0.6, box.h * 0.07);
    }, '#f8f2e4', { lip: 0.7, depth: 0.7 });
    P.glow((g) => {
      g.fillRect(box.x0 + box.w * 0.2, box.y0 + box.h * 0.24, box.w * 0.6, box.h * 0.5);
    });
    P.innerShade('#4a100c', { alpha: 0.3, blurPx: 6 });
  };
}

// ---- 7. Russian Onion Dome, Five Goats & Horse-Rider (哈尔滨园/广州园/状元游街) ----

/** Colourful Russian Onion Dome Wall (哈尔滨园 · 俄式洋葱顶亭) */
export function paintOnionDome({ base = '#3f7f9c', trim = '#f0d488', band = '#d45a38' } = {}) {
  return (P) => {
    const { box } = P;
    paperBase(P, shade(base, 0.12), shade(base, -0.16), 0.72);
    // Spiral swirling onion bands!
    P.layer((g) => {
      const cx = (box.x0 + box.x1) / 2;
      g.fillStyle = trim;
      g.beginPath(); g.moveTo(cx, box.y0); g.quadraticCurveTo(cx + box.w * 0.42, box.y0 + box.h * 0.5, cx, box.y1);
      g.lineTo(cx - box.w * 0.14, box.y1); g.quadraticCurveTo(cx + box.w * 0.1, box.y0 + box.h * 0.5, cx - box.w * 0.12, box.y0); g.closePath(); g.fill();
      g.fillStyle = band;
      g.fillRect(box.x0, box.y0 + box.h * 0.16, box.w, box.h * 0.1);
      g.fillRect(box.x0, box.y0 + box.h * 0.68, box.w, box.h * 0.1);
    }, trim, { lip: 0.7, depth: 0.7 });
    P.innerShade('#1c3a4a', { alpha: 0.32, blurPx: 8 });
  };
}

/** Stone Five-Goats Sculpture Print (广州园 · 五羊雕塑) */
export function paintGoat() {
  return (P) => {
    const { box } = P;
    paperBase(P, '#e6dcc4', '#c0b394', 0.82);
    P.layer((g) => {
      g.fillStyle = '#8a806e';
      g.beginPath(); g.ellipse((box.x0 + box.x1) / 2, box.y0 + box.h * 0.3, box.w * 0.34, box.h * 0.22, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#b3a68a';
      g.beginPath(); g.arc(box.x0 + box.w * 0.7, box.y0 + box.h * 0.58, box.w * 0.14, 0, Math.PI * 2); g.fill();
      g.fillStyle = C.goldPlaque;
      g.fillRect(box.x0 + box.w * 0.3, box.y0 + box.h * 0.5, box.w * 0.2, box.h * 0.1);
    }, '#8a806e', { lip: 0.7, depth: 0.7 });
    P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 });
  };
}

/** Zhongyuan Scholar Horse-Rider Print (教育岛 · 状元游街雕塑) */
export function paintHorseRider({ coat = '#7c3022', horse = '#8a8278' } = {}) {
  return (P) => {
    const { box } = P;
    paperBase(P, shade(horse, 0.1), shade(horse, -0.14), 0.82);
    P.layer((g) => {
      g.fillStyle = '#5e5446';
      for (let i = 0; i < 4; i++) g.fillRect(box.x0 + box.w * (0.12 + i * 0.22), box.y0, box.w * 0.08, box.h * 0.4);
      g.fillStyle = coat;
      g.beginPath(); g.ellipse(box.x0 + box.w * 0.52, box.y0 + box.h * 0.6, box.w * 0.2, box.h * 0.16, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#2e2a26';
      g.beginPath(); g.arc(box.x0 + box.w * 0.52, box.y0 + box.h * 0.78, box.w * 0.11, 0, Math.PI * 2); g.fill();
      g.fillStyle = C.goldPlaque;
      g.fillRect(box.x0 + box.w * 0.64, box.y0 + box.h * 0.55, box.w * 0.08, box.h * 0.35);
    }, coat, { lip: 0.7, depth: 0.7 });
    P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 });
  };
}



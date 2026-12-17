/* COMARCA — edificios isométricos. (x,y) = centro de la tapa de la casilla. Todo cabe dentro del rombo (±40 × ±20) */
'use strict';
(function () {
const CM = window.CM, A = CM.Art, S = A.shade, H = A.hash;
const { P3, roofPt, prism, lerp, poly, circ, ell, line, box, box1, gable, hip, pyramid, cyl, cone, winL, winR, doorL, doorR, shadow } = A.prim;
const PL = '#efe2c4', TIMBER = '#6e4a2e', THATCH = '#d9b45a', RED = '#c9503c', BLUE = '#4a5fc4', SLATE = '#5f6886', STONE = '#c9c2b5', WOOD = '#9b6a43', LOG = '#8a5d3d';
/* puntos sobre las caras de una caja con base (bx,by), semiancho w, semiprof d */
const fL = (bx, by, w, d, t) => [bx - w + w * t, by + d * t];
const fR = (bx, by, w, d, t) => [bx + w * t, by + d - d * t];
/* paredes con entramado */
function timberL(ctx, bx, by, w, d, h) { ctx.strokeStyle = TIMBER; ctx.lineWidth = 1.3; [0.02, 0.5, 0.98].forEach(t => { const p = fL(bx, by, w, d, t); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0], p[1] - h); ctx.stroke(); }); const a = fL(bx, by, w, d, 0), b = fL(bx, by, w, d, 1); line(ctx, a[0], a[1] - h * 0.5, b[0], b[1] - h * 0.5, TIMBER, 1.2, 'butt'); }
function timberR(ctx, bx, by, w, d, h) { ctx.strokeStyle = S(TIMBER, -0.2); ctx.lineWidth = 1.3; [0.5, 0.98].forEach(t => { const p = fR(bx, by, w, d, t); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0], p[1] - h); ctx.stroke(); }); const a = fR(bx, by, w, d, 0), b = fR(bx, by, w, d, 1); line(ctx, a[0], a[1] - h * 0.5, b[0], b[1] - h * 0.5, S(TIMBER, -0.2), 1.2, 'butt'); }
function stoneL(ctx, bx, by, w, d, h) { ctx.strokeStyle = 'rgba(70,60,80,0.25)'; ctx.lineWidth = 0.7; for (let r = 1; r * 3.2 < h; r++) { const a = fL(bx, by, w, d, 0), b = fL(bx, by, w, d, 1); ctx.beginPath(); ctx.moveTo(a[0], a[1] - r * 3.2); ctx.lineTo(b[0], b[1] - r * 3.2); ctx.stroke(); for (let t = (r % 2) * 0.1; t < 1; t += 0.2) { const p = fL(bx, by, w, d, t); ctx.beginPath(); ctx.moveTo(p[0], p[1] - r * 3.2); ctx.lineTo(p[0], p[1] - (r - 1) * 3.2); ctx.stroke(); } } }
function stoneR(ctx, bx, by, w, d, h) { ctx.strokeStyle = 'rgba(50,40,60,0.3)'; ctx.lineWidth = 0.7; for (let r = 1; r * 3.2 < h; r++) { const a = fR(bx, by, w, d, 0), b = fR(bx, by, w, d, 1); ctx.beginPath(); ctx.moveTo(a[0], a[1] - r * 3.2); ctx.lineTo(b[0], b[1] - r * 3.2); ctx.stroke(); } }
function planksL(ctx, bx, by, w, d, h, c) { ctx.strokeStyle = S(c, -0.25); ctx.lineWidth = 0.7; for (let r = 1; r * 2.6 < h; r++) { const a = fL(bx, by, w, d, 0), b = fL(bx, by, w, d, 1); ctx.beginPath(); ctx.moveTo(a[0], a[1] - r * 2.6); ctx.lineTo(b[0], b[1] - r * 2.6); ctx.stroke(); } }
function planksR(ctx, bx, by, w, d, h, c) { ctx.strokeStyle = S(c, -0.4); ctx.lineWidth = 0.7; for (let r = 1; r * 2.6 < h; r++) { const a = fR(bx, by, w, d, 0), b = fR(bx, by, w, d, 1); ctx.beginPath(); ctx.moveTo(a[0], a[1] - r * 2.6); ctx.lineTo(b[0], b[1] - r * 2.6); ctx.stroke(); } }
/* chimenea apoyada en el faldón del frente; devuelve la boca (para el humo) */
function roofChim(ctx, bx, ty, w, d, rh, dx, up = 5) { const [px, py, dz] = roofPt(bx, ty, w, d, rh, dx); const h = dz + up; chimney(ctx, px, py + 1.2, h + 1.2); return [px, py - h]; }
function chimney(ctx, x, y, h = 9) { box(ctx, x, y, 2.4, 1.2, h, '#d8d0c4', '#b8b0a4', '#8f887e'); poly(ctx, [x - 2.4, y - h, x, y - h - 1.2, x + 2.4, y - h, x, y - h + 1.2], '#3a3238'); }
function barrel(ctx, x, y) { cyl(ctx, x, y, 2.6, 5, '#9b6a43', 1.2); line(ctx, x - 2.6, y - 1.5, x + 2.6, y - 1.5, '#5c5a66', 0.8); line(ctx, x - 2.6, y - 3.8, x + 2.6, y - 3.8, '#5c5a66', 0.8); }
function crate(ctx, x, y, s = 1) { box(ctx, x, y, 3.4 * s, 1.7 * s, 3.4 * s, '#d6a86a', '#b8874e', '#8f653a'); line(ctx, x - 3.4 * s, y - 3.4 * s, x, y + 1.7 * s, '#7a5230', 0.6); }
function flowers(ctx, x, y, se) { if (se === 3) return; const cs = A.SEASON[se].flowers; for (let k = 0; k < 4; k++) circ(ctx, x + k * 2.4, y + (k % 2) * 0.8 - 1, 1.1, cs[k % cs.length] || '#f29ab8'); ell(ctx, x + 3.6, y + 0.6, 5, 1.2, '#4f8a3a'); }
CM.ISO_LIGHTS = {}; // ventanas que se prenden de noche: [dx, dy] relativos a (x,y)
CM.ISO_SMOKE = {};

const B = {};
B.camp = (ctx, x, y, o) => {
  shadow(ctx, x - 4, y + 4, 22, 9);
  // carpa a rayas
  const L = [x - 22, y + 2], F = [x - 6, y + 10], R = [x + 6, y + 2], T = [x - 8, y - 22];
  poly(ctx, [...L, ...F, ...T], '#f1e5cc');
  poly(ctx, [...F, ...R, ...T], '#cfc1a3');
  for (let k = 0; k < 4; k++) { const t0 = k / 4 + 0.06, t1 = t0 + 0.1; const a = lerp(L, F, t0), b = lerp(L, F, t1); poly(ctx, [...a, ...b, ...T], k % 2 ? '#d9553f' : '#e46a4c'); }
  poly(ctx, [x - 10, y + 7.5, x - 6, y + 10, x - 7.6, y - 6], '#3a2a30');
  line(ctx, T[0], T[1], T[0], T[1] - 7, '#6e4a2e', 1.2); poly(ctx, [T[0], T[1] - 7, T[0] + 6, T[1] - 5.5, T[0], T[1] - 4], '#f5d55a');
  if (o.se === 3) { poly(ctx, [T[0] - 4, T[1] + 9, T[0], T[1], T[0] + 3, T[1] + 8], '#f4f8ff'); }
  // fogata
  const fx = x + 18, fy = y + 6;
  [[-5, 1], [5, 1], [0, 3.5], [-3, -2], [3, -2]].forEach(([dx, dy]) => ell(ctx, fx + dx, fy + dy, 1.8, 1.1, '#8c88a0'));
  line(ctx, fx - 4, fy + 1, fx + 4, fy - 1, '#6e4a2e', 1.8); line(ctx, fx - 4, fy - 1, fx + 4, fy + 1, '#7a5236', 1.8);
  const fl = 0.8 + Math.sin(o.t / 90) * 0.2;
  poly(ctx, [fx - 3, fy, fx, fy - 9 * fl, fx + 3, fy], '#f08a2a'); poly(ctx, [fx - 1.6, fy, fx + 0.4, fy - 6 * fl, fx + 1.8, fy], '#ffd24a');
  barrel(ctx, x + 8, y - 6);
  CM.ISO_LIGHTS.camp = [[18, -1]];
};
B.house = (ctx, x, y, o) => {
  const lvl = o.lvl || 1, snow = o.se === 3;
  if (lvl === 1) {
    const bx = x - 2, by = y + 2, w = 17, d = 8.5, h = 13;
    shadow(ctx, bx + 4, by + 4, 24, 10);
    box(ctx, bx, by, w, d, h, PL, S(PL, -0.02), S(PL, -0.18)); timberL(ctx, bx, by, w, d, h); timberR(ctx, bx, by, w, d, h);
    doorL(ctx, ...fL(bx, by, w, d, 0.2), 1); winL(ctx, ...((p) => [p[0], p[1] - 4])(fL(bx, by, w, d, 0.62)), 1, o.lit);
    winR(ctx, ...((p) => [p[0], p[1] - 4])(fR(bx, by, w, d, 0.35)), 1, o.lit);
    gable(ctx, bx, by - h, w, d, 12, THATCH, snow, S(PL, -0.18));
    const ch = roofChim(ctx, bx, by - h, w, d, 12, 5);
    flowers(ctx, bx - 14, by + 9, o.se);
    CM.ISO_LIGHTS.house1 = [[-2 + -17 + 17 * 0.62 + 1.5, 2 + 8.5 * 0.62 - 6]];
    CM.ISO_SMOKE.house1 = [[ch[0] - x, ch[1] - y - 1]];
  } else if (lvl === 2) {
    const bx = x, by = y + 1, w = 20, d = 10, h = 22;
    shadow(ctx, bx + 4, by + 4, 27, 11);
    box(ctx, bx, by, w, d, 4, '#b8b0a4', '#b8b0a4', '#8f887e');
    box(ctx, bx, by - 4, w, d, h - 4, PL, S(PL, -0.02), S(PL, -0.18)); timberL(ctx, bx, by - 4, w, d, h - 4); timberR(ctx, bx, by - 4, w, d, h - 4);
    doorL(ctx, ...fL(bx, by - 4, w, d, 0.45), 1.05);
    [0.15, 0.78].forEach(t => { const p = fL(bx, by, w, d, t); winL(ctx, p[0], p[1] - 7, 1, o.lit); });
    [0.2, 0.55, 0.85].forEach(t => { const p = fL(bx, by, w, d, t); winL(ctx, p[0], p[1] - 15, 0.9, o.lit); });
    [0.3, 0.7].forEach(t => { const p = fR(bx, by, w, d, t); winR(ctx, p[0], p[1] - 7, 1, o.lit); winR(ctx, p[0], p[1] - 15, 0.9, o.lit); });
    gable(ctx, bx, by - h, w, d, 15, RED, snow, S(PL, -0.18));
    const ch = roofChim(ctx, bx, by - h, w, d, 15, 6);
    CM.ISO_LIGHTS.house2 = [[-14, -2], [-3, 3], [8, 0], [-12, -9]];
    CM.ISO_SMOKE.house2 = [[ch[0] - x, ch[1] - y - 1]];
  } else {
    const bx = x, by = y + 1, w = 26, d = 13, h = 24;
    shadow(ctx, bx + 4, by + 5, 33, 13);
    box(ctx, bx, by, w, d, h, STONE, S(STONE, -0.04), S(STONE, -0.22)); stoneL(ctx, bx, by, w, d, h); stoneR(ctx, bx, by, w, d, h);
    line(ctx, bx - w, by - h + 1, bx, by + d - h + 1, '#d49b2b', 1.4, 'butt'); line(ctx, bx, by + d - h + 1, bx + w, by - h + 1, S('#d49b2b', -0.2), 1.4, 'butt');
    doorL(ctx, ...fL(bx, by, w, d, 0.45), 1.3, '#8a2f2a');
    [0.12, 0.28, 0.68, 0.84].forEach(t => { const p = fL(bx, by, w, d, t); winL(ctx, p[0], p[1] - 8, 1, o.lit); winL(ctx, p[0], p[1] - 17, 1, o.lit); });
    [0.25, 0.6].forEach(t => { const p = fR(bx, by, w, d, t); winR(ctx, p[0], p[1] - 8, 1, o.lit); winR(ctx, p[0], p[1] - 17, 1, o.lit); });
    hip(ctx, bx, by - h, w, d, 16, BLUE, snow);
    const c1 = roofChim(ctx, bx, by - h, w, d, 16, -9, 4), c2 = roofChim(ctx, bx, by - h, w, d, 16, 6, 4);
    if (o.se !== 3) { ell(ctx, bx - 30, by + 4, 4.5, 2.6, '#3f8a3a'); ell(ctx, bx - 31, by + 3, 3, 1.6, '#5aab4a'); ell(ctx, bx + 2, by + 17, 4.5, 2.6, '#3f8a3a'); ell(ctx, bx + 1, by + 16, 3, 1.6, '#5aab4a'); }
    CM.ISO_LIGHTS.house3 = [[-22, -5], [-17, -2], [-6, 3], [-2, 5], [8, -1]];
    CM.ISO_SMOKE.house3 = [[c1[0] - x, c1[1] - y - 1], [c2[0] - x, c2[1] - y - 1]];
  }
};
/* cultivos */
const CROP = {
  wheat: (ctx, px, py, s, t) => { const sw = Math.sin(t / 700 + px) * 0.6; line(ctx, px, py, px + sw, py - 6, '#c9a43a', 1); ell(ctx, px + sw, py - 6.5, 1, 2, '#f2cf5a'); },
  straw: (ctx, px, py) => { ell(ctx, px, py - 1.5, 3, 1.8, '#3f8a3a'); ell(ctx, px - 0.6, py - 2.2, 1.8, 0.9, '#5aab4a'); circ(ctx, px + 1.4, py - 1, 0.9, '#e8363a'); circ(ctx, px - 1.2, py - 0.6, 0.8, '#e8363a'); },
  corn: (ctx, px, py, s, t) => { const sw = Math.sin(t / 800 + px) * 0.5; line(ctx, px, py, px + sw, py - 10, '#4f8a3a', 1.4); poly(ctx, [px + sw, py - 5, px + 3 + sw, py - 8, px + 1 + sw, py - 4], '#6cb04a'); poly(ctx, [px + sw, py - 7, px - 3 + sw, py - 9, px - 1 + sw, py - 6], '#6cb04a'); ell(ctx, px + 1.2 + sw, py - 6, 0.9, 2, '#f5d55a'); },
  pumpkin: (ctx, px, py) => { ell(ctx, px - 2, py - 0.5, 2.4, 1, '#3f8a3a'); ell(ctx, px + 0.5, py - 1.6, 2.6, 2, '#e07a22'); ell(ctx, px - 0.2, py - 2.2, 1.2, 1.2, '#f2a040'); line(ctx, px + 0.5, py - 3.4, px + 0.8, py - 4.6, '#4f6a2a', 0.9); },
  turnip: (ctx, px, py) => { ell(ctx, px, py - 0.8, 1.8, 1.4, '#c87ab8'); ell(ctx, px - 0.4, py - 1.2, 0.8, 0.6, '#f0d6ea'); poly(ctx, [px - 1.6, py - 1.5, px - 2.4, py - 5, px - 0.2, py - 1.8], '#5aab4a'); poly(ctx, [px + 0.4, py - 1.8, px + 2.2, py - 5, px + 1.6, py - 1.4], '#4f9a3c'); },
  flax: (ctx, px, py, s, t) => { const sw = Math.sin(t / 650 + px) * 0.5; line(ctx, px, py, px + sw, py - 6, '#5a9a3a', 0.9); circ(ctx, px + sw, py - 6.5, 1.1, '#7a8fe6'); circ(ctx, px + sw + 0.2, py - 6.7, 0.4, '#dfe6ff'); },
  hops: (ctx, px, py) => { ell(ctx, px, py - 2, 1.8, 2.4, '#6cb04a'); ell(ctx, px - 0.5, py - 2.6, 0.8, 1, '#a6e07a'); },
  dead: (ctx, px, py) => { line(ctx, px, py, px - 1, py - 3, '#8a6a3a', 1); line(ctx, px, py, px + 1.5, py - 2.4, '#6e5230', 1); },
};
B.farm = (ctx, x, y, o) => {
  const crop = o.crop || 'wheat', snowy = o.se === 3 && crop !== 'turnip';
  const w = 40, h = 20;
  poly(ctx, [x - w, y, x, y - h, x + w, y, x, y + h], snowy ? '#e6ecf6' : '#a7793f');
  poly(ctx, [x - w, y, x, y + h, x, y + h + 2.5, x - w, y + 2.5], snowy ? '#c9d2e4' : '#7a5530');
  poly(ctx, [x, y + h, x + w, y, x + w, y + 2.5, x, y + h + 2.5], snowy ? '#b3bdd2' : '#64462a');
  // surcos paralelos a la arista izquierda
  const rows = 6;
  for (let k = 0; k < rows; k++) {
    const t = (k + 0.5) / rows;
    const a = [x - w + t * w, y - t * h], b = [x + t * w, y + h - t * h];
    line(ctx, a[0] + (b[0] - a[0]) * 0.06, a[1] + (b[1] - a[1]) * 0.06, b[0] - (b[0] - a[0]) * 0.06, b[1] - (b[1] - a[1]) * 0.06, snowy ? '#f8fbff' : '#8a6034', 2.2, 'butt');
    if (snowy) continue;
    const n = 7;
    for (let j = 0; j < n; j++) { const u = 0.1 + j / (n - 1) * 0.8; CROP[crop](ctx, a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 1, o.t); }
  }
  if (crop === 'hops') for (let k = 0; k < 3; k++) { const px = x - 20 + k * 20, py = y + 4 - Math.abs(k - 1) * 4; line(ctx, px, py, px, py - 16, '#7a5236', 1.3); line(ctx, px, py - 16, px + 10, py - 11, '#4f9a3c', 1); }
  // postes del cerco en las esquinas
  [[x - w, y], [x, y - h], [x + w, y], [x, y + h]].forEach(([px, py]) => { line(ctx, px, py + 1, px, py - 6, '#7a5236', 1.8, 'butt'); circ(ctx, px, py - 6.2, 1, '#9b6a43'); });
  line(ctx, x - w, y - 4, x, y - h - 4, '#9b6a43', 1, 'butt'); line(ctx, x, y - h - 4, x + w, y - 4, '#8a5d3d', 1, 'butt');
  // espantapájaros
  const sx = x + 22, sy = y - 5;
  line(ctx, sx, sy, sx, sy - 17, '#6e4a2e', 1.4); line(ctx, sx - 6, sy - 12, sx + 6, sy - 12, '#6e4a2e', 1.4);
  poly(ctx, [sx - 3.4, sy - 13, sx + 3.4, sy - 13, sx + 2.6, sy - 6, sx - 2.6, sy - 6], '#c94b3b');
  circ(ctx, sx, sy - 16, 2.6, '#e6cf8a'); poly(ctx, [sx - 4.5, sy - 17, sx + 4.5, sy - 17, sx, sy - 21], snowy ? '#f4f8ff' : '#bf973c');
};
B.wood = (ctx, x, y, o) => {
  const bx = x - 7, by = y, w = 16, d = 8, h = 12;
  shadow(ctx, bx + 6, by + 5, 26, 10);
  box(ctx, bx, by, w, d, h, LOG, S(LOG, 0.05), S(LOG, -0.2));
  ctx.lineCap = 'round';
  for (let r = 0; r < 4; r++) { const a = fL(bx, by, w, d, 0), b = fL(bx, by, w, d, 1); line(ctx, a[0], a[1] - 1.5 - r * 3, b[0], b[1] - 1.5 - r * 3, S(LOG, 0.18), 2.2); circ(ctx, a[0] - 0.4, a[1] - 1.5 - r * 3, 1.3, '#c9955f'); const c = fR(bx, by, w, d, 0), e = fR(bx, by, w, d, 1); line(ctx, c[0], c[1] - 1.5 - r * 3, e[0], e[1] - 1.5 - r * 3, S(LOG, -0.08), 2.2); }
  doorL(ctx, ...fL(bx, by, w, d, 0.3), 1); winR(ctx, ...((p) => [p[0], p[1] - 4])(fR(bx, by, w, d, 0.45)), 1, o.lit);
  gable(ctx, bx, by - h, w, d, 10, SLATE, o.se === 3, S(LOG, -0.2));
  // pila de troncos
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3 - r; c++) { const px = x + 16 + c * 4.4 + r * 2.2, py = y + 8 - r * 3.6; ell(ctx, px, py, 2.4, 2.2, '#c9955f'); ell(ctx, px, py, 1.2, 1.1, '#9b6a43'); }
  // tocón con hacha
  cyl(ctx, x + 20, y - 6, 3.4, 3, '#8a5d3d', 1.6); ell(ctx, x + 20, y - 9, 3.4, 1.6, '#d6a86a');
  line(ctx, x + 20, y - 9, x + 23, y - 16, '#7a5236', 1.2); poly(ctx, [x + 22, y - 16, x + 26, y - 17, x + 25, y - 13], '#c4c0d6');
  CM.ISO_LIGHTS.wood = [[-1, -5]];
};
B.mine = (ctx, x, y, o) => {
  // la montaña ya está dibujada: socavón en su ladera del frente (cara +Y), alineado a la grilla
  const OX = x - 11, OY = y + 1, p = P3(OX, OY), Ye = 4, hw = 4.4, hh = 8;
  // boca oscura con arco
  const m = [p(-hw, Ye, 0), p(hw, Ye, 0)]; const arc = []; for (let k = 0; k <= 8; k++) { const a = Math.PI * k / 8; arc.push(p(hw * Math.cos(a), Ye, hh + 2.2 * Math.sin(a))); }
  poly(ctx, [...m[0], ...m[1], ...arc.flat()], '#20181f');
  // apuntalado de madera que sale de la ladera
  prism(ctx, OX, OY, -hw - 1.6, -hw, Ye, Ye + 2.4, 0, hh + 1, '#b98252', '#9b6a43', '#7a5236');
  prism(ctx, OX, OY, hw, hw + 1.6, Ye, Ye + 2.4, 0, hh + 1, '#b98252', '#9b6a43', '#7a5236');
  prism(ctx, OX, OY, -hw - 2.2, hw + 2.2, Ye, Ye + 2.6, hh + 1, hh + 2.8, '#d6a86a', '#b98252', '#8a5d3d');
  const lp = p(-hw - 0.8, Ye + 2.5, hh - 1.5); line(ctx, lp[0], lp[1], lp[0], lp[1] + 2, '#3a3238', 0.6); circ(ctx, lp[0], lp[1] + 3, 1.3, '#ffd24a');
  // rieles que salen hacia adelante y vagoneta
  [-1.6, 1.6].forEach(X => line(ctx, ...p(X, Ye, 0), ...p(X, Ye + 13, 0), '#8c88a0', 1));
  for (let Y = Ye + 1; Y < Ye + 13; Y += 2.4) line(ctx, ...p(-2.4, Y, 0), ...p(2.4, Y, 0), '#7a5236', 0.9);
  const cy = Ye + 9; prism(ctx, OX, OY, -2.6, 2.6, cy - 2, cy + 2, 0.8, 4.2, '#4a4e54', '#7a7f87', '#5c6168');
  [[-1, cy - 0.6, '#9466d8'], [1, cy, '#5468d0'], [0, cy + 0.8, '#f5d55a']].forEach(([X, Y, c]) => { const q = p(X, Y, 4.6); circ(ctx, q[0], q[1], 1.5, c); });
  CM.ISO_LIGHTS.mine = [[lp[0] - x, lp[1] + 3 - y]];
};
B.chapel = (ctx, x, y, o) => {
  const bx = x - 6, by = y + 3, w = 15, d = 7.5, h = 15;
  shadow(ctx, x + 4, y + 6, 28, 11);
  box(ctx, bx, by, w, d, h, '#f6f1e6', '#f0e8d8', '#cfc4b0');
  doorL(ctx, ...fL(bx, by, w, d, 0.4), 1.2, '#7a4a2a');
  winR(ctx, ...((p) => [p[0], p[1] - 6])(fR(bx, by, w, d, 0.4)), 1, o.lit);
  gable(ctx, bx, by - h, w, d, 11, BLUE, o.se === 3, '#cfc4b0');
  // rosetón en la fachada
  const rp = fL(bx, by, w, d, 0.4); circ(ctx, rp[0] + 1.6, rp[1] - 10, 2.4, '#3a3a5a'); circ(ctx, rp[0] + 1.6, rp[1] - 10, 1.8, '#e46a4c'); circ(ctx, rp[0] + 1.6, rp[1] - 10, 0.8, '#f5d55a');
  // campanario
  const tx = x + 15, ty = y - 1;
  box(ctx, tx, ty, 6, 3, 30, STONE, S(STONE, -0.04), S(STONE, -0.22)); stoneL(ctx, tx, ty, 6, 3, 30);
  poly(ctx, [tx - 3.5, ty - 21, tx - 1, ty - 19.8, tx - 1, ty - 25, tx - 3.5, ty - 26.2], '#2b2335'); circ(ctx, tx - 2.2, ty - 22, 1.3, '#f5d55a');
  pyramid(ctx, tx, ty - 30, 7, 3.5, 13, BLUE, o.se === 3);
  line(ctx, tx, ty - 43, tx, ty - 49, '#d49b2b', 1.2); line(ctx, tx - 2.2, ty - 47, tx + 2.2, ty - 47, '#d49b2b', 1.2);
  CM.ISO_LIGHTS.chapel = [[3, -3], [13, -23]];
};
B.market = (ctx, x, y, o) => {
  shadow(ctx, x + 2, y + 4, 32, 12);
  const stall = (sx, sy, c1, goods) => {
    // mostrador
    box(ctx, sx, sy, 11, 5.5, 5, '#d6a86a', '#b8874e', '#8f653a');
    goods.forEach((g, k) => circ(ctx, sx - 7 + k * 3.4, sy - 5.6 + (k % 2) * 0.8 - 1.4 + k * 0.4, 1.3, g));
    // postes y toldo a rayas
    [[-11, 0], [11, 0], [0, 5.5]].forEach(([dx, dy]) => line(ctx, sx + dx, sy + dy - 4, sx + dx, sy + dy - 15, '#6e4a2e', 1.1, 'butt'));
    const L = [sx - 12.5, sy - 14], F = [sx, sy - 7.5], R = [sx + 12.5, sy - 14], T = [sx - 1, sy - 21];
    for (let k = 0; k < 6; k++) { const a = lerp(L, F, k / 6), b = lerp(L, F, (k + 1) / 6), ta = lerp(lerp(L, T, 1), lerp(F, T, 0), 0); void ta; const aa = lerp(a, T, 0.62), bb = lerp(b, T, 0.62); poly(ctx, [...a, ...b, ...bb, ...aa], k % 2 ? c1 : '#fbf4e6'); }
    for (let k = 0; k < 6; k++) { const a = lerp(F, R, k / 6), b = lerp(F, R, (k + 1) / 6), aa = lerp(a, T, 0.62), bb = lerp(b, T, 0.62); poly(ctx, [...a, ...b, ...bb, ...aa], k % 2 ? S(c1, -0.2) : '#d8cdb8'); }
    if (o.se === 3) { const a = lerp(L, T, 0.62), b = lerp(F, T, 0.62), c = lerp(R, T, 0.62); poly(ctx, [...a, ...b, ...c, ...lerp(T, b, 0)], 'rgba(244,248,255,0.9)'); }
  };
  stall(x - 14, y - 2, '#d9553f', ['#e8363a', '#f5d55a', '#8acb3a', '#f08a2a', '#e8363a']);
  stall(x + 14, y + 4, '#4a5fc4', ['#c4a0ff', '#f5d55a', '#7a8fe6', '#e46a4c', '#f8f2e4']);
  ell(ctx, x - 1, y + 13, 2.6, 3, '#c9a46a'); ell(ctx, x - 1, y + 10.5, 1.6, 0.8, '#a8834a'); crate(ctx, x + 30, y - 6, 0.9);
};
B.tavern = (ctx, x, y, o) => {
  const bx = x, by = y + 1, w = 24, d = 12, h = 22;
  shadow(ctx, bx + 4, by + 5, 31, 12);
  box(ctx, bx, by, w, d, h, PL, S(PL, -0.02), S(PL, -0.18)); timberL(ctx, bx, by, w, d, h); timberR(ctx, bx, by, w, d, h);
  doorL(ctx, ...fL(bx, by, w, d, 0.5), 1.15);
  [0.15, 0.32, 0.72, 0.88].forEach(t => { const p = fL(bx, by, w, d, t); winL(ctx, p[0], p[1] - 6, 1, true); winL(ctx, p[0], p[1] - 15, 0.9, true); });
  [0.3, 0.7].forEach(t => { const p = fR(bx, by, w, d, t); winR(ctx, p[0], p[1] - 6, 1, true); winR(ctx, p[0], p[1] - 15, 0.9, true); });
  gable(ctx, bx, by - h, w, d, 15, RED, o.se === 3, S(PL, -0.18));
  roofChim(ctx, bx, by - h, w, d, 15, -8);
  // cartel con jarra
  const sp = fL(bx, by, w, d, 0.02); line(ctx, sp[0], sp[1] - 16, sp[0] - 6, sp[1] - 16, '#6e4a2e', 1.2);
  poly(ctx, [sp[0] - 9.5, sp[1] - 15.5, sp[0] - 3, sp[1] - 15.5, sp[0] - 3, sp[1] - 9, sp[0] - 9.5, sp[1] - 9], '#9b6a43'); poly(ctx, [sp[0] - 8, sp[1] - 14, sp[0] - 5, sp[1] - 14, sp[0] - 5, sp[1] - 10.5, sp[0] - 8, sp[1] - 10.5], '#f5d55a');
  barrel(ctx, bx + 26, by + 2); barrel(ctx, bx + 21, by + 7);
  CM.ISO_LIGHTS.tavern = [[-19, -2], [-11, 2], [5, 1], [12, -3]];
  CM.ISO_SMOKE.tavern = [[-12, -38]];
};
B.windmill = (ctx, x, y, o) => {
  shadow(ctx, x + 4, y + 4, 16, 7);
  // torre cónica truncada
  const r0 = 11, r1 = 7, h = 30;
  const g = ctx.createLinearGradient(x - r0, 0, x + r0, 0); g.addColorStop(0, '#f6ead2'); g.addColorStop(0.5, '#ead8b6'); g.addColorStop(1, '#b8a482');
  ctx.beginPath(); ctx.moveTo(x - r0, y); ctx.ellipse(x, y, r0, r0 * 0.5, 0, Math.PI, 0, true); ctx.lineTo(x + r1, y - h); ctx.lineTo(x - r1, y - h); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
  ell(ctx, x, y - 1, r0, 2, 'rgba(0,0,0,0)');
  doorL(ctx, x - 3, y + 4.5, 1); winL(ctx, x - 2, y - 14, 0.9, o.lit);
  cone(ctx, x, y - h, r1 + 2, 11, RED, o.se === 3);
  // aspas giratorias
  const cx = x - 2, cy = y - h + 1, ang = o.t / 900;
  for (let k = 0; k < 4; k++) {
    const a = ang + k * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
    const p = (r, off) => [cx + ca * r - sa * off, cy + (sa * r + ca * off) * 0.92];
    line(ctx, cx, cy, ...p(24, 0), '#7a5236', 1.2);
    poly(ctx, [...p(7, 0.6), ...p(23, 0.6), ...p(23, 5.4), ...p(7, 4.6)], k % 2 ? '#f6f0e2' : '#e4d9c2');
    ctx.strokeStyle = 'rgba(110,74,46,0.6)'; ctx.lineWidth = 0.5; for (let r = 10; r < 23; r += 4) { const a1 = p(r, 0.6), a2 = p(r, 5); ctx.beginPath(); ctx.moveTo(...a1); ctx.lineTo(...a2); ctx.stroke(); }
  }
  circ(ctx, cx, cy, 2.2, '#5e3b28');
  CM.ISO_LIGHTS.windmill = [[-1, -16]];
};
B.watermill = (ctx, x, y, o) => {
  const bx = x - 7, by = y, w = 16, d = 8, h = 15;
  shadow(ctx, bx + 4, by + 5, 24, 10);
  box(ctx, bx, by, w, d, 4, '#b8b0a4', '#b8b0a4', '#8f887e');
  box(ctx, bx, by - 4, w, d, h - 4, '#f6f1e6', '#f0e8d8', '#cfc4b0'); timberL(ctx, bx, by - 4, w, d, h - 4); timberR(ctx, bx, by - 4, w, d, h - 4);
  doorL(ctx, ...fL(bx, by - 4, w, d, 0.3), 1); winL(ctx, ...((p) => [p[0], p[1] - 9])(fL(bx, by, w, d, 0.75)), 0.9, o.lit);
  gable(ctx, bx, by - h, w, d, 11, SLATE, o.se === 3, '#cfc4b0');
  // canal y rueda
  poly(ctx, [x + 4, y + 10, x + 24, y, x + 30, y + 3, x + 10, y + 13], '#56b8de');
  const wx = x + 17, wy = y - 2, R = 11, ang = o.t / 700;
  ctx.save(); ctx.translate(wx, wy); ctx.scale(0.55, 1);
  ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.lineWidth = 2.4; ctx.strokeStyle = '#7a5236'; ctx.stroke();
  for (let k = 0; k < 8; k++) { const a = ang + k * Math.PI / 4; line(ctx, 0, 0, Math.cos(a) * R, Math.sin(a) * R, '#9b6a43', 1.4); ctx.fillStyle = '#6e4a2e'; ctx.fillRect(Math.cos(a) * R - 2, Math.sin(a) * R - 2, 4, 4); }
  circ(ctx, 0, 0, 2.2, '#5e3b28'); ctx.restore();
  for (let k = 0; k < 3; k++) circ(ctx, wx + 3 + k * 3, wy + 11 + Math.sin(o.t / 200 + k) * 0.6, 0.9, 'rgba(255,255,255,0.8)');
  CM.ISO_LIGHTS.watermill = [[-3, -9]];
};
B.dock = (ctx, x, y, o) => {
  // muelle de tablas sobre el agua
  const w = 30, h = 15, py = y - 2;
  [[x - w + 4, py + 2], [x - 6, py + h - 2], [x + w - 4, py + 2], [x + 6, py - h + 4]].forEach(([px, qy]) => { line(ctx, px, qy, px, qy + 8, '#5e3b28', 2, 'butt'); });
  poly(ctx, [x - w, py, x, py - h, x + w, py, x, py + h], '#b98252');
  poly(ctx, [x - w, py, x, py + h, x, py + h + 2, x - w, py + 2], '#7a5236'); poly(ctx, [x, py + h, x + w, py, x + w, py + 2, x, py + h + 2], '#5e3b28');
  ctx.strokeStyle = '#8a5d3d'; ctx.lineWidth = 0.7; for (let k = 1; k < 7; k++) { const t = k / 7, a = [x - w + t * w, py - t * h], b = [x + t * w, py + h - t * h]; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); }
  if (o.se === 3) poly(ctx, [x - w * 0.6, py, x, py - h * 0.6, x + w * 0.6, py, x, py + h * 0.6], 'rgba(244,248,255,0.7)');
  // bote con vela
  const bob = Math.sin(o.t / 600) * 0.8, bx = x + 26, by = y + 10 + bob;
  poly(ctx, [bx - 12, by - 2, bx + 8, by - 8, bx + 12, by - 6, bx - 6, by + 2], '#8a5d3d'); poly(ctx, [bx - 12, by - 2, bx - 6, by + 2, bx - 5, by + 4, bx - 11, by], '#5e3b28');
  line(ctx, bx, by - 5, bx, by - 26, '#6e4a2e', 1.2); poly(ctx, [bx + 0.6, by - 25, bx + 0.6, by - 7, bx + 11, by - 9], '#fbf4e6'); poly(ctx, [bx + 0.6, by - 25, bx + 0.6, by - 7, bx - 6, by - 8], '#e8dcc4');
  crate(ctx, x - 12, y - 4); barrel(ctx, x - 4, y - 8);
  CM.ISO_LIGHTS.dock = [[-4, -10]];
};
B.stable = (ctx, x, y, o) => {
  const bx = x, by = y + 1, w = 22, d = 11, h = 16;
  shadow(ctx, bx + 4, by + 5, 29, 11);
  box(ctx, bx, by, w, d, h, '#c94b3b', '#c94b3b', '#9c3430'); planksL(ctx, bx, by, w, d, h, '#c94b3b'); planksR(ctx, bx, by, w, d, h, '#9c3430');
  // portón con cruz blanca
  const a = fL(bx, by, w, d, 0.3), b = fL(bx, by, w, d, 0.7);
  poly(ctx, [a[0], a[1], b[0], b[1], b[0], b[1] - 11, a[0], a[1] - 11], '#8a2f2a');
  ctx.strokeStyle = '#f6f1e6'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1] - 11); ctx.moveTo(b[0], b[1]); ctx.lineTo(a[0], a[1] - 11); ctx.moveTo(a[0], a[1] - 11); ctx.lineTo(b[0], b[1] - 11); ctx.lineTo(b[0], b[1]); ctx.lineTo(a[0], a[1]); ctx.closePath(); ctx.stroke();
  // caballo asomado
  const hp = fR(bx, by, w, d, 0.6); poly(ctx, [hp[0], hp[1] - 8, hp[0] + 5, hp[1] - 10.5, hp[0] + 5, hp[1] - 4.5, hp[0], hp[1] - 2], '#2b2335'); ell(ctx, hp[0] + 3, hp[1] - 7, 1.8, 3, '#8a5d3d'); circ(ctx, hp[0] + 3.4, hp[1] - 9, 1.1, '#6e4a2e');
  gable(ctx, bx, by - h, w, d, 13, SLATE, o.se === 3, '#9c3430');
  // fardos
  box(ctx, bx - 28, by + 2, 5, 2.5, 4, '#e6c45a', '#d9b04a', '#b8902e'); box(ctx, bx - 24, by + 7, 5, 2.5, 4, '#e6c45a', '#d9b04a', '#b8902e');
  CM.ISO_LIGHTS.stable = [[11, -5]];
};
B.lighthouse = (ctx, x, y, o) => {
  shadow(ctx, x + 3, y + 4, 14, 6);
  const h = 44;
  for (let k = 0; k < 5; k++) { const y0 = y - k * h / 5, r = 9 - k * 0.8; cyl(ctx, x, y0, r, h / 5, k % 2 ? '#d9553f' : '#f6f1e6', r * 0.5); }
  box(ctx, x, y - h, 7, 3.5, 2, '#5c5a66', '#4a4854', '#3a3844');
  cyl(ctx, x, y - h - 2, 4.8, 8, o.lit > 0.2 ? '#ffe08a' : '#f2c860', 2.4);
  line(ctx, x - 1, y - h - 2, x - 1, y - h - 10, '#3a3844', 0.8); line(ctx, x + 2, y - h - 2, x + 2, y - h - 10, '#3a3844', 0.8);
  cone(ctx, x, y - h - 10, 6, 7, '#c94b3b', o.se === 3);
  doorL(ctx, x - 4, y + 3.5, 1);
  CM.ISO_LIGHTS.lighthouse = [[0, -50]];
};
B.tower = (ctx, x, y, o) => {
  const w = 11, d = 5.5, h = 34;
  shadow(ctx, x + 4, y + 4, 18, 8);
  box(ctx, x, y, w, d, h, STONE, S(STONE, -0.04), S(STONE, -0.22)); stoneL(ctx, x, y, w, d, h); stoneR(ctx, x, y, w, d, h);
  // almenas
  for (let k = 0; k < 4; k++) { const p = fL(x, y - h, w, d, 0.12 + k * 0.25); box(ctx, p[0], p[1], 1.8, 0.9, 4, '#d8d2c6', '#c4bdb0', '#a09a8e'); const q = fR(x, y - h, w, d, 0.12 + k * 0.25); box(ctx, q[0], q[1], 1.8, 0.9, 4, '#d8d2c6', '#c4bdb0', '#a09a8e'); }
  if (o.se === 3) poly(ctx, [x - w, y - h, x, y - h - d, x + w, y - h, x, y - h + d], '#f4f8ff');
  doorL(ctx, ...fL(x, y, w, d, 0.4), 1.1);
  [0.5].forEach(t => { const p = fR(x, y, w, d, t); poly(ctx, [p[0], p[1] - 16, p[0] + 1.6, p[1] - 16.8, p[0] + 1.6, p[1] - 23, p[0], p[1] - 22.2], '#2b2335'); });
  // bandera ondeando
  const fx = x + 4, fy = y - h - 2; line(ctx, fx, fy, fx, fy - 16, '#6e4a2e', 1.2);
  const wv = Math.sin(o.t / 250) * 1.6;
  poly(ctx, [fx, fy - 16, fx + 6, fy - 15 + wv, fx + 11, fy - 14, fx + 11, fy - 9, fx + 6, fy - 10 + wv, fx, fy - 11], '#d9553f');
  CM.ISO_LIGHTS.tower = [[-5, -10]];
};
B.graveyard = (ctx, x, y, o) => {
  poly(ctx, [x - 30, y, x, y - 15, x + 30, y, x, y + 15], o.se === 3 ? '#e6ecf6' : 'rgba(90,120,60,0.25)');
  // cerca de hierro
  ctx.strokeStyle = '#3a3844'; ctx.lineWidth = 0.9;
  [[x - 34, y + 1, x, y + 18], [x, y + 18, x + 34, y + 1]].forEach(([a, b, c, d]) => { ctx.beginPath(); ctx.moveTo(a, b - 4); ctx.lineTo(c, d - 4); ctx.stroke(); for (let t = 0; t <= 1.001; t += 0.125) { const px = a + (c - a) * t, py = b + (d - b) * t; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py - 6); ctx.stroke(); } });
  const stone = (px, py) => { shadow(ctx, px + 2, py + 1, 4, 1.6); poly(ctx, [px - 3, py, px + 1, py + 2, px + 1, py - 7, px - 3, py - 9], '#b4b0c8'); poly(ctx, [px + 1, py + 2, px + 3, py + 1, px + 3, py - 8, px + 1, py - 7], '#8c88a0'); ctx.beginPath(); ctx.ellipse(px - 1, py - 8.4, 2, 1.6, 0.4, Math.PI, 0); ctx.fillStyle = '#b4b0c8'; ctx.fill(); if (o.se === 3) ell(ctx, px - 0.4, py - 9.2, 2.2, 0.8, '#fff'); };
  const cross = (px, py) => { line(ctx, px, py, px, py - 11, '#8a5d3d', 1.6, 'butt'); line(ctx, px - 3, py - 8, px + 3, py - 8, '#8a5d3d', 1.6, 'butt'); };
  stone(x - 14, y - 2); stone(x + 2, y - 8); stone(x + 12, y + 4); cross(x - 2, y + 6); cross(x + 18, y - 4); stone(x - 4, y - 12);
  if (o.se !== 3) { circ(ctx, x - 12, y + 1, 1, '#f29ab8'); circ(ctx, x + 14, y + 6, 1, '#f7d04e'); }
  A.tree(ctx, x - 24, y - 2, 0.6, o.se, 2, true, 0);
};
B.granary = (ctx, x, y, o) => {
  shadow(ctx, x + 3, y + 4, 17, 8);
  cyl(ctx, x, y, 11, 24, '#d6a86a', 5.5);
  ctx.strokeStyle = 'rgba(110,74,46,0.5)'; ctx.lineWidth = 0.8; [6, 12, 18].forEach(h => { ctx.beginPath(); ctx.ellipse(x, y - h, 11, 5.5, 0, 0, Math.PI); ctx.stroke(); });
  cone(ctx, x, y - 24, 13, 14, '#c94b3b', o.se === 3);
  doorL(ctx, x - 3, y + 5, 1);
  [[16, 6], [20, 2]].forEach(([dx, dy]) => { ell(ctx, x + dx, y + dy, 3.4, 3.8, '#e6d2a6'); ell(ctx, x + dx, y + dy - 3.6, 2, 1, '#c9b48a'); });
};
B.library = (ctx, x, y, o) => {
  const bx = x, by = y + 2, w = 24, d = 12, h = 18;
  shadow(ctx, bx + 4, by + 5, 31, 12);
  box(ctx, bx, by + 2, w + 3, d + 1.5, 3, '#d8d2c6', '#c4bdb0', '#a09a8e');
  box(ctx, bx, by - 1, w, d, h, '#f6f1e6', '#eee6d4', '#c9bfa8');
  [0.12, 0.34, 0.66, 0.88].forEach(t => { const p = fL(bx, by - 1, w, d, t); cyl(ctx, p[0], p[1] + 1, 1.6, h, '#ffffff', 0.8); });
  doorL(ctx, ...fL(bx, by - 1, w, d, 0.5), 1.15, '#6a3f24');
  [0.3, 0.7].forEach(t => { const p = fR(bx, by - 1, w, d, t); winR(ctx, p[0], p[1] - 7, 1.1, o.lit); });
  line(ctx, bx - w, by - 1 - h, bx, by - 1 + d - h, '#d8d2c6', 1.6, 'butt'); line(ctx, bx, by - 1 + d - h, bx + w, by - 1 - h, '#b4ad9f', 1.6, 'butt');
  gable(ctx, bx, by - 1 - h, w, d, 11, SLATE, o.se === 3, '#eee6d4', true);
  circ(ctx, bx - w / 2, by - 1 - h + w / 4 - 3.4, 1.8, '#d49b2b'); circ(ctx, bx - w / 2, by - 1 - h + w / 4 - 3.4, 0.8, '#fff0b0');
  CM.ISO_LIGHTS.library = [[8, -6], [16, -10]];
};
B.bakery = (ctx, x, y, o) => {
  const bx = x - 6, by = y, w = 16, d = 8, h = 13;
  shadow(ctx, x + 3, y + 5, 26, 10);
  box(ctx, bx, by, w, d, h, PL, S(PL, -0.02), S(PL, -0.18)); timberL(ctx, bx, by, w, d, h);
  doorL(ctx, ...fL(bx, by, w, d, 0.22), 1);
  const wp = fL(bx, by, w, d, 0.62); winL(ctx, wp[0], wp[1] - 4, 1.2, true); ell(ctx, wp[0] + 2.4, wp[1] - 3.2, 1.6, 0.8, '#c98a3a');
  gable(ctx, bx, by - h, w, d, 11, THATCH, o.se === 3, S(PL, -0.18));
  const ch = roofChim(ctx, bx, by - h, w, d, 11, 4);
  // horno de barro
  const ox = x + 18, oy = y + 4;
  ctx.beginPath(); ctx.ellipse(ox, oy, 9, 4.5, 0, 0, Math.PI); ctx.lineTo(ox - 9, oy); ctx.ellipse(ox, oy, 9, 9, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#c96a44'; ctx.fill();
  ell(ctx, ox - 2, oy - 5, 4, 2.4, '#e08a62');
  ctx.beginPath(); ctx.ellipse(ox - 3, oy + 2, 3, 3.4, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#2b1d22'; ctx.fill();
  circ(ctx, ox - 3, oy + 0.8, 1.6, `rgba(255,${170 + Math.sin(o.t / 120) * 40},60,0.95)`);
  CM.ISO_LIGHTS.bakery = [[-6, -3], [15, 5]];
  CM.ISO_SMOKE.bakery = [[ch[0] - x, ch[1] - y - 1]];
};
B.sawmill = (ctx, x, y, o) => {
  shadow(ctx, x + 3, y + 4, 30, 12);
  // galpón abierto: techo sobre postes
  [[-22, 0], [0, 11], [22, 0], [0, -11]].forEach(([dx, dy]) => line(ctx, x + dx, y + dy, x + dx, y + dy - 16, '#6e4a2e', 1.8, 'butt'));
  // mesa con sierra circular
  box(ctx, x - 2, y + 3, 14, 4, 5, '#c9955f', '#a8774c', '#86593a');
  ell(ctx, x - 10, y - 2, 5, 2.4, '#8a5d3d'); line(ctx, x - 14, y - 2, x + 2, y - 2 + 4, '#9b6a43', 3);
  const a = o.t / 120; ctx.save(); ctx.translate(x + 2, y - 4); ctx.scale(1, 0.95);
  ctx.beginPath(); ctx.arc(0, 0, 4.4, 0, Math.PI * 2); ctx.fillStyle = '#d8dce6'; ctx.fill();
  for (let k = 0; k < 8; k++) { const t = a + k * Math.PI / 4; poly(ctx, [Math.cos(t) * 4.4, Math.sin(t) * 4.4, Math.cos(t + 0.25) * 5.6, Math.sin(t + 0.25) * 5.6, Math.cos(t + 0.4) * 4.4, Math.sin(t + 0.4) * 4.4], '#b4b8c8'); }
  circ(ctx, 0, 0, 1.2, '#5c5a66'); ctx.restore();
  gable(ctx, x, y - 16, 22, 11, 7, THATCH, o.se === 3, S(WOOD, -0.25));
  // tablas apiladas
  for (let k = 0; k < 3; k++) box(ctx, x + 22, y + 8 - k * 1.6, 8, 2, 1.6, '#e0b47a', '#c9955f', '#a8774c');
};
B.smithy = (ctx, x, y, o) => {
  const bx = x - 5, by = y, w = 17, d = 8.5, h = 14;
  shadow(ctx, x + 3, y + 5, 26, 10);
  box(ctx, bx, by, w, d, h, '#8f8aa0', '#8f8aa0', '#6d6a86'); stoneL(ctx, bx, by, w, d, h); stoneR(ctx, bx, by, w, d, h);
  doorL(ctx, ...fL(bx, by, w, d, 0.25), 1);
  // fragua encendida en la fachada
  const fp = fL(bx, by, w, d, 0.68); poly(ctx, [fp[0], fp[1], fp[0] + 6, fp[1] + 3, fp[0] + 6, fp[1] - 5, fp[0], fp[1] - 8], '#2b1d22');
  poly(ctx, [fp[0] + 1, fp[1] - 1, fp[0] + 5, fp[1] + 1, fp[0] + 5, fp[1] - 3, fp[0] + 1, fp[1] - 5], `rgba(255,${140 + Math.sin(o.t / 100) * 50},50,0.95)`);
  gable(ctx, bx, by - h, w, d, 10, SLATE, o.se === 3, '#6d6a86');
  const ch = roofChim(ctx, bx, by - h, w, d, 10, -5);
  // yunque
  const ax = x + 19, ay = y + 5;
  box(ctx, ax, ay, 2.4, 1.2, 4, '#5c5a66', '#4a4854', '#3a3844'); box(ctx, ax, ay - 4, 5, 2, 2, '#7a7f87', '#5c6168', '#4a4e54');
  CM.ISO_LIGHTS.smithy = [[-4, 0]];
  CM.ISO_SMOKE.smithy = [[ch[0] - x, ch[1] - y - 1]];
};
B.barracks = (ctx, x, y, o) => {
  const bx = x - 2, by = y + 1, w = 25, d = 11, h = 16;
  shadow(ctx, bx + 4, by + 5, 32, 12);
  box(ctx, bx, by, w, d, h, WOOD, S(WOOD, 0.05), S(WOOD, -0.22)); planksL(ctx, bx, by, w, d, h, WOOD); planksR(ctx, bx, by, w, d, h, S(WOOD, -0.22));
  doorL(ctx, ...fL(bx, by, w, d, 0.5), 1.15);
  [0.2, 0.8].forEach(t => { const p = fL(bx, by, w, d, t); poly(ctx, [p[0], p[1] - 4, p[0] + 3.4, p[1] - 2.3, p[0] + 3.4, p[1] - 10, p[0], p[1] - 11.7], '#3c4cb0'); circ(ctx, p[0] + 1.7, p[1] - 7, 1, '#f5d55a'); });
  winR(ctx, ...((p) => [p[0], p[1] - 6])(fR(bx, by, w, d, 0.5)), 1, o.lit);
  gable(ctx, bx, by - h, w, d, 13, RED, o.se === 3, S(WOOD, -0.22));
  // estandarte y muñeco de práctica
  const sx = x + 27, sy = y + 4; line(ctx, sx, sy, sx, sy - 24, '#6e4a2e', 1.3); poly(ctx, [sx, sy - 24, sx + 7, sy - 22, sx + 7, sy - 14, sx, sy - 16], '#3c4cb0'); circ(ctx, sx + 3.6, sy - 19, 1.3, '#f5d55a');
  const dx = x - 30, dy = y + 3; line(ctx, dx, dy, dx, dy - 13, '#6e4a2e', 1.3); line(ctx, dx - 4, dy - 9, dx + 4, dy - 9, '#6e4a2e', 1.3); ell(ctx, dx, dy - 8, 2.4, 3.4, '#e0c070'); circ(ctx, dx, dy - 13, 2, '#e0c070');
  CM.ISO_LIGHTS.barracks = [[13, -6]];
};
B.wall = (ctx, x, y, o) => {
  // tramo continuo de muralla en diagonal (eje X 3D, de borde a borde) con una torre en el medio
  const L = 20, T = 3.6, Hh = 13, sn = o.se === 3, p = P3(x, y);
  const cTop = sn ? '#f4f8ff' : '#e2ddd2';
  shadow(ctx, x + 3, y + 4, 30, 8);
  const seg = (x0, x1) => {
    prism(ctx, x, y, x0, x1, -T, T, 0, Hh, cTop, '#d2ccbf', '#a8a296');
    ctx.strokeStyle = 'rgba(70,60,80,0.25)'; ctx.lineWidth = 0.7;
    for (let r = 1; r * 3.2 < Hh; r++) { const a = p(x0, T, r * 3.2), b = p(x1, T, r * 3.2); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); for (let X = x0 + 1.5 + (r % 2) * 3; X < x1 - 0.5; X += 6) { const q = p(X, T, r * 3.2), q2 = p(X, T, (r - 1) * 3.2); ctx.beginPath(); ctx.moveTo(...q); ctx.lineTo(...q2); ctx.stroke(); } }
    for (let X = x0 + 0.6; X < x1 - 2; X += 4.6) prism(ctx, x, y, X, X + 2.6, T - 1.8, T, Hh, Hh + 3, sn ? '#f4f8ff' : '#ece7dc', '#d8d2c6', '#b0aa9e');
  };
  seg(-L, -6);
  // torre
  const t = 6, th = 22;
  prism(ctx, x, y, -t, t, -t, t, 0, th, cTop, '#d8d2c6', '#aaa498');
  ctx.strokeStyle = 'rgba(70,60,80,0.25)'; ctx.lineWidth = 0.7;
  for (let r = 1; r * 3.2 < th; r++) { [[p(-t, t, r * 3.2), p(t, t, r * 3.2)], [p(t, t, r * 3.2), p(t, -t, r * 3.2)]].forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); }); }
  for (let k = 0; k < 3; k++) { const X = -t + 0.4 + k * 4.2; prism(ctx, x, y, X, X + 2.6, t - 1.8, t, th, th + 3.4, sn ? '#f4f8ff' : '#ece7dc', '#e0dace', '#b4ae a2'.replace(' ', '')); }
  for (let k = 0; k < 3; k++) { const Y = t - 3 - k * 4.2; prism(ctx, x, y, t - 1.8, t, Y, Y + 2.6, th, th + 3.4, sn ? '#f4f8ff' : '#ece7dc', '#e0dace', '#b4aea2'); }
  const gp = p(0, t, 0); poly(ctx, [gp[0] - 3, gp[1] - 1.5, gp[0] + 3, gp[1] + 1.5, gp[0] + 3, gp[1] - 7.5, gp[0], gp[1] - 10, gp[0] - 3, gp[1] - 10.5], '#5e3b28');
  const wp = p(t, 0, 14); poly(ctx, [wp[0] - 0.8, wp[1] + 0.4, wp[0] + 0.8, wp[1] - 0.4, wp[0] + 0.8, wp[1] - 5.4, wp[0] - 0.8, wp[1] - 4.6], '#2b2335');
  seg(6, L);
};
B.scaffold = (ctx, x, y, o) => {
  shadow(ctx, x + 3, y + 4, 26, 10);
  box(ctx, x, y + 2, 20, 10, 4, '#d8d2c6', '#c4bdb0', '#a09a8e');
  [[-20, 2], [0, 12], [20, 2], [0, -8]].forEach(([dx, dy]) => line(ctx, x + dx, y + dy, x + dx, y + dy - 22, '#b98252', 1.6, 'butt'));
  line(ctx, x - 20, y - 10, x, y, '#9b6a43', 1.4, 'butt'); line(ctx, x, y, x + 20, y - 10, '#86593a', 1.4, 'butt');
  line(ctx, x - 20, y - 18, x, y - 8, '#9b6a43', 1.4, 'butt'); line(ctx, x, y - 8, x + 20, y - 18, '#86593a', 1.4, 'butt');
  line(ctx, x - 18, y - 1, x - 4, y - 18, '#86593a', 1, 'butt');
  crate(ctx, x + 10, y + 8, 0.9);
};
A.building = function (ctx, x, y, id, o) { (B[id] || B.house)(ctx, x, y, o); };
A.BUILDINGS = B;
})();

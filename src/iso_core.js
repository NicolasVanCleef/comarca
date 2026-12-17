/* COMARCA — arte isométrico low-poly (estilo Teselia). Coordenadas de mundo: casilla de 96×48 */
'use strict';
(function () {
const CM = window.CM;
const A = CM.Art = {};
A.TW = 96; A.TH = 48; A.LH = 9;

/* ---------- color ---------- */
const hexToRgb = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const rgbToHex = (r, g, b) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const shadeCache = new Map();
A.shade = function (hex, f) { const k = hex + f; let v = shadeCache.get(k); if (v) return v; const [r, g, b] = hexToRgb(hex); v = f >= 0 ? rgbToHex(r + (255 - r) * f, g + (255 - g) * f, b + (255 - b) * f) : rgbToHex(r * (1 + f), g * (1 + f), b * (1 + f)); shadeCache.set(k, v); return v; };
A.mix = (h1, h2, t) => { const a = hexToRgb(h1), b = hexToRgb(h2); return rgbToHex(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t); };
A.rgba = (hex, a) => { const [r, g, b] = hexToRgb(hex); return `rgba(${r},${g},${b},${a})`; };
CM.hash = A.hash = (v, k) => { let x = (v * 374761393 + k * 668265263) | 0; x = (x ^ (x >>> 13)) * 1274126177 | 0; return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
const H = A.hash, S = A.shade;

/* ---------- primitivas ---------- */
function poly(ctx, pts, fill, stroke, lw) {
  ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1; ctx.stroke(); }
}
const circ = (ctx, x, y, r, fill) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); };
const ell = (ctx, x, y, rx, ry, fill) => { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); };
const line = (ctx, x0, y0, x1, y1, col, w = 1, cap = 'round') => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = cap; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); };
const diamond = (ctx, x, y, w, h, fill, stroke, lw) => poly(ctx, [x, y - h, x + w, y, x, y + h, x - w, y], fill, stroke, lw);
/* caja isométrica: base centrada en (x,y), semiancho w, semiprofundidad d, alto h */
function box(ctx, x, y, w, d, h, top, left, right) {
  poly(ctx, [x - w, y, x, y + d, x, y + d - h, x - w, y - h], left);
  poly(ctx, [x, y + d, x + w, y, x + w, y - h, x, y + d - h], right);
  poly(ctx, [x - w, y - h, x, y - d - h, x + w, y - h, x, y + d - h], top);
}
/* caja con un color: caras sombreadas automáticamente */
const box1 = (ctx, x, y, w, d, h, c) => box(ctx, x, y, w, d, h, S(c, 0.12), S(c, -0.02), S(c, -0.2));
/* proyección 3D: X hacia abajo-derecha, Y hacia abajo-izquierda, Z arriba. (bx,by) = origen en pantalla */
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const P3 = (bx, by) => (X, Y, Z) => [bx + (X - Y), by + (X + Y) * 0.5 - Z];
/* techo a dos aguas con cumbrera a lo largo de X. (x,y) = centro de la base del techo (arriba de las paredes).
   w y d son las medidas de pantalla de la caja de abajo (w = semiancho, d = semiprofundidad) */
function gable(ctx, x, y, w, d, rh, c, snow, wall, mir) {
  if (mir) { ctx.save(); ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
  const p = P3(x, y), a = w / 2, b = d, o = 2.2, kF = mir ? -0.14 : 0.08, kE = mir ? -0.42 : -0.35;
  const FL = p(-a - o, b + o, 0), FR = p(a + o, b + o, 0), RT = p(a + o, 0, rh), LT = p(-a - o, 0, rh), BL = p(-a - o, -b - o, 0), BR = p(a + o, -b - o, 0);
  // faldón de atrás (sólo asoma el borde)
  poly(ctx, [...BL, ...BR, ...RT, ...LT], S(c, -0.32));
  // hastial: triángulo de pared en el extremo +X
  const g1 = p(a, b, 0), g2 = p(a, -b, 0), g3 = p(a, 0, rh - 1);
  poly(ctx, [...g1, ...g2, ...g3], wall || S('#efe2c4', -0.2));
  line(ctx, g1[0], g1[1] - 0.5, g2[0], g2[1] - 0.5, 'rgba(27,20,36,0.25)', 1.4, 'butt');
  // borde del faldón de atrás sobre el hastial
  poly(ctx, [...BR, ...RT, RT[0], RT[1] + 1.8, BR[0], BR[1] + 1.6], S(c, -0.45));
  // faldón del frente
  poly(ctx, [...FL, ...FR, ...RT, ...LT], S(c, kF));
  ctx.strokeStyle = S(c, kF - 0.2); ctx.lineWidth = 0.8;
  for (let k = 1; k < 4; k++) { const t = k / 4, q0 = lerp(FL, LT, t), q1 = lerp(FR, RT, t); ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q1[0], q1[1]); ctx.stroke(); }
  // canto del faldón (grosor) y borde hacia el hastial
  poly(ctx, [...FL, ...FR, FR[0], FR[1] + 1.6, FL[0], FL[1] + 1.6], S(c, kE));
  poly(ctx, [...FR, ...RT, RT[0], RT[1] + 1.8, FR[0], FR[1] + 1.6], S(c, -0.25));
  line(ctx, LT[0], LT[1], RT[0], RT[1], S(c, 0.32), 1.4);
  if (snow) { const s1 = lerp(LT, FL, 0.5), s2 = lerp(RT, FR, 0.5); poly(ctx, [...LT, ...RT, ...s2, ...s1], mir ? '#e4eaf4' : '#f4f8ff'); line(ctx, s1[0], s1[1], s2[0], s2[1], '#d6deee', 1.2); }
  if (mir) ctx.restore();
}
/* punto sobre el faldón del frente de un techo (para chimeneas): dx = desplazamiento en pantalla desde el centro */
function roofPt(x, y, w, d, rh, dx, yf = 0.3) {
  const a = w / 2, b = d, Y = b * yf, X = Math.max(-a + 2.5, Math.min(a - 2.5, dx + Y)), Z = rh * (1 - Y / (b + 2.2));
  return [...P3(x, y)(X, Y, Z), rh - Z];
}
/* prisma alineado a los ejes 3D (caras visibles: +Y izquierda, +X derecha, tapa) */
function prism(ctx, x, y, x0, x1, y0, y1, z0, z1, top, left, right) {
  const p = P3(x, y);
  poly(ctx, [...p(x0, y1, z0), ...p(x1, y1, z0), ...p(x1, y1, z1), ...p(x0, y1, z1)], left);
  poly(ctx, [...p(x1, y1, z0), ...p(x1, y0, z0), ...p(x1, y0, z1), ...p(x1, y1, z1)], right);
  poly(ctx, [...p(x0, y0, z1), ...p(x1, y0, z1), ...p(x1, y1, z1), ...p(x0, y1, z1)], top);
}
/* techo a cuatro aguas */
function hip(ctx, x, y, w, d, rh, c, snow) {
  const p = P3(x, y), a = w / 2, b = d, o = 2;
  const E1 = p(-a - o, b + o, 0), E2 = p(a + o, b + o, 0), E3 = p(a + o, -b - o, 0), E4 = p(-a - o, -b - o, 0);
  const rl = Math.max(0, a - b) + a * 0.35, R1 = p(-rl, 0, rh), R2 = p(rl, 0, rh);
  poly(ctx, [...E3, ...E4, ...R1, ...R2], S(c, -0.3));
  poly(ctx, [...E4, ...E1, ...R1], S(c, 0.25));
  poly(ctx, [...E2, ...E3, ...R2], S(c, -0.2));
  poly(ctx, [...E1, ...E2, ...R2, ...R1], S(c, 0.08));
  poly(ctx, [...E1, ...E2, E2[0], E2[1] + 1.6, E1[0], E1[1] + 1.6], S(c, -0.35));
  poly(ctx, [...E2, ...E3, E3[0], E3[1] + 1.6, E2[0], E2[1] + 1.6], S(c, -0.45));
  line(ctx, R1[0], R1[1], R2[0], R2[1], S(c, 0.32), 1.3);
  line(ctx, E2[0], E2[1], R2[0], R2[1], S(c, -0.05), 0.8);
  if (snow) { const q1 = lerp(R1, E1, 0.45), q2 = lerp(R2, E2, 0.45), q3 = lerp(R2, E3, 0.45); poly(ctx, [...R1, ...R2, ...q2, ...q1], '#f4f8ff'); poly(ctx, [...R2, ...q3, ...q2], '#dfe6f2'); }
}
/* pirámide (techos de torre) */
function pyramid(ctx, x, y, w, d, rh, c, snow) {
  const p = P3(x, y), a = w / 2, b = d;
  const E1 = p(-a, b, 0), E2 = p(a, b, 0), E3 = p(a, -b, 0), E4 = p(-a, -b, 0), T = p(0, 0, rh);
  poly(ctx, [...E4, ...E1, ...T], S(c, 0.25));
  poly(ctx, [...E2, ...E3, ...T], S(c, -0.22));
  poly(ctx, [...E1, ...E2, ...T], S(c, 0.08));
  if (snow) { const k = 0.55, q1 = lerp(T, E1, k), q2 = lerp(T, E2, k), q3 = lerp(T, E3, k); poly(ctx, [...T, ...q1, ...q2], '#f4f8ff'); poly(ctx, [...T, ...q2, ...q3], '#d6deee'); }
}
function cyl(ctx, x, y, r, h, c, rd) {
  rd = rd || r * 0.5;
  const g = ctx.createLinearGradient(x - r, 0, x + r, 0);
  g.addColorStop(0, S(c, 0.12)); g.addColorStop(0.45, S(c, 0.04)); g.addColorStop(1, S(c, -0.25));
  ctx.beginPath(); ctx.moveTo(x - r, y - h); ctx.lineTo(x - r, y); ctx.ellipse(x, y, r, rd, 0, Math.PI, 0, true); ctx.lineTo(x + r, y - h); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
  ell(ctx, x, y - h, r, rd, S(c, 0.18));
}
function cone(ctx, x, y, r, h, c, snow) {
  const g = ctx.createLinearGradient(x - r, 0, x + r, 0);
  g.addColorStop(0, S(c, 0.15)); g.addColorStop(1, S(c, -0.25));
  ctx.beginPath(); ctx.moveTo(x - r, y); ctx.ellipse(x, y, r, r * 0.45, 0, Math.PI, 0, true); ctx.lineTo(x, y - h); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
  if (snow) { ctx.beginPath(); ctx.moveTo(x - r * 0.4, y - h * 0.6); ctx.lineTo(x + r * 0.4, y - h * 0.6); ctx.lineTo(x, y - h); ctx.closePath(); ctx.fillStyle = '#f4f8ff'; ctx.fill(); }
}
/* ventana en la cara izquierda (paralela a la arista izquierda) o derecha */
function winL(ctx, x, y, s, lit) { const w = 3.4 * s, h = 4.4 * s; poly(ctx, [x, y, x + w, y + w * 0.5, x + w, y + w * 0.5 - h, x, y - h], lit ? '#ffd76a' : '#3b4f86'); poly(ctx, [x + 0.6, y - h + 0.8, x + w * 0.5, y - h + 0.8 + w * 0.25, x + w * 0.5, y - h * 0.45 + w * 0.25, x + 0.6, y - h * 0.45], lit ? '#fff2b8' : '#7aa6d6'); line(ctx, x - 0.3, y + 0.6, x + w + 0.3, y + w * 0.5 + 0.6, '#f3e3c3', 1); }
function winR(ctx, x, y, s, lit) { const w = 3.4 * s, h = 4.4 * s; poly(ctx, [x, y, x + w, y - w * 0.5, x + w, y - w * 0.5 - h, x, y - h], lit ? '#f2b544' : '#2f3f70'); poly(ctx, [x + 0.6, y - h + 0.6, x + w * 0.5, y - h + 0.6 - w * 0.25, x + w * 0.5, y - h * 0.45 - w * 0.25, x + 0.6, y - h * 0.45], lit ? '#ffe08a' : '#5a7fb8'); line(ctx, x - 0.3, y + 0.6, x + w + 0.3, y - w * 0.5 + 0.6, '#d8c29a', 1); }
function doorL(ctx, x, y, s, c = '#7a4a2a') { const w = 3.6 * s, h = 6.2 * s; poly(ctx, [x, y, x + w, y + w * 0.5, x + w, y + w * 0.5 - h, x, y - h], c); poly(ctx, [x + 0.5, y - 0.2, x + w * 0.45, y + w * 0.22, x + w * 0.45, y + w * 0.22 - h + 1, x + 0.5, y - h + 1], S(c, 0.15)); circ(ctx, x + w * 0.75, y + w * 0.37 - h * 0.45, 0.6, '#f5d55a'); }
function doorR(ctx, x, y, s, c = '#6a3f24') { const w = 3.6 * s, h = 6.2 * s; poly(ctx, [x, y, x + w, y - w * 0.5, x + w, y - w * 0.5 - h, x, y - h], c); circ(ctx, x + w * 0.25, y - w * 0.12 - h * 0.45, 0.6, '#f5d55a'); }
function shadow(ctx, x, y, rx, ry) { ell(ctx, x, y, rx, ry, 'rgba(20,24,40,0.18)'); }
A.prim = { P3, roofPt, prism, lerp, poly, circ, ell, line, diamond, box, box1, gable, hip, pyramid, cyl, cone, winL, winR, doorL, doorR, shadow };

/* ---------- paletas por estación ---------- */
A.SEASON = [
  { grass: '#88c95a', grass2: '#9fd66c', tuft: '#b4e27e', dark: '#6fb048', flowers: ['#fff4f8', '#f29ab8', '#f7d04e', '#b8a6ff'], leaf: ['#6cc04a', '#58ad3e', '#7ccf55'], blossom: '#f6b0c8' },
  { grass: '#78b94c', grass2: '#86c556', tuft: '#9bd463', dark: '#5f9e3c', flowers: ['#f7d04e', '#fff4d0', '#e46a4c'], leaf: ['#4f9e3c', '#3f8a34', '#5cab45'] },
  { grass: '#b4ae4e', grass2: '#c4b85a', tuft: '#d6c872', dark: '#968e3c', flowers: ['#e08a2c', '#bf5a22'], leaf: ['#e0892c', '#c9562a', '#f0b440'] },
  { grass: '#e8eef7', grass2: '#f4f8fd', tuft: '#ffffff', dark: '#c9d4e8', flowers: [], leaf: ['#8c6a52', '#7a5a46', '#9a7a62'] },
];
A.DIRT = ['#a9784b', '#87592f', '#6a4426'];
A.SAND = '#ead08c'; A.SNOWT = '#eef3fa'; A.WATER = '#56b8de'; A.DEEP = '#3a96cc';

/* ---------- terreno ---------- */
A.ground = function (ctx, x, y, T, st, se, time, nb) {
  const { TW, TH, LH } = A, w = TW / 2, h = TH / 2, v = T.v;
  if (T.t === 'water') {
    const top = y + 2;
    diamond(ctx, x, top, w, h, A.WATER);
    poly(ctx, [x - w, top, x, top - h, x, top + h], A.shade(A.WATER, 0.05));
    // reflejos que se mueven
    ctx.strokeStyle = 'rgba(255,255,255,0.32)'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      const ph = (time / 1600 + H(v, k)) % 1, px = x - 20 + H(v, k + 3) * 34 + ph * 6, py = top - 10 + H(v, k + 6) * 18;
      ctx.globalAlpha = Math.sin(ph * Math.PI); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 8, py); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    if (se === 3) diamond(ctx, x, top, w * 0.98, h * 0.98, 'rgba(230,240,255,0.25)');
    // espuma contra la orilla
    if (nb) {
      const edges = [[nb.n, [x, top - h, x + w, top]], [nb.e, [x + w, top, x, top + h]], [nb.s, [x, top + h, x - w, top]], [nb.w, [x - w, top, x, top - h]]];
      const fo = 0.55 + Math.sin(time / 500 + v) * 0.2;
      edges.forEach(([land, seg]) => { if (!land) return; ctx.strokeStyle = `rgba(255,255,255,${fo})`; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(seg[0], seg[1]); ctx.lineTo(seg[2], seg[3]); ctx.stroke(); ctx.strokeStyle = 'rgba(160,220,240,0.6)'; ctx.lineWidth = 4; ctx.globalAlpha = 0.35; const cx = (seg[0] + seg[2]) / 2, cy = (seg[1] + seg[3]) / 2; ctx.beginPath(); ctx.moveTo(seg[0] + (x - cx) * 0.12, seg[1] + (top - cy) * 0.12); ctx.lineTo(seg[2] + (x - cx) * 0.12, seg[3] + (top - cy) * 0.12); ctx.stroke(); ctx.globalAlpha = 1; });
    }
    return;
  }
  const P = A.SEASON[se];
  const yy = y - LH;
  let c1, c2;
  if (T.t === 'sand') { c1 = A.SAND; c2 = A.shade(A.SAND, 0.08); }
  else if (T.t === 'snow' || se === 3) { c1 = A.SNOWT; c2 = '#ffffff'; }
  else { c1 = P.grass; c2 = P.grass2; }
  // costados de tierra
  const side = T.t === 'snow' || se === 3 ? ['#b9c4da', '#9aa7c2'] : [A.DIRT[0], A.DIRT[1]];
  poly(ctx, [x - w, yy, x, yy + h, x, yy + h + LH + 2, x - w, yy + LH + 2], side[0]);
  poly(ctx, [x, yy + h, x + w, yy, x + w, yy + LH + 2, x, yy + h + LH + 2], side[1]);
  line(ctx, x - w, yy + 3, x, yy + h + 3, 'rgba(255,255,255,0.12)', 1, 'butt');
  // tapa
  poly(ctx, [x - w, yy, x, yy - h, x, yy + h], c2);
  poly(ctx, [x, yy - h, x + w, yy, x, yy + h], c1);
  // textura: matas y flores
  const pt = (u, k) => [x + (u - k) * w * 0.8, yy + (u + k - 1) * h * 0.8];
  if (T.t === 'sand') {
    ctx.strokeStyle = A.shade(A.SAND, -0.12); ctx.lineWidth = 0.9;
    for (let k = 0; k < 3; k++) { const [px, py] = pt(0.2 + H(v, k) * 0.6, 0.2 + H(v, k + 5) * 0.6); ctx.beginPath(); ctx.moveTo(px - 6, py); ctx.quadraticCurveTo(px - 1, py - 2.5, px + 5, py); ctx.stroke(); }
    if (H(v, 40) < 0.3) { const [px, py] = pt(0.6, 0.4); line(ctx, px, py, px, py - 9, '#4f8a3a', 2.4); line(ctx, px - 3, py - 4, px - 3, py - 7, '#4f8a3a', 2); line(ctx, px - 3, py - 4, px, py - 4, '#4f8a3a', 2); }
  } else if (se === 3 || T.t === 'snow') {
    for (let k = 0; k < 4; k++) { const [px, py] = pt(0.15 + H(v, k) * 0.7, 0.15 + H(v, k + 5) * 0.7); ell(ctx, px, py, 5, 1.4, '#dfe6f2'); }
    if (H(v, 41) < 0.3) { const [px, py] = pt(0.5, 0.6); ell(ctx, px, py, 3, 2, '#9aa3b8'); ell(ctx, px - 0.5, py - 1.5, 2.6, 1.2, '#ffffff'); }
  } else {
    for (let k = 0; k < 6; k++) {
      const [px, py] = pt(0.1 + H(v, k) * 0.8, 0.1 + H(v, k + 9) * 0.8);
      ctx.fillStyle = k % 2 ? P.tuft : P.dark;
      ctx.beginPath(); ctx.moveTo(px - 2.2, py); ctx.lineTo(px - 0.8, py - 3.6); ctx.lineTo(px, py - 0.6); ctx.lineTo(px + 1, py - 4.2); ctx.lineTo(px + 2.4, py); ctx.closePath(); ctx.fill();
    }
    if (P.flowers.length && H(v, 30) < 0.45) for (let k = 0; k < 3; k++) { const [px, py] = pt(0.15 + H(v, k + 31) * 0.7, 0.15 + H(v, k + 35) * 0.7); const c = P.flowers[Math.floor(H(v, k + 39) * P.flowers.length)]; circ(ctx, px, py, 1.3, c); circ(ctx, px, py, 0.5, '#fff8d0'); }
    if (H(v, 50) < 0.2) { const [px, py] = pt(0.7, 0.3); ell(ctx, px, py, 2.6, 1.7, '#9894ae'); ell(ctx, px - 0.6, py - 0.6, 1.6, 1, '#c4c0d6'); }
  }
};
A.groundTop = (x, y, T) => T.t === 'water' ? y + 2 : y - A.LH; // altura de la tapa

/* ---------- niebla ---------- */
A.fog = function (ctx, x, y, v, near, time) {
  const { TW, TH, LH } = A, w = TW / 2, h = TH / 2;
  const base = near ? '#c8cee6' : '#a8aecb', side = near ? '#aab1cf' : '#8d93b3', hi = near ? '#eef1fb' : '#c9cde4';
  const yy = y - LH - 4;
  poly(ctx, [x - w, yy, x, yy + h, x, yy + h + LH + 6, x - w, yy + LH + 6], side);
  poly(ctx, [x, yy + h, x + w, yy, x + w, yy + LH + 6, x, yy + h + LH + 6], A.shade(side, -0.08));
  diamond(ctx, x, yy, w, h, base);
  const bob = Math.sin(time / 1400 + v) * 1.2;
  const puffs = [[-16, -2, 13], [14, -5, 14], [0, 8, 12], [-4, -12, 10]];
  puffs.forEach(([dx, dy, r], k) => { const rr = r * (0.85 + H(v, k) * 0.3); ell(ctx, x + dx, yy + dy + bob + 2, rr, rr * 0.5, A.shade(base, -0.06)); ell(ctx, x + dx, yy + dy + bob, rr, rr * 0.48, base); ell(ctx, x + dx - rr * 0.25, yy + dy + bob - rr * 0.15, rr * 0.55, rr * 0.25, hi); });
};

/* ---------- árboles ---------- */
A.tree = function (ctx, x, y, s, se, k, pine, sway) {
  const P = A.SEASON[se];
  shadow(ctx, x + 2 * s, y + 1, 8 * s, 3.2 * s);
  const trunk = '#7a5236';
  const sw = sway * s;
  if (pine) {
    poly(ctx, [x - 1.6 * s, y, x + 1.6 * s, y, x + 1.4 * s, y - 7 * s, x - 1.4 * s, y - 7 * s], trunk);
    const c1 = ['#2f7a52', '#2a6e4a', '#358457'][k % 3];
    for (let t = 0; t < 3; t++) {
      const by = y - 5 * s - t * 8 * s, hw = (12 - t * 3) * s, ah = 15 * s;
      poly(ctx, [x - hw, by, x + sw * (t + 1) * 0.3, by - ah, x, by + 2.5 * s], S(c1, 0.12));
      poly(ctx, [x + sw * (t + 1) * 0.3, by - ah, x + hw, by, x, by + 2.5 * s], S(c1, -0.18));
      if (se === 3) { poly(ctx, [x - hw * 0.45, by - ah * 0.55, x + sw * (t + 1) * 0.3, by - ah, x + hw * 0.45, by - ah * 0.55, x, by - ah * 0.45], '#f4f8ff'); }
    }
    return;
  }
  if (se === 3) {
    // árbol pelado con nieve en las ramas
    poly(ctx, [x - 1.8 * s, y, x + 1.8 * s, y, x + 1.2 * s, y - 16 * s, x - 1.2 * s, y - 16 * s], trunk);
    [[-9, -24, -2, -12], [8, -26, 1, -14], [-6, -30, -1, -18], [4, -32, 0, -20], [-12, -18, -3, -10], [11, -19, 2, -11]].forEach(([ax, ay, bx, by]) => { line(ctx, x + bx * s, y + by * s, x + ax * s + sw, y + ay * s, '#6a4a36', 1.4 * s); circ(ctx, x + ax * s + sw, y + ay * s - 0.6, 1.6 * s, '#ffffff'); });
    return;
  }
  const c1 = P.leaf[k % P.leaf.length], cl = S(c1, 0.16), cd = S(c1, -0.18);
  poly(ctx, [x - 1.8 * s, y, x + 1.8 * s, y, x + 1.4 * s, y - 10 * s, x - 1.4 * s, y - 10 * s], trunk);
  const R = 9.5 * s, cx = x + sw, cy = y - 10 * s - R * 0.8;
  const pts = []; for (let a = 0; a < 9; a++) { const an = a / 9 * Math.PI * 2 + 0.2; pts.push(cx + Math.cos(an) * R * (0.92 + H(k, a) * 0.12), cy + Math.sin(an) * R * 0.9); }
  poly(ctx, pts, c1);
  poly(ctx, [cx - R, cy, cx - R * 0.2, cy - R * 0.95, cx, cy, cx - R * 0.3, cy + R * 0.85], cl);
  poly(ctx, [cx + R * 0.2, cy - R * 0.2, cx + R * 0.95, cy + R * 0.2, cx + R * 0.4, cy + R * 0.85], cd);
  poly(ctx, [cx - R * 0.55, cy - R * 0.55, cx - R * 0.1, cy - R * 0.9, cx - R * 0.05, cy - R * 0.45], S(c1, 0.32));
  if (se === 0 && k % 2 === 0) for (let j = 0; j < 6; j++) circ(ctx, cx - R * 0.7 + H(k, j + 10) * R * 1.4, cy - R * 0.6 + H(k, j + 20) * R * 1.2, 1.1 * s, P.blossom);
  if (se === 1 && k % 3 === 0) for (let j = 0; j < 4; j++) circ(ctx, cx - R * 0.6 + H(k, j + 10) * R * 1.2, cy - R * 0.4 + H(k, j + 20) * R, 1.2 * s, '#e0403a');
};
A.forest = function (ctx, x, y, v, se, pine, sway) {
  const { TW, TH } = A;
  const spots = [[0.28, 0.3], [0.72, 0.28], [0.5, 0.55], [0.22, 0.72], [0.78, 0.7]].slice(0, 3 + (v % 3));
  const list = spots.map(([u, k], n) => ({ px: x + (u - k) * TW * 0.36, py: y + (u + k - 1) * TH * 0.36, n })).sort((a, b) => a.py - b.py);
  list.forEach(({ px, py, n }) => A.tree(ctx, px, py, 0.82 + H(v, n) * 0.22, se, v + n, pine || (v + n) % 4 === 0, sway ? Math.sin(n + v) * 0.8 : 0));
};
A.mountain = function (ctx, x, y, v, se) {
  const snow = se === 3;
  shadow(ctx, x + 3, y + 4, 34, 13);
  const peak = (px, py, hw, hh, c) => {
    const tip = [px + (H(v, 3) - 0.5) * 4, py - hh];
    poly(ctx, [px - hw, py, px - hw * 0.15, py + hw * 0.32, ...tip], S(c, 0.12));
    poly(ctx, [px - hw * 0.15, py + hw * 0.32, px + hw, py, ...tip], S(c, -0.22));
    poly(ctx, [px - hw * 0.55, py + hw * 0.08, px - hw * 0.15, py + hw * 0.32, tip[0] - hw * 0.15, tip[1] + hh * 0.45], S(c, 0.02));
    const sc = snow ? 0.55 : 0.3;
    poly(ctx, [tip[0] - hw * sc * 0.9, tip[1] + hh * sc, tip[0] - hw * sc * 0.1, tip[1] + hh * sc * 1.15, tip[0], tip[1] + hh * sc * 0.85, tip[0] + hw * sc * 0.4, tip[1] + hh * sc * 1.1, tip[0] + hw * sc * 0.85, tip[1] + hh * sc, ...tip], '#f4f8ff');
    poly(ctx, [tip[0], tip[1] + hh * sc * 0.85, tip[0] + hw * sc * 0.4, tip[1] + hh * sc * 1.1, tip[0] + hw * sc * 0.85, tip[1] + hh * sc, ...tip], '#d4dcec');
  };
  peak(x + 14, y - 2, 20, 34, '#8c88a4');
  peak(x - 8, y + 4, 30, 50, '#9a96b2');
  // rocas al pie
  [[-24, 8, 5], [22, 10, 4], [4, 14, 3]].forEach(([dx, dy, r]) => { ell(ctx, x + dx, y + dy, r, r * 0.6, '#7f7b96'); ell(ctx, x + dx - 1, y + dy - 1, r * 0.6, r * 0.35, '#b4b0c8'); });
  if (!snow) { [[-18, 12], [16, 14]].forEach(([dx, dy]) => { poly(ctx, [x + dx - 2, y + dy, x + dx, y + dy - 4, x + dx + 2, y + dy], A.SEASON[se].dark); }); }
};
})();

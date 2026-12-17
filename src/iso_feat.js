/* COMARCA — elementos del mapa, aldeanos, pájaros e íconos vectoriales */
'use strict';
(function () {
const CM = window.CM, A = CM.Art, S = A.shade, H = A.hash;
const { P3, prism, lerp, poly, circ, ell, line, box, box1, cyl, cone, shadow } = A.prim;
/* cubierta arqueada a lo largo de X (lona, tapa de cofre). Perfil: Y = ry·cosθ, Z = z0 + rz·sinθ */
function archX(ctx, p, x0, x1, ry, z0, rz, c, cap, n = 6) {
  const pts = []; for (let k = 0; k <= n; k++) { const a = Math.PI * k / n; pts.push([ry * Math.cos(a), z0 + rz * Math.sin(a)]); }
  // facetas de atrás hacia adelante
  for (let k = n - 1; k >= 0; k--) { const [y0, za] = pts[k + 1], [y1, zb] = pts[k], ny = (Math.sin(Math.PI * (k + 0.5) / n)); const lit = 0.18 * ny + (k < n / 2 ? -0.04 : 0.1);
    poly(ctx, [...p(x0, y0, za), ...p(x1, y0, za), ...p(x1, y1, zb), ...p(x0, y1, zb)], S(c, lit)); }
  // tapa en el extremo +X
  const e = []; pts.forEach(([yy, zz]) => e.push(...p(x1, yy, zz))); poly(ctx, e, cap || S(c, -0.2));
  return pts;
}

const F = {};
/* animales mirando a la derecha; f = dirección (1 o −1) */
function cow(ctx, x, y, t, flip, k) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip, 1);
  shadow(ctx, 0, 1, 9, 3);
  const bob = Math.sin(t / 500 + k) * 0.4;
  [[-5, 0], [-2, 1.4], [3, 0], [6, 1.4]].forEach(([dx, dy]) => line(ctx, dx, dy, dx, dy - 4, '#3a2f3a', 1.6, 'butt'));
  ell(ctx, 0, -6, 8.5, 4.6, '#fbf6ee'); ell(ctx, -1, -7.4, 7, 2.6, '#ffffff');
  ell(ctx, -3, -5, 2.6, 2, '#3a2f3a'); ell(ctx, 3.4, -7, 2.2, 1.6, '#3a2f3a'); ell(ctx, -5.6, -7.6, 1.4, 1.1, '#3a2f3a');
  ell(ctx, 9, -8 + bob, 3.2, 2.6, '#fbf6ee'); ell(ctx, 11, -7 + bob, 1.8, 1.4, '#f2b4c0'); circ(ctx, 9.4, -9 + bob, 0.6, '#2b2335');
  line(ctx, 7.6, -10.2 + bob, 6.6, -12 + bob, '#e6dcc8', 1); line(ctx, 9.6, -10.5 + bob, 10.6, -12.2 + bob, '#e6dcc8', 1);
  line(ctx, -8.4, -7, -10, -3, '#3a2f3a', 0.8);
  ctx.restore();
}
F.cows = (ctx, x, y, o) => { cow(ctx, x - 12, y - 3, o.t, 1, 0); cow(ctx, x + 12, y + 6, o.t, -1, 2); if (o.se !== 3) { ell(ctx, x + 2, y - 10, 3, 1.2, A.SEASON[o.se].dark); } };
function hen(ctx, x, y, t, k) {
  const peck = Math.sin(t / 300 + k * 2) > 0.6 ? 1.6 : 0;
  shadow(ctx, x, y + 0.5, 3.5, 1.2);
  line(ctx, x - 0.6, y, x - 0.6, y - 2, '#e0962c', 0.8); line(ctx, x + 0.8, y, x + 0.8, y - 2, '#e0962c', 0.8);
  ell(ctx, x, y - 3.6, 3.4, 2.6, '#fbf6ee'); ell(ctx, x - 2.6, y - 4.6, 1.4, 1.8, '#e6dcc8');
  circ(ctx, x + 2.6, y - 5.6 + peck, 1.6, '#ffffff'); poly(ctx, [x + 2.2, y - 7.4 + peck, x + 3, y - 8.6 + peck, x + 3.4, y - 7 + peck], '#e0403a');
  poly(ctx, [x + 4, y - 5.8 + peck, x + 5.4, y - 5.2 + peck, x + 4, y - 4.8 + peck], '#f2b544'); circ(ctx, x + 3, y - 6 + peck, 0.4, '#2b2335');
}
F.chickens = (ctx, x, y, o) => { [[-14, -2], [4, -8], [14, 4], [-4, 6]].forEach(([dx, dy], k) => hen(ctx, x + dx, y + dy, o.t, k)); circ(ctx, x - 6, y - 1, 0.7, '#e6c45a'); circ(ctx, x + 8, y - 2, 0.7, '#e6c45a'); };
F.deer = (ctx, x, y, o) => {
  ctx.save(); ctx.translate(x, y + 2);
  shadow(ctx, 0, 1, 9, 3);
  [[-5, 0], [-3, 1], [4, 0], [6, 1]].forEach(([dx, dy]) => line(ctx, dx, dy, dx, dy - 7, '#7a5236', 1.3, 'butt'));
  ell(ctx, 0, -9, 7.5, 3.6, '#b98252'); ell(ctx, -1, -10.2, 5.6, 1.6, '#c99a68'); ell(ctx, -6.6, -9.4, 1.8, 1.4, '#fbf6ee');
  poly(ctx, [5, -11, 8, -16, 10, -15, 7.6, -10], '#b98252');
  ell(ctx, 10, -16.4, 2.8, 2, '#b98252'); circ(ctx, 12.4, -16, 0.8, '#2b2335'); circ(ctx, 10.4, -17, 0.5, '#2b2335');
  ctx.strokeStyle = '#e6d2b0'; ctx.lineWidth = 0.9; ctx.lineCap = 'round';
  [[9, -18, 7, -24], [7.6, -21, 5.4, -22.6], [10.6, -18, 12, -24], [11.6, -21.6, 14, -22.4]].forEach(([a, b, c, d]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); });
  ctx.restore();
};
F.fish = (ctx, x, y, o) => {
  const t = o.t / 1000;
  for (let k = 0; k < 2; k++) { const ph = (t * 0.6 + k * 0.5) % 1, px = x - 10 + k * 18, py = y + 2 - k * 6; ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - ph)})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(px, py, 3 + ph * 9, (3 + ph * 9) * 0.45, 0, 0, Math.PI * 2); ctx.stroke(); }
  const j = (t * 0.7) % 1;
  if (j < 0.35) { const u = j / 0.35, px = x - 4 + u * 12, py = y - 2 - Math.sin(u * Math.PI) * 12; ctx.save(); ctx.translate(px, py); ctx.rotate(-0.8 + u * 1.6); ell(ctx, 0, 0, 3.6, 1.6, '#7aa6d6'); ell(ctx, -0.4, -0.5, 2.4, 0.7, '#cfe6ff'); poly(ctx, [-3.4, 0, -5.6, -1.8, -5.6, 1.8], '#5a86c0'); circ(ctx, 2, -0.4, 0.4, '#2b2335'); ctx.restore(); }
};
F.ore = (ctx, x, y, o) => {
  const cr = (px, py, s, c) => { const h = 12 * s, w = 3.2 * s; poly(ctx, [px - w, py, px, py + w * 0.5, px, py - h, px - w * 0.6, py - h + w], S(c, 0.25)); poly(ctx, [px, py + w * 0.5, px + w, py, px + w * 0.6, py - h + w, px, py - h], S(c, -0.15)); poly(ctx, [px - w * 0.6, py - h + w, px, py - h - 2.4 * s, px + w * 0.6, py - h + w, px, py - h], S(c, 0.5)); };
  shadow(ctx, x + 2, y + 4, 14, 5);
  cr(x - 6, y + 2, 1, '#8a5ad0'); cr(x + 4, y + 4, 0.8, '#5468d0'); cr(x + 1, y - 2, 1.2, '#9466d8'); cr(x + 10, y - 1, 0.6, '#8a5ad0');
  const g = 0.5 + Math.sin(o.t / 400) * 0.5; circ(ctx, x + 1, y - 15, 1.3 * g + 0.3, 'rgba(255,255,255,0.9)');
};
F.chest = (ctx, x, y, o) => {
  const wet = o.ter === 'water';
  if (wet) { y += 3 + Math.sin((o.t || 0) / 500 + x) * 0.8; ell(ctx, x, y + 2, 14, 6, 'rgba(255,255,255,0.25)'); } else shadow(ctx, x + 2, y + 4, 12, 4.5);
  const p = P3(x, y + 2), L = 5, W = 3.4, Hb = 5.5, G1 = '#e6b33a', G2 = '#b8862a';
  if (wet) { const q1 = p(-L - 1, W + 0.6, 2.4), q2 = p(L + 0.6, W + 0.6, 2.4), q3 = p(L + 0.6, -W - 1, 2.4); ctx.save(); ctx.beginPath(); ctx.moveTo(...q1); ctx.lineTo(...q2); ctx.lineTo(...q3); ctx.lineTo(q3[0], q3[1] - 40); ctx.lineTo(q1[0], q1[1] - 40); ctx.closePath(); ctx.clip(); }
  prism(ctx, x, y + 2, -L, L, -W, W, 0, Hb, '#c99a68', '#a06a3c', '#7a4f2c');
  ctx.strokeStyle = 'rgba(60,36,20,0.35)'; ctx.lineWidth = 0.6; [1.8, 3.6].forEach(z => { ctx.beginPath(); ctx.moveTo(...p(-L, W, z)); ctx.lineTo(...p(L, W, z)); ctx.lineTo(...p(L, -W, z)); ctx.stroke(); });
  archX(ctx, p, -L, L, W, Hb, 3, '#c99a68', '#8a5d3d');
  // flejes dorados que siguen la caja y la tapa
  [-2.6, 2.6].forEach(X => { const pts = [p(X, W + 0.05, 0)]; pts.push(p(X, W + 0.05, Hb)); for (let k = 0; k <= 3; k++) { const a = Math.PI / 2 * k / 3; pts.push(p(X, W * Math.cos(a) + 0.05, Hb + 3 * Math.sin(a) + 0.05)); }
    ctx.beginPath(); ctx.moveTo(...pts[0]); pts.slice(1).forEach(q => ctx.lineTo(...q)); ctx.lineWidth = 1.4; ctx.strokeStyle = G1; ctx.stroke(); });
  [p(L + 0.05, 2, 0), p(L + 0.05, 2, Hb)].reduce((a, b) => (line(ctx, a[0], a[1], b[0], b[1], G2, 1.4, 'butt'), b));
  [p(L + 0.05, -2, 0), p(L + 0.05, -2, Hb)].reduce((a, b) => (line(ctx, a[0], a[1], b[0], b[1], G2, 1.4, 'butt'), b));
  // cerradura en el frente
  const l1 = p(-0.8, W + 0.1, Hb - 2.6), l2 = p(0.8, W + 0.1, Hb - 2.6), l3 = p(0.8, W + 0.1, Hb + 0.8), l4 = p(-0.8, W + 0.1, Hb + 0.8);
  poly(ctx, [...l1, ...l2, ...l3, ...l4], '#f5d55a'); const kh = p(0, W + 0.15, Hb - 1.4); circ(ctx, kh[0], kh[1], 0.45, '#3a2a1a');
  if (wet) { ctx.restore(); // espuma en la línea de flotación
    ctx.beginPath(); ctx.moveTo(...p(-L - 1, W + 0.6, 2.4)); ctx.lineTo(...p(L + 0.6, W + 0.6, 2.4)); ctx.lineTo(...p(L + 0.6, -W - 1, 2.4)); ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.stroke();
  }
  const g = Math.sin(o.t / 300); if (g > 0.3) { const px = x - 8 + H(Math.floor(o.t / 1000), 1) * 16, py = y - 14 - H(Math.floor(o.t / 1000), 2) * 4; line(ctx, px - 2.5, py, px + 2.5, py, '#fff6c8', 1); line(ctx, px, py - 2.5, px, py + 2.5, '#fff6c8', 1); }
};
F.ruins = (ctx, x, y, o) => {
  const col = (px, py, h, broke) => { cyl(ctx, px, py, 3.2, h, '#d8d2c6', 1.6); if (broke) poly(ctx, [px - 3.2, py - h, px - 1, py - h - 2.4, px + 1.4, py - h - 0.6, px + 3.2, py - h - 1.8, px + 3.2, py - h + 0.8, px - 3.2, py - h + 0.8], '#d8d2c6'); box(ctx, px, py + 1, 4.2, 2.1, 1.6, '#c4bdb0', '#b0a89a', '#8f887e'); };
  shadow(ctx, x, y + 4, 26, 9);
  col(x - 18, y + 1, 22, false); box(ctx, x - 10, y - 10, 12, 3, 3, '#ccc5b8', '#b8b0a4', '#968e82');
  col(x - 4, y - 6, 18, false);
  col(x + 12, y + 6, 10, true);
  box(ctx, x + 4, y + 12, 5, 2.5, 3, '#ccc5b8', '#b8b0a4', '#968e82'); box(ctx, x + 22, y - 2, 4, 2, 2.5, '#ccc5b8', '#b8b0a4', '#968e82');
  if (o.se !== 3) [[x - 18, y - 8], [x - 17, y - 14], [x - 4, y - 12], [x + 12, y]].forEach(([px, py]) => { ell(ctx, px - 1, py, 2.2, 1.4, '#4f8a3a'); ell(ctx, px - 1.6, py - 0.6, 1.2, 0.7, '#6cb04a'); });
};
F.settlers = (ctx, x, y, o) => {
  shadow(ctx, x - 2, y + 4, 22, 8);
  const bx = x - 5, by = y + 1, p = P3(bx, by), L = 9, W = 4.6;
  const wheel = (X, Y) => { const r = 3, c = [X, Y, 3], rim = []; for (let k = 0; k <= 16; k++) { const a = Math.PI * 2 * k / 16; rim.push(p(X + r * Math.cos(a), Y, 3 + r * Math.sin(a))); }
    ctx.beginPath(); ctx.moveTo(...rim[0]); rim.forEach(q => ctx.lineTo(...q)); ctx.lineWidth = 1.5; ctx.strokeStyle = '#5e3b28'; ctx.stroke();
    const ce = p(...c); for (let k = 0; k < 4; k++) { const a = Math.PI * k / 4, q1 = p(X + r * Math.cos(a), Y, 3 + r * Math.sin(a)), q2 = p(X - r * Math.cos(a), Y, 3 - r * Math.sin(a)); line(ctx, q1[0], q1[1], q2[0], q2[1], '#7a5236', 0.7); } circ(ctx, ce[0], ce[1], 0.9, '#3a2a1a'); };
  wheel(-5.5, -W - 0.4); wheel(5.5, -W - 0.4);
  // lanza y yugo hacia adelante
  line(ctx, ...p(L, 0, 3.4), ...p(L + 7, 0, 2), '#6e4a2e', 1.2);
  prism(ctx, bx, by, -L, L, -W, W, 3, 6, '#c99a68', '#9b6a43', '#7a5236');
  ctx.strokeStyle = 'rgba(60,36,20,0.4)'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(...p(-L, W, 4.5)); ctx.lineTo(...p(L, W, 4.5)); ctx.stroke();
  // lona arqueada con arcos de madera
  archX(ctx, p, -L + 1, L - 1, W - 0.2, 6, 7.5, '#f2ead8', '#d8ccb4', 7);
  for (let X = -L + 1; X <= L - 1 + 0.01; X += (2 * L - 2) / 3) { ctx.beginPath(); for (let k = 0; k <= 7; k++) { const a = Math.PI * k / 7, q = p(X, (W - 0.1) * Math.cos(a), 6 + 7.6 * Math.sin(a)); k ? ctx.lineTo(...q) : ctx.moveTo(...q); } ctx.lineWidth = 0.7; ctx.strokeStyle = 'rgba(140,110,70,0.55)'; ctx.stroke(); }
  // boca de la lona (abertura oscura)
  const op = []; for (let k = 0; k <= 8; k++) { const a = Math.PI * k / 8; op.push(...p(L - 0.9, (W - 1.6) * Math.cos(a), 6 + 5.6 * Math.sin(a))); } poly(ctx, op, '#5a4636');
  wheel(-5.5, W + 0.4); wheel(5.5, W + 0.4);
  CM.Art.person(ctx, x + 18, y + 2, 3, o.t, 0.8); CM.Art.person(ctx, x + 22, y - 4, 7, o.t, 0.8);
};
F.village = (ctx, x, y, o) => {
  const hut = (hx, hy) => { shadow(ctx, hx + 2, hy + 2, 10, 4); cyl(ctx, hx, hy, 7, 7, '#e6cf9e', 3.5); cone(ctx, hx, hy - 7, 9, 10, '#d9b45a', o.se === 3); poly(ctx, [hx - 2, hy + 3.4, hx + 1.4, hy + 3.2, hx + 1.4, hy - 2, hx - 2, hy - 2], '#6e4a2e'); };
  hut(x - 12, y - 4); hut(x + 12, y + 4);
  const fx = x + 2, fy = y + 12; ell(ctx, fx, fy, 3.4, 1.6, '#8c88a0'); poly(ctx, [fx - 2, fy, fx, fy - 6 - Math.sin(o.t / 100), fx + 2, fy], '#f08a2a');
};
function wolf(ctx, x, y, t, flip, k) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip, 1);
  shadow(ctx, 0, 1, 9, 3);
  const step = Math.sin(t / 220 + k) * 1.2;
  [[-5, step], [-2, -step], [3, step], [6, -step]].forEach(([dx, s]) => line(ctx, dx, 0, dx + s * 0.5, -5, '#6d6a86', 1.6, 'butt'));
  poly(ctx, [-8, -7, -3, -10, 5, -10, 8, -7, 6, -4, -6, -4], '#9894ae'); poly(ctx, [-6, -9, 4, -10, 5, -8.6, -5, -7.6], '#b4b0c8');
  poly(ctx, [-8, -7, -14, -9, -13, -7.4, -7, -5.6], '#8c88a0');
  poly(ctx, [6, -9, 10, -12, 14, -10, 13, -8, 8, -6], '#9894ae'); poly(ctx, [9, -11, 10, -15, 11.6, -11.6], '#7f7b96'); poly(ctx, [11.4, -11.4, 12.6, -14.6, 13.2, -11], '#6d6a86');
  circ(ctx, 11.4, -10.4, 0.7, '#ff4a3a'); circ(ctx, 14.2, -9.4, 0.6, '#2b2335');
  ctx.restore();
}
F.wolves = (ctx, x, y, o) => { wolf(ctx, x - 10, y - 4, o.t, 1, 0); wolf(ctx, x + 10, y + 6, o.t, -1, 2); };
F.bandits = (ctx, x, y, o) => {
  shadow(ctx, x - 4, y + 4, 22, 8);
  const L = [x - 22, y + 2], Fp = [x - 6, y + 10], R = [x + 6, y + 2], T = [x - 8, y - 18];
  poly(ctx, [...L, ...Fp, ...T], '#5f6886'); poly(ctx, [...Fp, ...R, ...T], '#454b64'); poly(ctx, [x - 10, y + 7.5, x - 6, y + 10, x - 7.6, y - 4], '#1b1424');
  line(ctx, T[0], T[1], T[0], T[1] - 6, '#4a3022', 1.2); poly(ctx, [T[0], T[1] - 6, T[0] + 6, T[1] - 4.5, T[0], T[1] - 3], '#2b2335');
  if (o.se === 3) poly(ctx, [T[0] - 4, T[1] + 8, T[0], T[1], T[0] + 3, T[1] + 7], '#f4f8ff');
  const fx = x + 12, fy = y + 9; ell(ctx, fx, fy, 3.4, 1.6, '#8c88a0'); poly(ctx, [fx - 2.4, fy, fx, fy - 7 - Math.sin(o.t / 90) * 1.5, fx + 2.4, fy], '#f08a2a'); poly(ctx, [fx - 1.2, fy, fx + 0.2, fy - 4.4, fx + 1.4, fy], '#ffd24a');
  CM.Art.person(ctx, x + 20, y + 2, 1, o.t, 1, { hood: '#3a2f3a', cloth: '#5e3b28', scarf: '#c94b3b', weapon: true });
};
F.obelisk = (ctx, x, y, o) => {
  shadow(ctx, x + 2, y + 4, 12, 4.5);
  box(ctx, x, y + 2, 9, 4.5, 3, '#8c88a0', '#7a7690', '#5c5872');
  const h = 34;
  poly(ctx, [x - 5, y - 1, x, y + 1.5, x, y - h, x - 3.4, y - h + 2], '#7a4ec4'); poly(ctx, [x, y + 1.5, x + 5, y - 1, x + 3.4, y - h + 2, x, y - h], '#4e2e8a');
  poly(ctx, [x - 3.4, y - h + 2, x, y - h - 6, x + 3.4, y - h + 2, x, y - h], '#a87ef0');
  const g = 0.55 + Math.sin(o.t / 500) * 0.45;
  ctx.fillStyle = `rgba(210,180,255,${g})`;
  [[-3, -8], [-2, -15], [-3.2, -22], [-2, -28]].forEach(([dx, dy]) => { ctx.fillRect(x + dx, y + dy, 1.6, 2.4); });
  if (g > 0.7) { circ(ctx, x - 9, y - 18, 1, '#e0ccff'); circ(ctx, x + 8, y - 26, 0.8, '#e0ccff'); }
};
F.stump = (ctx, x, y, o) => { [[-12, -2], [8, -6], [0, 8]].forEach(([dx, dy], k) => { shadow(ctx, x + dx + 1, y + dy + 1, 4.5, 1.8); cyl(ctx, x + dx, y + dy, 3.6 - k * 0.3, 3, '#8a5d3d', 1.8); ell(ctx, x + dx, y + dy - 3, 3.6 - k * 0.3, 1.8, '#d6a86a'); ctx.strokeStyle = '#a8774c'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.ellipse(x + dx, y + dy - 3, 2, 1, 0, 0, Math.PI * 2); ctx.stroke(); }); };
A.feature = function (ctx, x, y, id, o) { (F[id] || (() => { }))(ctx, x, y, o); };
A.FEATURES = F;

/* ---------- personas ---------- */
const CLOTH = ['#3c4cb0', '#a63a33', '#3a8243', '#c9a43a', '#6a3ea8', '#b08a62', '#2f7a8a', '#d46a9a'];
const HAIR = ['#4a3022', '#d49b2b', '#2b2335', '#86593a', '#2b2335', '#a63a33', '#66432d', '#c4c0d6'];
A.person = function (ctx, x, y, n, t, s = 1, opt = {}) {
  const step = Math.sin(t / 140 + n) * 1.2 * s;
  shadow(ctx, x, y + 0.5, 3 * s, 1.1 * s);
  line(ctx, x - 0.9 * s, y, x - 0.9 * s + step * 0.4, y - 3.4 * s, '#3a2f3a', 1.2 * s, 'butt'); line(ctx, x + 0.9 * s, y, x + 0.9 * s - step * 0.4, y - 3.4 * s, '#3a2f3a', 1.2 * s, 'butt');
  const c = opt.cloth || CLOTH[n % CLOTH.length];
  poly(ctx, [x - 2.4 * s, y - 3 * s, x + 2.4 * s, y - 3 * s, x + 1.8 * s, y - 8 * s, x - 1.8 * s, y - 8 * s], c);
  poly(ctx, [x - 2.4 * s, y - 3 * s, x - 0.2 * s, y - 3 * s, x - 0.4 * s, y - 8 * s, x - 1.8 * s, y - 8 * s], S(c, 0.18));
  if (opt.scarf) poly(ctx, [x - 1.8 * s, y - 8 * s, x + 1.8 * s, y - 8 * s, x + 1.6 * s, y - 6.8 * s, x - 1.6 * s, y - 6.8 * s], opt.scarf);
  circ(ctx, x, y - 10 * s, 2.1 * s, '#e8b088');
  if (opt.hood) { ctx.beginPath(); ctx.arc(x, y - 10.4 * s, 2.5 * s, Math.PI, 0); ctx.fillStyle = opt.hood; ctx.fill(); }
  else { ctx.beginPath(); ctx.arc(x, y - 10.4 * s, 2.2 * s, Math.PI * 1.05, -0.05); ctx.fillStyle = HAIR[n % HAIR.length]; ctx.fill(); }
  if (opt.weapon) line(ctx, x + 3 * s, y - 2 * s, x + 3 * s, y - 13 * s, '#c4c0d6', 0.9 * s);
};
A.bird = function (ctx, x, y, f, s = 1) { ctx.strokeStyle = '#2b2335'; ctx.lineWidth = 1 * s; ctx.lineCap = 'round'; ctx.beginPath(); const w = f ? -2.2 : 1.6; ctx.moveTo(x - 4 * s, y + w * s); ctx.quadraticCurveTo(x - 2 * s, y - 1 * s, x, y + 0.6 * s); ctx.quadraticCurveTo(x + 2 * s, y - 1 * s, x + 4 * s, y + w * s); ctx.stroke(); };

/* ---------- íconos vectoriales (64 px) ---------- */
const I = {};
const ring = (ctx, x, y, r, c, w) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); };
I.food = c => { circ(c, 32, 37, 20, '#c9282e'); circ(c, 32, 37, 18, '#e8363a'); ell(c, 25, 30, 7, 9, '#ff6a62'); ell(c, 23, 27, 2.6, 3.4, '#ffd0c8'); line(c, 32, 19, 34, 9, '#6e4a2e', 3.4); ctx2(c, () => { c.beginPath(); c.ellipse(42, 14, 8, 4, -0.5, 0, Math.PI * 2); c.fillStyle = '#5aab4a'; c.fill(); }); };
const ctx2 = (c, fn) => { c.save(); fn(); c.restore(); };
I.gold = c => { circ(c, 32, 33, 24, '#a8721e'); circ(c, 32, 32, 24, '#f2c33e'); circ(c, 32, 32, 18, '#e0a82a'); circ(c, 32, 32, 16, '#f5d55a'); c.font = 'bold 22px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#c9962a'; c.fillText('$', 32, 33); ell(c, 23, 22, 5, 3, 'rgba(255,255,255,0.65)'); };
I.faith = c => { const g = c.createRadialGradient(32, 18, 2, 32, 18, 18); g.addColorStop(0, 'rgba(255,224,138,0.9)'); g.addColorStop(1, 'rgba(255,224,138,0)'); c.fillStyle = g; c.fillRect(10, 0, 44, 36); poly(c, [24, 30, 40, 30, 40, 56, 24, 56], '#f6f1e6'); poly(c, [24, 30, 30, 30, 30, 56, 24, 56], '#ffffff'); ell(c, 32, 30, 8, 2.5, '#e6dcc8'); poly(c, [16, 56, 48, 56, 44, 62, 20, 62], '#d49b2b'); line(c, 32, 30, 32, 24, '#3a2f3a', 2); c.beginPath(); c.moveTo(32, 6); c.quadraticCurveTo(40, 18, 32, 25); c.quadraticCurveTo(24, 18, 32, 6); c.fillStyle = '#f08a2a'; c.fill(); c.beginPath(); c.moveTo(32, 12); c.quadraticCurveTo(36, 19, 32, 23); c.quadraticCurveTo(28, 19, 32, 12); c.fillStyle = '#ffe08a'; c.fill(); };
I.prod = c => { line(c, 14, 54, 38, 26, '#9b6a43', 6); line(c, 14, 54, 38, 26, 'rgba(255,255,255,0.2)', 2); c.save(); c.translate(40, 22); c.rotate(-0.72); poly(c, [-13, -7, 13, -7, 13, 7, -13, 7], '#8c88a0'); poly(c, [-13, -7, 13, -7, 13, -2, -13, -2], '#c4c0d6'); c.restore(); };
I.people = c => { circ(c, 32, 18, 10, '#e8b088'); c.beginPath(); c.arc(32, 16, 10.5, Math.PI, 0); c.fillStyle = '#6e4a2e'; c.fill(); c.beginPath(); c.moveTo(12, 58); c.quadraticCurveTo(12, 32, 32, 32); c.quadraticCurveTo(52, 32, 52, 58); c.closePath(); c.fillStyle = '#3c4cb0'; c.fill(); c.beginPath(); c.moveTo(12, 58); c.quadraticCurveTo(12, 34, 28, 32); c.lineTo(28, 58); c.closePath(); c.fillStyle = '#5468d0'; c.fill(); };
I.bread = c => { ell(c, 32, 40, 26, 15, '#a8721e'); ell(c, 32, 36, 25, 15, '#d49b4a'); ell(c, 26, 31, 14, 7, '#e8bc6c'); [[-12, 0], [0, -2], [12, 0]].forEach(([dx, dy]) => line(c, 28 + dx, 42 + dy, 36 + dx, 30 + dy, '#a8721e', 2.6)); };
I.tools = c => { c.save(); c.translate(32, 32); c.rotate(0.78); line(c, 0, 26, 0, -14, '#9b6a43', 5); c.beginPath(); c.moveTo(-18, -12); c.quadraticCurveTo(0, -26, 18, -12); c.lineTo(14, -10); c.quadraticCurveTo(0, -20, -14, -10); c.closePath(); c.fillStyle = '#b4b0c8'; c.fill(); c.restore(); c.save(); c.translate(32, 32); c.rotate(-0.78); line(c, 0, 26, 0, -10, '#86593a', 5); poly(c, [-10, -20, 10, -20, 10, -9, -10, -9], '#8c88a0'); poly(c, [-10, -20, 10, -20, 10, -16, -10, -16], '#c4c0d6'); c.restore(); };
I.tp = c => { poly(c, [6, 16, 32, 22, 32, 56, 6, 50], '#f6f1e6'); poly(c, [32, 22, 58, 16, 58, 50, 32, 56], '#e6dcc8'); line(c, 32, 22, 32, 56, '#a8a296', 2); for (let k = 0; k < 4; k++) { line(c, 11, 26 + k * 6, 27, 29 + k * 6, '#a09a8e', 1.6); line(c, 37, 29 + k * 6, 53, 26 + k * 6, '#a09a8e', 1.6); } poly(c, [4, 50, 32, 56, 60, 50, 60, 54, 32, 60, 4, 54], '#c94b3b'); };
I.crown = c => { poly(c, [8, 48, 8, 20, 20, 32, 32, 14, 44, 32, 56, 20, 56, 48], '#f2c33e'); poly(c, [8, 48, 8, 20, 20, 32, 32, 14, 32, 48], '#f5d55a'); poly(c, [8, 44, 56, 44, 56, 52, 8, 52], '#d49b2b'); [[8, 18], [32, 12], [56, 18]].forEach(([x, y]) => circ(c, x, y, 4, '#fff2a8')); circ(c, 20, 40, 3.4, '#e8363a'); circ(c, 32, 40, 3.4, '#5468d0'); circ(c, 44, 40, 3.4, '#e8363a'); };
const face = (c, col, happy) => { circ(c, 32, 32, 26, S(col, -0.15)); circ(c, 32, 31, 25, col); ell(c, 24, 22, 8, 5, 'rgba(255,255,255,0.35)'); ell(c, 23, 28, 3, 4, '#2b2335'); ell(c, 41, 28, 3, 4, '#2b2335'); c.beginPath(); if (happy) { c.arc(32, 36, 12, 0.2, Math.PI - 0.2); } else { c.arc(32, 50, 11, Math.PI + 0.35, -0.35); } c.strokeStyle = '#2b2335'; c.lineWidth = 3.4; c.lineCap = 'round'; c.stroke(); if (happy) { ell(c, 16, 38, 4, 2.4, 'rgba(242,154,184,0.8)'); ell(c, 48, 38, 4, 2.4, 'rgba(242,154,184,0.8)'); } };
I.mood = c => face(c, '#f5d55a', true);
I.moodbad = c => face(c, '#f08a5a', false);
I.book = c => { poly(c, [12, 6, 50, 6, 50, 58, 12, 58], '#a63a33'); poly(c, [12, 6, 20, 6, 20, 58, 12, 58], '#7e2a2a'); poly(c, [50, 10, 54, 12, 54, 60, 50, 58], '#f6f1e6'); poly(c, [26, 16, 44, 16, 44, 26, 26, 26], '#f2c33e'); line(c, 29, 21, 41, 21, '#a8721e', 1.6); poly(c, [38, 48, 44, 48, 44, 62, 41, 58, 38, 62], '#3c4cb0'); };
I.sword = c => { c.save(); c.translate(32, 32); c.rotate(0.78); poly(c, [-3.4, -26, 3.4, -26, 3.4, 10, -3.4, 10], '#d8dce6'); poly(c, [0, -32, 3.4, -26, -3.4, -26], '#d8dce6'); poly(c, [-3.4, -26, 0, -26, 0, 10, -3.4, 10], '#ffffff'); poly(c, [-12, 10, 12, 10, 12, 15, -12, 15], '#d49b2b'); poly(c, [-2.6, 15, 2.6, 15, 2.6, 26, -2.6, 26], '#6e4a2e'); circ(c, 0, 28, 4, '#d49b2b'); c.restore(); };
I.clear = c => { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; poly(c, [32 + Math.cos(a - 0.18) * 20, 32 + Math.sin(a - 0.18) * 20, 32 + Math.cos(a) * 30, 32 + Math.sin(a) * 30, 32 + Math.cos(a + 0.18) * 20, 32 + Math.sin(a + 0.18) * 20], '#f2b544'); } circ(c, 32, 32, 16, '#f2c33e'); circ(c, 30, 30, 13, '#ffd84a'); ell(c, 26, 25, 5, 3, 'rgba(255,255,255,0.5)'); };
const cloudI = (c, dark, y = 0) => { const a = dark ? '#7c86a4' : '#ffffff', b = dark ? '#5f6886' : '#d8deea'; circ(c, 22, 30 + y, 11, b); circ(c, 36, 26 + y, 14, b); ell(c, 32, 38 + y, 22, 9, b); circ(c, 22, 28 + y, 10, a); circ(c, 36, 24 + y, 13, a); ell(c, 32, 35 + y, 21, 8, a); };
I.rain = c => { cloudI(c, false, -4); [[20, 46], [32, 50], [44, 46]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 4, y + 8, x, y + 9); c.quadraticCurveTo(x - 4, y + 8, x, y); c.fillStyle = '#3a96cc'; c.fill(); }); };
I.drought = c => { c.save(); c.translate(0, -6); I.clear(c); c.restore(); poly(c, [4, 50, 60, 50, 60, 62, 4, 62], '#c9955f'); poly(c, [4, 50, 60, 50, 60, 53, 4, 53], '#e0b47a'); line(c, 14, 53, 20, 60, '#86593a', 1.6); line(c, 20, 60, 26, 56, '#86593a', 1.6); line(c, 40, 53, 44, 58, '#86593a', 1.6); line(c, 44, 58, 52, 57, '#86593a', 1.6); };
I.snow = c => { c.strokeStyle = '#7d92ea'; c.lineWidth = 4; c.lineCap = 'round'; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; c.beginPath(); c.moveTo(32, 32); c.lineTo(32 + Math.cos(a) * 24, 32 + Math.sin(a) * 24); c.moveTo(32 + Math.cos(a) * 14, 32 + Math.sin(a) * 14); c.lineTo(32 + Math.cos(a + 0.5) * 20, 32 + Math.sin(a + 0.5) * 20); c.moveTo(32 + Math.cos(a) * 14, 32 + Math.sin(a) * 14); c.lineTo(32 + Math.cos(a - 0.5) * 20, 32 + Math.sin(a - 0.5) * 20); c.stroke(); } circ(c, 32, 32, 4, '#a9b8f6'); };
I.storm = c => { cloudI(c, true, -6); poly(c, [34, 36, 24, 50, 31, 50, 26, 62, 40, 46, 33, 46, 38, 36], '#f5d55a'); };
I.explore = c => { circ(c, 32, 32, 26, '#86593a'); circ(c, 32, 32, 22, '#f6f1e6'); ring(c, 32, 32, 18, '#e6dcc8', 1.5); poly(c, [32, 10, 37, 32, 32, 30, 27, 32], '#e8363a'); poly(c, [32, 54, 37, 32, 32, 34, 27, 32], '#7c86a4'); circ(c, 32, 32, 3, '#2b2335'); };
I.day = I.clear;
I.shield = c => { c.beginPath(); c.moveTo(32, 6); c.lineTo(54, 14); c.quadraticCurveTo(54, 44, 32, 58); c.quadraticCurveTo(10, 44, 10, 14); c.closePath(); c.fillStyle = '#3c4cb0'; c.fill(); c.beginPath(); c.moveTo(32, 6); c.lineTo(32, 58); c.quadraticCurveTo(10, 44, 10, 14); c.closePath(); c.fillStyle = '#5468d0'; c.fill(); poly(c, [28, 18, 36, 18, 36, 26, 44, 26, 44, 34, 36, 34, 36, 46, 28, 46, 28, 34, 20, 34, 20, 26, 28, 26], '#f5d55a'); };
I.up = c => poly(c, [32, 6, 56, 32, 42, 32, 42, 58, 22, 58, 22, 32, 8, 32], '#5aab4a');
I.heart = c => { c.beginPath(); c.moveTo(32, 56); c.bezierCurveTo(4, 36, 6, 10, 22, 10); c.bezierCurveTo(28, 10, 32, 16, 32, 20); c.bezierCurveTo(32, 16, 36, 10, 42, 10); c.bezierCurveTo(58, 10, 60, 36, 32, 56); c.fillStyle = '#e8363a'; c.fill(); ell(c, 20, 20, 5, 3, 'rgba(255,255,255,0.5)'); };
I.skull = c => { circ(c, 32, 28, 20, '#f6f1e6'); poly(c, [20, 40, 44, 40, 42, 54, 22, 54], '#f6f1e6'); ell(c, 24, 28, 5, 6, '#2b2335'); ell(c, 40, 28, 5, 6, '#2b2335'); poly(c, [32, 34, 35, 40, 29, 40], '#2b2335'); [26, 32, 38].forEach(x => line(c, x, 46, x, 54, '#c8c0b0', 2)); };
const iconCache = new Map();
CM.icon = function (k, scale = 1) {
  const px = Math.max(16, Math.round(16 * scale * 2));
  const key = k + ':' + px;
  if (iconCache.has(key)) return iconCache.get(key);
  const cv = document.createElement('canvas'); cv.width = cv.height = px;
  const c = cv.getContext('2d'); c.scale(px / 64, px / 64); (I[k] || I.clear)(c);
  iconCache.set(key, cv); return cv;
};
CM.iconURL = (k, scale = 2) => { const key = 'url:' + k; if (!iconCache.has(key)) iconCache.set(key, CM.icon(k, 2).toDataURL()); return iconCache.get(key); };
})();

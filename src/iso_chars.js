/* COMARCA — personajes vectoriales: héroes, enemigos, milicianos y retratos de consejeros */
'use strict';
(function () {
const CM = window.CM, A = CM.Art, S = A.shade;
const { poly, circ, ell, line, shadow } = A.prim;
const SKIN = '#e8b088';
/* figura base mirando a la derecha. (x,y) = pies. Altura ≈ 30 */
function body(ctx, x, y, t, o) {
  const bob = Math.sin(t / 380 + (o.ph || 0)) * 0.6;
  shadow(ctx, x, y + 0.5, 9, 2.6);
  // piernas
  line(ctx, x - 2.2, y, x - 2, y - 8, o.legs || '#4a3a3a', 3, 'butt'); line(ctx, x + 2.2, y, x + 2.4, y - 8, S(o.legs || '#4a3a3a', -0.2), 3, 'butt');
  ell(ctx, x - 2.4, y, 2.4, 1, '#2b2335'); ell(ctx, x + 2.6, y, 2.4, 1, '#2b2335');
  if (o.cape) poly(ctx, [x - 5, y - 20 + bob, x - 1, y - 20 + bob, x - 3, y - 4, x - 9, y - 5], o.cape);
  // torso
  const c = o.body;
  poly(ctx, [x - 5.4, y - 8, x + 5.4, y - 8, x + 4.6, y - 20 + bob, x - 4.6, y - 20 + bob], c);
  poly(ctx, [x - 5.4, y - 8, x - 1, y - 8, x - 1, y - 20 + bob, x - 4.6, y - 20 + bob], S(c, 0.18));
  if (o.belt) line(ctx, x - 5.2, y - 10, x + 5.2, y - 10, o.belt, 1.6, 'butt');
  if (o.robe) poly(ctx, [x - 6.4, y - 1, x + 6.4, y - 1, x + 5.4, y - 10, x - 5.4, y - 10], o.robe);
  // brazos
  line(ctx, x + 4.4, y - 18 + bob, x + 7.6, y - 12 + bob, S(c, -0.15), 2.6); circ(ctx, x + 7.8, y - 11.6 + bob, 1.4, o.skin || SKIN);
  // cabeza
  circ(ctx, x, y - 24.6 + bob, 4.6, o.skin || SKIN);
  circ(ctx, x + 2, y - 25 + bob, 0.7, '#2b2335');
  ell(ctx, x - 1.6, y - 26.4 + bob, 1.6, 1, 'rgba(255,255,255,0.25)');
  if (o.head) o.head(ctx, x, y - 24.6 + bob);
  if (o.weapon) o.weapon(ctx, x + 7.8, y - 11.6 + bob);
  if (o.off) o.off(ctx, x - 5, y - 15 + bob);
  return bob;
}
const HERO = {
  knight: (ctx, x, y, t) => body(ctx, x, y, t, { body: '#9aa0b8', legs: '#5f6886', belt: '#d49b2b', cape: '#3c4cb0',
    head: (c, hx, hy) => { c.beginPath(); c.arc(hx, hy - 0.6, 5.2, Math.PI, 0); c.lineTo(hx + 5.2, hy + 2); c.lineTo(hx - 5.2, hy + 2); c.closePath(); c.fillStyle = '#c4c8d8'; c.fill(); line(c, hx + 1, hy + 0.2, hx + 5.2, hy + 0.2, '#2b2335', 1.2); poly(c, [hx - 1, hy - 5.6, hx + 1, hy - 9, hx + 2, hy - 5.4], '#d9553f'); },
    weapon: (c, hx, hy) => { line(c, hx, hy, hx + 1, hy - 17, '#e6eaf4', 2.2); line(c, hx - 3, hy - 1, hx + 3, hy - 1, '#d49b2b', 1.8); },
    off: (c, sx, sy) => { c.beginPath(); c.moveTo(sx - 4, sy - 6); c.lineTo(sx + 3, sy - 6); c.quadraticCurveTo(sx + 3, sy + 4, sx - 0.5, sy + 7); c.quadraticCurveTo(sx - 4, sy + 4, sx - 4, sy - 6); c.fillStyle = '#3c4cb0'; c.fill(); circ(c, sx - 0.5, sy, 1.6, '#f5d55a'); } }),
  archer: (ctx, x, y, t) => body(ctx, x, y, t, { body: '#3f8a3a', legs: '#6e4a2e', belt: '#9b6a43',
    head: (c, hx, hy) => { c.beginPath(); c.arc(hx - 0.4, hy - 0.4, 5.4, Math.PI * 0.9, Math.PI * 0.1); c.lineTo(hx - 5, hy + 4); c.closePath(); c.fillStyle = '#2d6a35'; c.fill(); },
    weapon: (c, hx, hy) => { c.beginPath(); c.arc(hx - 2, hy - 4, 10, -1.25, 1.25); c.strokeStyle = '#8a5d3d'; c.lineWidth = 1.6; c.stroke(); line(c, hx + 1.2, hy - 13.4, hx + 1.2, hy + 5.4, 'rgba(255,255,255,0.8)', 0.6); },
    off: (c, sx, sy) => { poly(c, [sx - 3, sy - 6, sx, sy - 6, sx, sy + 4, sx - 3, sy + 4], '#8a5d3d'); [[-2.4, -9], [-1, -10]].forEach(([dx, dy]) => { line(c, sx + dx, sy - 6, sx + dx, sy + dy, '#c9955f', 0.8); poly(c, [sx + dx - 1, sy + dy, sx + dx + 1, sy + dy, sx + dx, sy + dy - 2], '#fff'); }); } }),
  cleric: (ctx, x, y, t) => body(ctx, x, y, t, { body: '#f6f1e6', legs: '#c9bfa8', robe: '#ece4d2', belt: '#d49b2b',
    head: (c, hx, hy) => { c.beginPath(); c.arc(hx, hy - 1.4, 4.8, Math.PI, 0); c.fillStyle = '#d49b2b'; c.fill(); },
    weapon: (c, hx, hy) => { line(c, hx, hy + 10, hx, hy - 16, '#8a5d3d', 1.8); circ(c, hx, hy - 17, 2.6, '#f5d55a'); circ(c, hx, hy - 17, 1.2, '#fff2a8'); },
    off: (c, sx, sy) => { line(c, sx + 1, sy - 3, sx + 1, sy + 4, '#d49b2b', 1.4); line(c, sx - 1.5, sy - 0.5, sx + 3.5, sy - 0.5, '#d49b2b', 1.4); } }),
  rogue: (ctx, x, y, t) => body(ctx, x, y, t, { body: '#5e3a96', legs: '#2b2335', cape: '#3d2366',
    head: (c, hx, hy) => { c.beginPath(); c.arc(hx - 0.5, hy - 0.4, 5.4, Math.PI * 0.85, Math.PI * 0.05); c.lineTo(hx - 5.4, hy + 4.4); c.closePath(); c.fillStyle = '#46287a'; c.fill(); poly(c, [hx - 1, hy + 1.4, hx + 4.8, hy + 1, hx + 4, hy + 3.6, hx - 1, hy + 3.6], '#3d2366'); },
    weapon: (c, hx, hy) => { poly(c, [hx, hy - 1, hx + 8, hy - 3, hx + 1, hy + 1], '#e6eaf4'); },
    off: (c, sx, sy) => { poly(c, [sx, sy + 2, sx - 6, sy + 1, sx, sy + 4], '#e6eaf4'); } }),
  mage: (ctx, x, y, t) => body(ctx, x, y, t, { body: '#c94b3b', legs: '#9c3430', robe: '#a63a33', belt: '#d49b2b',
    head: (c, hx, hy) => { ell(c, hx, hy - 3, 8, 2, '#7e2a2a'); poly(c, [hx - 5, hy - 3.4, hx + 5, hy - 3.4, hx + 3, hy - 14, hx - 2, hy - 16], '#a63a33'); circ(c, hx + 1, hy - 8, 1, '#f5d55a'); ell(c, hx + 0.6, hy + 3.8, 3.4, 2.4, '#e6eaf4'); },
    weapon: (c, hx, hy) => { line(c, hx, hy + 11, hx, hy - 16, '#6e4a2e', 1.8); const g = 0.7 + Math.sin(Date.now() / 200) * 0.3; circ(c, hx, hy - 18, 3.4, `rgba(160,220,255,${0.4 * g})`); circ(c, hx, hy - 18, 2, '#a9dcf6'); } }),
};
const militia = (ctx, x, y, t, ph) => body(ctx, x, y, t, { ph, body: '#b08a62', legs: '#6e4a2e', belt: '#6e4a2e',
  head: (c, hx, hy) => { c.beginPath(); c.arc(hx, hy - 1, 5, Math.PI, 0); c.fillStyle = '#9aa0b8'; c.fill(); },
  weapon: (c, hx, hy) => { line(c, hx, hy + 10, hx, hy - 20, '#8a5d3d', 1.4); poly(c, [hx - 1.6, hy - 20, hx + 1.6, hy - 20, hx, hy - 25], '#e6eaf4'); } });
/* enemigos (mirando a la izquierda) */
function beast(ctx, x, y, t, col, big, mane) {
  const s = big ? 1.3 : 1, step = Math.sin(t / 200) * 1.4;
  ctx.save(); ctx.translate(x, y); ctx.scale(-s, s);
  shadow(ctx, 0, 0.5, 12, 3);
  [[-7, step], [-3, -step], [4, step], [8, -step]].forEach(([dx, st2]) => line(ctx, dx, 0, dx + st2 * 0.5, -8, S(col, -0.25), 2.4, 'butt'));
  poly(ctx, [-11, -11, -4, -15, 7, -15, 11, -10, 8, -6, -9, -6], col); poly(ctx, [-8, -13, 6, -15, 7, -12, -7, -11], S(col, 0.2));
  if (mane) poly(ctx, [4, -16, 10, -18, 13, -10, 7, -7], '#e6eaf4');
  poly(ctx, [-11, -11, -19, -15, -18, -12, -10, -8], S(col, -0.1));
  poly(ctx, [8, -13, 14, -18, 20, -15, 19, -12, 11, -9], col); poly(ctx, [12, -16, 13, -22, 15.5, -17], S(col, -0.2)); poly(ctx, [15, -16.5, 17, -21.5, 17.6, -16], S(col, -0.3));
  circ(ctx, 15.4, -14.6, 1, '#ff4a3a'); circ(ctx, 19.6, -13.4, 0.9, '#2b2335');
  poly(ctx, [16, -12, 20, -12.4, 18, -10.6], '#fff');
  ctx.restore();
}
function humanoid(ctx, x, y, t, o) { ctx.save(); ctx.translate(x, y); ctx.scale(-(o.s || 1), o.s || 1); body(ctx, 0, 0, t, o); ctx.restore(); }
const ENEMY = {
  wolf: (ctx, x, y, t) => beast(ctx, x, y, t, '#9894ae'),
  alpha: (ctx, x, y, t) => beast(ctx, x, y, t, '#5c5872', true, true),
  bandit: (ctx, x, y, t) => humanoid(ctx, x, y, t, { body: '#8a5d3d', legs: '#4a3022', belt: '#2b2335', head: (c, hx, hy) => { c.beginPath(); c.arc(hx, hy - 0.6, 5.2, Math.PI * 0.9, 0.1); c.fillStyle = '#4a3022'; c.fill(); poly(c, [hx - 2, hy + 1, hx + 5, hy + 1, hx + 4.4, hy + 4, hx - 2, hy + 4], '#c94b3b'); }, weapon: (c, hx, hy) => { line(c, hx, hy, hx + 2, hy - 14, '#d8dce6', 2); line(c, hx - 2.4, hy - 1, hx + 2.4, hy - 1, '#6e4a2e', 1.6); } }),
  archerB: (ctx, x, y, t) => humanoid(ctx, x, y, t, { body: '#6b5a3a', legs: '#3f2a20', head: (c, hx, hy) => { c.beginPath(); c.arc(hx - 0.4, hy - 0.4, 5.4, Math.PI * 0.9, 0.1); c.lineTo(hx - 5, hy + 4); c.closePath(); c.fillStyle = '#3f2a20'; c.fill(); poly(c, [hx - 1, hy + 1.4, hx + 5, hy + 1, hx + 4.4, hy + 4, hx - 1, hy + 4], '#454b64'); }, weapon: (c, hx, hy) => { c.beginPath(); c.arc(hx - 2, hy - 4, 10, -1.25, 1.25); c.strokeStyle = '#6e4a2e'; c.lineWidth = 1.6; c.stroke(); } }),
  chief: (ctx, x, y, t) => humanoid(ctx, x, y, t, { s: 1.18, body: '#2b2335', legs: '#1b1424', belt: '#d49b2b', cape: '#9c3430', head: (c, hx, hy) => { ell(c, hx, hy - 3.4, 7.4, 1.8, '#1b1424'); poly(c, [hx - 4.4, hy - 3.4, hx + 4.4, hy - 3.4, hx + 3.4, hy - 8.4, hx - 3.4, hy - 8.4], '#2b2335'); ell(c, hx + 1, hy + 3.6, 3.6, 2.4, '#4a3022'); }, weapon: (c, hx, hy) => { line(c, hx, hy + 6, hx, hy - 18, '#6e4a2e', 2); poly(c, [hx, hy - 18, hx + 8, hy - 20, hx + 9, hy - 12, hx, hy - 12], '#c4c8d8'); } }),
  raider: (ctx, x, y, t) => humanoid(ctx, x, y, t, { body: '#8a5d3d', legs: '#5e3b28', belt: '#c4c8d8', cape: '#7a5a46', head: (c, hx, hy) => { c.beginPath(); c.arc(hx, hy - 0.8, 5.2, Math.PI, 0); c.fillStyle = '#9aa0b8'; c.fill(); poly(c, [hx - 5, hy - 2, hx - 9, hy - 8, hx - 4, hy - 4], '#f6f1e6'); poly(c, [hx + 5, hy - 2, hx + 9, hy - 8, hx + 4, hy - 4], '#f6f1e6'); ell(c, hx + 0.8, hy + 3.4, 3.6, 2.6, '#d49b2b'); }, weapon: (c, hx, hy) => { line(c, hx, hy + 4, hx, hy - 15, '#6e4a2e', 2); poly(c, [hx, hy - 15, hx + 7, hy - 17, hx + 7, hy - 10, hx, hy - 11], '#c4c8d8'); } }),
  berserk: (ctx, x, y, t) => humanoid(ctx, x, y, t, { s: 1.15, body: '#e8b088', legs: '#6e4a2e', belt: '#4a3022', head: (c, hx, hy) => { c.beginPath(); c.arc(hx, hy - 1, 5, Math.PI, 0); c.fillStyle = '#a63a33'; c.fill(); ell(c, hx + 1, hy + 3.6, 3.8, 3, '#a63a33'); }, weapon: (c, hx, hy) => { line(c, hx, hy + 4, hx, hy - 15, '#6e4a2e', 2); poly(c, [hx, hy - 15, hx + 8, hy - 18, hx + 8, hy - 9, hx, hy - 11], '#c4c8d8'); }, off: (c, sx, sy) => { line(c, sx, sy + 6, sx - 2, sy - 12, '#6e4a2e', 2); poly(c, [sx - 2, sy - 12, sx - 9, sy - 14, sx - 9, sy - 6, sx - 2, sy - 8], '#c4c8d8'); } }),
  shaman: (ctx, x, y, t) => humanoid(ctx, x, y, t, { body: '#2f7354', legs: '#225545', robe: '#245a46', belt: '#d49b2b', head: (c, hx, hy) => { ell(c, hx + 0.4, hy, 5, 5.6, '#e6dcc0'); circ(c, hx + 2, hy - 1, 1, '#2b2335'); circ(c, hx - 1.4, hy - 1, 1, '#2b2335'); line(c, hx - 1, hy + 3, hx + 3, hy + 3, '#a63a33', 1.2); [[-3, -8, '#d9553f'], [0, -10, '#f5d55a'], [3, -8.4, '#5468d0']].forEach(([dx, dy, col]) => poly(c, [hx + dx - 1, hy - 4, hx + dx + 1, hy - 4, hx + dx, hy + dy], col)); }, weapon: (c, hx, hy) => { line(c, hx, hy + 10, hx, hy - 17, '#9b6a43', 1.8); circ(c, hx, hy - 19, 3, '#f6f1e6'); const g = 0.5 + Math.sin(Date.now() / 250) * 0.5; circ(c, hx, hy - 19, 1.6, `rgba(196,160,255,${0.5 + g * 0.5})`); } }),
  warlord: (ctx, x, y, t) => humanoid(ctx, x, y, t, { s: 1.3, body: '#454b64', legs: '#2f3346', belt: '#d49b2b', cape: '#7e2a2a', head: (c, hx, hy) => { c.beginPath(); c.arc(hx, hy - 0.8, 5.6, Math.PI, 0); c.fillStyle = '#6d6a86'; c.fill(); poly(c, [hx - 5, hy - 2, hx - 11, hy - 10, hx - 4, hy - 4.6], '#f6f1e6'); poly(c, [hx + 5, hy - 2, hx + 11, hy - 10, hx + 4, hy - 4.6], '#f6f1e6'); ell(c, hx + 1, hy + 3.4, 4, 2.6, '#4a3022'); }, weapon: (c, hx, hy) => { line(c, hx, hy + 8, hx, hy - 20, '#4a3022', 2.4); poly(c, [hx, hy - 20, hx + 11, hy - 24, hx + 11, hy - 10, hx, hy - 13], '#c4c8d8'); poly(c, [hx, hy - 20, hx - 7, hy - 22, hx - 7, hy - 12, hx, hy - 13], '#9aa0b8'); } }),
};
A.hero = (ctx, x, y, cls, t) => (HERO[cls] || HERO.knight)(ctx, x, y, t);
A.enemy = (ctx, x, y, k, t) => (ENEMY[k] || ENEMY.bandit)(ctx, x, y, t);
A.militia = (ctx, x, y, t, ph) => militia(ctx, x, y, t, ph);
const heroCache = new Map();
CM.heroURL = function (cls, s = 3) {
  const k = cls + s; if (heroCache.has(k)) return heroCache.get(k);
  const c = document.createElement('canvas'); c.width = 40 * s; c.height = 48 * s; const x = c.getContext('2d'); x.scale(s, s);
  const g = x.createLinearGradient(0, 0, 0, 48); g.addColorStop(0, '#d6efff'); g.addColorStop(1, '#b8dcf2'); x.fillStyle = g; x.fillRect(0, 0, 40, 48);
  x.fillStyle = '#86c95a'; x.beginPath(); x.ellipse(20, 46, 22, 7, 0, 0, Math.PI * 2); x.fill();
  A.hero(x, 19, 44, cls, 0);
  const u = c.toDataURL(); heroCache.set(k, u); return u;
};
/* retratos de consejeros */
CM.portrait = function (w, scale = 4) {
  const k = 'p' + w + scale; if (heroCache.has(k)) return heroCache.get(k);
  const Ad = CM.ADVISORS[w], s = scale * 0.75;
  const c = document.createElement('canvas'); c.width = c.height = Math.round(32 * s); const x = c.getContext('2d'); x.scale(s, s);
  const g = x.createRadialGradient(16, 12, 2, 16, 16, 22); g.addColorStop(0, '#5a4d78'); g.addColorStop(1, '#2b2335'); x.fillStyle = g; x.fillRect(0, 0, 32, 32);
  // hombros
  x.beginPath(); x.moveTo(3, 33); x.quadraticCurveTo(4, 21, 16, 21); x.quadraticCurveTo(28, 21, 29, 33); x.closePath(); x.fillStyle = Ad.robe; x.fill();
  x.beginPath(); x.moveTo(3, 33); x.quadraticCurveTo(4, 21, 14, 21); x.lineTo(12, 33); x.closePath(); x.fillStyle = S(Ad.robe, 0.15); x.fill();
  // cabeza
  ell(x, 16, 13.5, 6.4, 7.4, Ad.skin); ell(x, 13.6, 10.6, 2.4, 1.6, 'rgba(255,255,255,0.25)');
  ell(x, 13.4, 13.4, 0.9, 1.1, '#2b2335'); ell(x, 18.6, 13.4, 0.9, 1.1, '#2b2335');
  line(x, 14.4, 17.6, 17.6, 17.6, '#9c3430', 1);
  if (Ad.beard) { x.beginPath(); x.moveTo(10, 15); x.quadraticCurveTo(16, 27, 22, 15); x.quadraticCurveTo(16, 20, 10, 15); x.fillStyle = Ad.beard; x.fill(); line(x, 14.4, 17.4, 17.6, 17.4, '#9c3430', 1); }
  if (w === 'bishop') { poly(x, [11, 8, 21, 8, 19, -1, 16, -3, 13, -1], Ad.hat); line(x, 16, 0, 16, 6, '#d49b2b', 1.4); line(x, 14, 3, 18, 3, '#d49b2b', 1.4); }
  else if (w === 'taxman') { ell(x, 16, 7.6, 10, 2, '#2b2335'); poly(x, [11, 7.6, 21, 7.6, 20, 1, 12, 1], '#2b2335'); line(x, 11.4, 6, 20.6, 6, '#d49b2b', 1.2); }
  else if (w === 'farmer') { x.beginPath(); x.arc(16, 8.6, 7.4, Math.PI, 0); x.fillStyle = Ad.hat; x.fill(); ell(x, 16, 8.6, 9.6, 1.6, Ad.hat); poly(x, [8.4, 10, 8.8, 22, 10.6, 21.4, 10.4, 10], '#6b4630'); poly(x, [23.6, 10, 23.2, 22, 21.4, 21.4, 21.6, 10], '#6b4630'); }
  else if (w === 'trader') { ell(x, 16, 7, 8.4, 3.8, Ad.hat); circ(x, 16, 4.2, 1.6, '#e9775a'); }
  else if (w === 'captain') { x.beginPath(); x.arc(16, 9.6, 7.2, Math.PI, 0); x.fillStyle = Ad.hat; x.fill(); line(x, 8.8, 9.6, 23.2, 9.6, '#c8c4d9', 1.4); poly(x, [15, 9.6, 17, 9.6, 17, 15, 15, 15], Ad.hat); }
  else if (w === 'sage') { x.beginPath(); x.moveTo(8, 24); x.quadraticCurveTo(6, 4, 16, 4); x.quadraticCurveTo(26, 4, 24, 24); x.lineTo(21.6, 22); x.quadraticCurveTo(22, 8, 16, 8); x.quadraticCurveTo(10, 8, 10.4, 22); x.closePath(); x.fillStyle = Ad.hat; x.fill(); }
  const u = c.toDataURL(); heroCache.set(k, u); return u;
};
})();

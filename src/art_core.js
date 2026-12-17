/* COMARCA — arte v3: casillas de 32 px (se dibujan a media escala: 16 unidades de mundo) */
'use strict';
(function () {
const CM = window.CM;
const P = CM.PAL = {
  k: '#2b2335', K: '#1b1424', c: '#f3e3c3', C: '#d2b48e', r: '#d9553f', R: '#a8392c', b: '#8a5a3c', B: '#5e3b28',
  y: '#f5d55a', Y: '#c9a43a', g: '#8fd16a', G: '#5aa53a', h: '#3f7d34', l: '#4fa043', L: '#2f7a3a', e: '#a6e07a',
  s: '#a7a3b8', S: '#77738c', x: '#d7d3e0', w: '#5fb2e6', W: '#3c86c7', f: '#bfe6fb', n: '#f2f4ff', N: '#c9d3ec',
  o: '#f0a43a', O: '#c97a22', u: '#4a5bd8', U: '#33409e', p: '#e88fb0', m: '#fffbe8', M: '#b9b0a0', v: '#b47ef0', V: '#6a3ea0',
  a: '#f2cf7e', A: '#d9a95a', d: '#c8935b', D: '#9a6a3e', t: '#e04a3a', q: '#ffe98a', i: '#5c6470', I: '#8a93a0', z: 'rgba(30,18,40,0.28)',
};
const C = CM.C = {
  k: '#2b2335', K: '#1b1424', z: 'rgba(27,20,36,0.30)', Z: 'rgba(27,20,36,0.16)', ao: 'rgba(27,20,36,0.22)',
  grass: [['#3d7a36', '#4f9a3c', '#62b247', '#86cc5c', '#a9df72'], ['#467a2e', '#5d9a37', '#79b444', '#a0c95a', '#c4dc78'], ['#7a6a2c', '#98863a', '#b5a04a', '#cdb862', '#e3cf80'], ['#9aa7c8', '#c3cde6', '#dfe6f4', '#f3f6fc', '#ffffff']],
  water: ['#1f4f8c', '#2a64a8', '#3a7fc4', '#5aa3df', '#8cc8ef', '#d6f1ff'],
  shallow: ['#3f9ad0', '#5cb8de', '#8ad6ea'],
  sand: ['#b88c4e', '#cfa465', '#e3c07f', '#efd59c', '#f8ebc6'],
  snow: ['#8794b8', '#a9b5d4', '#cbd4ea', '#e6ebf6', '#ffffff'],
  dirt: ['#3f281e', '#573826', '#714a31', '#8e6140', '#ad7d53'],
  stone: ['#3d3a52', '#57536f', '#77738f', '#9a96b0', '#c4c0d6', '#e2dfec'],
  wood: ['#33221a', '#4a3022', '#66432d', '#86593a', '#a8774c', '#c99a68'],
  log: ['#3e2a1f', '#5a3c2a', '#7a5436', '#9b6f48', '#c49a6c'],
  red: ['#5a1c1f', '#7e2a2a', '#a63a33', '#c94b3b', '#e46a4c', '#f49270'],
  blue: ['#1e2457', '#2c3784', '#3c4cb0', '#5468d0', '#7d92ea', '#a9b8f6'],
  thatch: ['#5c4219', '#7a5a22', '#9c7a30', '#bf9b42', '#dcbc5e', '#efd88a'],
  slate: ['#262a3b', '#353b52', '#474f6b', '#5f6886', '#7c86a4', '#9aa4c0'],
  green: ['#1e4a2c', '#2a6436', '#3a8243', '#55a352', '#7cc363'],
  plaster: ['#8c7f74', '#b2a596', '#d4c8b4', '#ebe1cd', '#f8f2e4'],
  wall: ['#8a6a4c', '#b08a62', '#d0ad7e', '#e8cc9c', '#f8e6bd'],
  leaf: [['#1d4a2a', '#2a6a35', '#3c8a3f', '#5aab4a', '#86c95f', '#b6e07c'], ['#1f4a26', '#2d6a2f', '#408c38', '#62ad44', '#8cc955', '#b5de72'], ['#5a2414', '#8a3a1a', '#bf5a22', '#e08a2c', '#f2b440', '#fadc72'], ['#3a2a28', '#5a4038', '#7a5a4a', '#9b7a62', '#c8b8b0', '#ffffff']],
  blossom: ['#d46a9a', '#f29ab8', '#ffd0e0'],
  pine: ['#10302a', '#1a4438', '#245a46', '#2f7354', '#428d64', '#64ab7a'],
  glow: ['#b86a1c', '#e0962c', '#f6c24a', '#ffe08a', '#fff6cc'],
  gold: ['#7a4e16', '#a8721e', '#d49b2b', '#f5d55a', '#fff2a8'],
  purple: ['#2e1a52', '#46287a', '#6a3ea8', '#9466d8', '#c4a0ff'],
  skin: ['#8a5a3e', '#b8775a', '#e0a07a', '#f4c49c'],
  cloth: ['#3c4cb0', '#a63a33', '#3a8243', '#c9a43a', '#6a3ea8', '#b08a62', '#2f7a8a', '#d46a9a'],
  white: '#fff8ea', black: '#2b2335', glass: ['#2a3a6a', '#3e5a92', '#7aa6d6', '#cfe6ff'],
};
CM.hash = (v, k) => { let x = (v * 374761393 + k * 668265263) | 0; x = (x ^ (x >>> 13)) * 1274126177 | 0; return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
const H = CM.hash;
CM.ART = 2; // píxeles de arte por unidad de mundo

function mk(w, h, fn) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  const D = {
    ctx: x, W: w, H: h,
    px(X, Y, col) { if (!col) return; x.fillStyle = col.length === 1 && P[col] ? P[col] : col; x.fillRect(X, Y, 1, 1); },
    rect(X, Y, W, Hh, col) { if (!col || W <= 0 || Hh <= 0) return; x.fillStyle = col.length === 1 && P[col] ? P[col] : col; x.fillRect(X, Y, W, Hh); },
    map(X, Y, rows, pal) { rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const ch = row[i]; if (ch === '.' || ch === ' ') continue; const col = pal && pal[ch] !== undefined ? pal[ch] : P[ch]; if (col) { x.fillStyle = col; x.fillRect(X + i, Y + j, 1, 1); } } }); },
    hline(X1, X2, Y, col) { D.rect(Math.min(X1, X2), Y, Math.abs(X2 - X1) + 1, 1, col); },
    vline(X, Y1, Y2, col) { D.rect(X, Math.min(Y1, Y2), 1, Math.abs(Y2 - Y1) + 1, col); },
    line(x0, y0, x1, y1, col) { const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx - dy; for (; ;) { D.px(x0, y0, col); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 > -dy) { e -= dy; x0 += sx; } if (e2 < dx) { e += dx; y0 += sy; } } },
    ell(cx, cy, rx, ry, col) { x.fillStyle = col; for (let yy = -ry; yy <= ry; yy++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (yy * yy) / (ry * ry + 0.25)))); if (w > 0) x.fillRect(cx - w, cy + yy, w * 2, 1); } },
    disc(cx, cy, r, col) { x.fillStyle = col; for (let yy = -r; yy <= r; yy++) { const w = Math.floor(Math.sqrt(r * r - yy * yy + r * 0.6)); x.fillRect(cx - w, cy + yy, w * 2 + 1, 1); } },
    shadow(cx, cy, rx, ry) { D.ell(cx, cy, rx, ry, 'rgba(27,20,36,0.16)'); D.ell(cx, cy, Math.max(1, rx - 2), Math.max(1, ry - 1), 'rgba(27,20,36,0.14)'); },
    dither(X, Y, W, Hh, col, ph = 0) { x.fillStyle = col; for (let j = 0; j < Hh; j++) for (let i = (j + ph) % 2; i < W; i += 2) x.fillRect(X + i, Y + j, 1, 1); },
    outlineDisc(cx, cy, r, cols) { D.disc(cx, cy, r + 1, C.k); D.disc(cx, cy, r, cols[1]); D.disc(cx - Math.ceil(r * 0.25), cy - Math.ceil(r * 0.25), Math.max(1, r - 2), cols[2]); D.disc(cx - Math.ceil(r * 0.4), cy - Math.ceil(r * 0.45), Math.max(1, Math.floor(r * 0.4)), cols[3]); },
  };
  fn(D);
  return c;
}
CM.mk = mk;
const cache = new Map();
CM.sprite = function (key, fn) { let c = cache.get(key); if (!c) { c = fn(); cache.set(key, c); } return c; };
/* dibuja un sprite de arte a escala de mundo */
CM.blit = (ctx, img, X, Y) => ctx.drawImage(img, X, Y, img.width / CM.ART, img.height / CM.ART);
CM.seasonOf = st => st ? CM.season(st) : 1;

/* =================== terreno (32×32) =================== */
function grassBase(D, v, se) {
  const g = C.grass[se];
  D.rect(0, 0, 32, 32, g[1]);
  // manchas grandes y suaves, sin patrón de grilla
  for (let k = 0; k < 7; k++) { const X = Math.floor(H(v, k) * 30) - 3, Y = Math.floor(H(v, k + 20) * 30) - 3, r = 3 + Math.floor(H(v, k + 40) * 4); D.ell(X, Y, r + 2, r, H(v, k + 60) < 0.5 ? g[2] : g[0]); }
  D.dither(0, 0, 32, 32, 'rgba(0,0,0,0.035)', v % 2);
  for (let k = 0; k < 26; k++) D.px(Math.floor(H(v, k + 100) * 32), Math.floor(H(v, k + 130) * 32), k % 3 ? g[3] : g[0]);
  if (se === 3) { for (let k = 0; k < 6; k++) { const X = Math.floor(H(v, k + 300) * 28), Y = Math.floor(H(v, k + 310) * 28); D.hline(X, X + 3, Y, g[2]); } return; }
  // matas de pasto
  for (let k = 0; k < 7; k++) { const X = 2 + Math.floor(H(v, k + 160) * 27), Y = 3 + Math.floor(H(v, k + 190) * 26); D.px(X, Y, g[3]); D.px(X - 1, Y + 1, g[3]); D.px(X + 1, Y + 1, g[4]); D.px(X, Y + 1, g[2]); D.px(X, Y + 2, g[0]); D.px(X + 2, Y, g[3]); }
  // flores según estación
  if (H(v, 220) < 0.4) {
    const cols = se === 0 ? ['#fff4f8', '#f29ab8', '#f7d04e', '#b8a6ff'] : se === 1 ? ['#f7d04e', '#fff4d0', '#e46a4c'] : ['#e08a2c', '#bf5a22'];
    for (let k = 0; k < (se === 0 ? 4 : 2); k++) { const X = 3 + Math.floor(H(v, k + 230) * 25), Y = 3 + Math.floor(H(v, k + 240) * 25), col = cols[Math.floor(H(v, k + 250) * cols.length)]; D.px(X, Y - 1, col); D.px(X - 1, Y, col); D.px(X + 1, Y, col); D.px(X, Y + 1, col); D.px(X, Y, se === 0 ? '#f7d04e' : '#fff4d0'); }
  }
  if (H(v, 260) < 0.25) { const X = 4 + Math.floor(H(v, 261) * 22), Y = 4 + Math.floor(H(v, 262) * 22); D.rect(X, Y, 3, 2, C.stone[3]); D.px(X, Y, C.stone[4]); D.rect(X, Y + 2, 3, 1, 'rgba(27,20,36,0.25)'); }
}
function sandBase(D, v) {
  const s = C.sand;
  D.rect(0, 0, 32, 32, s[2]);
  for (let k = 0; k < 4; k++) { const Y = 3 + Math.floor(H(v, k) * 26), X = Math.floor(H(v, k + 10) * 18); for (let i = 0; i < 12; i++) D.px(X + i, Y + Math.round(Math.sin(i / 2) * 1), s[3]); for (let i = 0; i < 12; i++) D.px(X + i, Y + 1 + Math.round(Math.sin(i / 2) * 1), s[1]); }
  for (let k = 0; k < 30; k++) D.px(Math.floor(H(v, k + 40) * 32), Math.floor(H(v, k + 80) * 32), k % 3 ? s[3] : s[1]);
  if (H(v, 120) < 0.35) { const X = 6 + Math.floor(H(v, 121) * 18), Y = 8 + Math.floor(H(v, 122) * 16); D.vline(X, Y, Y + 5, '#4f7a2f'); D.vline(X + 1, Y + 1, Y + 5, '#6b9a3a'); D.px(X - 1, Y + 2, '#4f7a2f'); D.px(X - 2, Y + 1, '#4f7a2f'); D.px(X + 2, Y + 3, '#6b9a3a'); D.px(X + 3, Y + 2, '#6b9a3a'); D.rect(X - 1, Y + 6, 4, 1, 'rgba(27,20,36,0.2)'); }
  else if (H(v, 123) < 0.3) { const X = 5 + Math.floor(H(v, 124) * 20), Y = 5 + Math.floor(H(v, 125) * 20); D.px(X, Y, '#fff4e6'); D.px(X + 1, Y, '#f2c8b8'); }
}
function snowBase(D, v) {
  const n = C.snow;
  D.rect(0, 0, 32, 32, n[3]);
  for (let k = 0; k < 5; k++) { const X = Math.floor(H(v, k) * 28) - 2, Y = Math.floor(H(v, k + 10) * 28); D.ell(X + 4, Y, 5, 1, n[2]); D.hline(X + 1, X + 7, Y - 1, n[4]); }
  for (let k = 0; k < 10; k++) D.px(Math.floor(H(v, k + 40) * 32), Math.floor(H(v, k + 60) * 32), k % 2 ? n[4] : n[2]);
  if (H(v, 120) < 0.3) { const X = 8 + Math.floor(H(v, 121) * 14), Y = 10 + Math.floor(H(v, 122) * 12); D.rect(X, Y, 4, 3, C.stone[2]); D.rect(X, Y, 4, 1, n[4]); D.px(X + 3, Y + 2, C.stone[1]); }
}
function waterBase(D, v, frame) {
  const w = C.water;
  D.rect(0, 0, 32, 32, w[2]);
  for (let k = 0; k < 3; k++) { const X = Math.floor(H(v, k) * 28), Y = Math.floor(H(v, k + 5) * 28); D.ell(X, Y, 6, 3, w[1]); }
  D.dither(0, 0, 32, 32, 'rgba(20,40,90,0.06)', 0);
  // olas: dos cuadros desfasados
  for (let k = 0; k < 5; k++) {
    const X = Math.floor(H(v, k + 20) * 24), Y = (Math.floor(H(v, k + 30) * 30) + frame * 2) % 31, len = 3 + Math.floor(H(v, k + 40) * 4);
    D.hline(X, X + len, Y, w[3]); D.hline(X + 1, X + len - 1, Y + 1, w[1]);
  }
  if ((v + frame) % 3 === 0) { const X = Math.floor(H(v, 50 + frame) * 28) + 2, Y = Math.floor(H(v, 60 + frame) * 28) + 2; D.px(X, Y, w[5]); D.px(X + 1, Y, w[4]); }
}
const LAND = t => t !== 'water';
CM.groundTile = function (st, i, frame, winter) {
  const T = st.tiles[i], [x, y] = CM.xy(st, i), W = st.W;
  const se = winter ? 3 : CM.seasonOf(st);
  const at = (dx, dy) => { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= st.H) return 'water'; const t = st.tiles[ny * W + nx]; return t.ex ? t.t : T.t; };
  const norm = t => t === 'forest' || t === 'mountain' ? 'grass' : t;
  const base = norm(T.t);
  const n = at(0, -1), s = at(0, 1), e = at(1, 0), w = at(-1, 0), ne = at(1, -1), nw = at(-1, -1), sE = at(1, 1), sw = at(-1, 1);
  const key = base === 'water' ? `w${T.v % 7}${frame}${se === 3 ? 1 : 0}${[n, s, e, w, ne, nw, sE, sw].map(t => LAND(t) ? 1 : 0).join('')}`
    : `${base}${T.v % 8}${se}${[n, s, e, w].map(t => t === 'water' ? 'w' : norm(t)[0]).join('')}`;
  return CM.sprite('g3:' + key, () => mk(32, 32, D => {
    if (base === 'water') {
      waterBase(D, T.v % 7, frame);
      const wt = C.water, sh = C.shallow, foam = wt[5];
      const N = LAND(n), S = LAND(s), E = LAND(e), Wt = LAND(w);
      const band = (side) => { for (let k = 0; k < 32; k++) { const d = 4 + (H(T.v + k, side) < 0.5 ? 1 : 0); for (let j = 0; j < d; j++) { const col = j < 2 ? sh[2] : j < 4 ? sh[1] : sh[0]; if (side === 1) D.px(k, 31 - j, col); if (side === 2) D.px(31 - j, k, col); if (side === 3) D.px(j, k, col); if (side === 0) D.px(k, 6 + j, col); } } };
      if (S) band(1); if (E) band(2); if (Wt) band(3); if (N) band(0);
      const f = frame;
      const foamLine = (side, off) => { for (let k = 0; k < 32; k++) { if ((k + f * 2 + T.v) % 5 === 0) continue; const o = off + ((k + f) % 4 === 0 ? 1 : 0); if (side === 1) D.px(k, 31 - o, foam); if (side === 2) D.px(31 - o, k, foam); if (side === 3) D.px(o, k, foam); if (side === 0) D.px(k, 6 + o, foam); } };
      if (S) foamLine(1, 0); if (E) foamLine(2, 0); if (Wt) foamLine(3, 0);
      // barranco: la tierra del norte es más alta
      if (N) {
        const d = C.dirt, gg = C.grass[se];
        D.rect(0, 0, 32, 6, d[3]);
        for (let k = 0; k < 32; k++) { D.px(k, 2 + (H(k, 7) < 0.3 ? 1 : 0), d[2]); D.px(k, 4, d[2]); D.px(k, 5, d[1]); if (H(k + T.v, 9) < 0.2) D.px(k, 3, d[4]); }
        for (let k = 0; k < 32; k++) { D.px(k, 0, gg[2]); if (H(k + T.v, 3) < 0.5) D.px(k, 1, gg[1]); }
        foamLine(0, 0);
      }
      if (LAND(nw) && !N && !Wt) { D.rect(0, 0, 3, 5, C.dirt[3]); D.rect(0, 0, 3, 1, C.grass[se][2]); D.px(3, 4, foam); D.px(0, 5, foam); }
      if (LAND(ne) && !N && !E) { D.rect(29, 0, 3, 5, C.dirt[3]); D.rect(29, 0, 3, 1, C.grass[se][2]); D.px(28, 4, foam); D.px(31, 5, foam); }
      if (LAND(sw) && !S && !Wt) { D.rect(0, 29, 3, 3, sh[1]); D.px(0, 30, foam); D.px(1, 31, foam); }
      if (LAND(sE) && !S && !E) { D.rect(29, 29, 3, 3, sh[1]); D.px(31, 30, foam); D.px(30, 31, foam); }
      if (se === 3) { D.dither(0, 0, 32, 32, 'rgba(230,240,255,0.18)', 1); }
      return;
    }
    if (base === 'grass') grassBase(D, T.v % 8, se); else if (base === 'sand') sandBase(D, T.v % 8); else snowBase(D, T.v % 8);
    // borde ondulado: la pradera invade la arena o la nieve
    const edge = (side, t) => {
      t = norm(t); if (t === base || t === 'water' || base === 'grass') return;
      const pal = t === 'grass' ? C.grass[se] : t === 'sand' ? C.sand : C.snow;
      for (let k = 0; k < 32; k++) {
        const d = 2 + Math.round(Math.sin((k + T.v) * 0.7) * 1.2 + H(k, side + 7) * 1.5);
        for (let j = 0; j < d; j++) { const col = j === d - 1 ? pal[3] : pal[1]; if (side === 0) D.px(k, j, col); if (side === 1) D.px(k, 31 - j, col); if (side === 2) D.px(31 - j, k, col); if (side === 3) D.px(j, k, col); }
        const o = d; const sh = 'rgba(27,20,36,0.12)'; if (side === 0) D.px(k, o, sh); if (side === 1) D.px(k, 31 - o, sh); if (side === 2) D.px(31 - o, k, sh); if (side === 3) D.px(o, k, sh);
      }
    };
    edge(0, n); edge(1, s); edge(2, e); edge(3, w);
    // borde del terreno hacia el agua
    const lip = base === 'grass' ? C.grass[se][0] : base === 'sand' ? C.sand[0] : C.snow[1];
    if (s === 'water') { D.hline(0, 31, 31, lip); D.hline(0, 31, 30, 'rgba(27,20,36,0.12)'); }
    if (e === 'water') { D.vline(31, 0, 31, lip); }
    if (w === 'water') { D.vline(0, 0, 31, lip); }
  }));
};
CM.tileSprite = (t, v, winter, frame, se) => CM.sprite(`ts3:${t}:${v % 8}:${winter ? 3 : se ?? 1}:${t === 'water' ? frame : 0}`, () => mk(32, 32, D => {
  const s = winter ? 3 : se ?? 1;
  if (t === 'water') waterBase(D, v % 7, frame); else if (t === 'sand') sandBase(D, v % 8); else if (t === 'snow') snowBase(D, v % 8); else grassBase(D, v % 8, s);
}));

/* =================== árboles (32×48) =================== */
function leafTree(D, X, Y, se, v, sway) {
  const L = C.leaf[se], sx = sway ? 1 : 0;
  D.shadow(X + 8, Y + 26, 7, 2);
  // tronco con raíces
  D.rect(X + 6, Y + 14, 5, 12, C.k); D.rect(X + 7, Y + 14, 3, 11, C.wood[3]); D.vline(X + 9, Y + 15, Y + 24, C.wood[2]); D.px(X + 7, Y + 18, C.wood[4]); D.px(X + 8, Y + 21, C.wood[2]);
  D.rect(X + 4, Y + 24, 9, 2, C.k); D.rect(X + 5, Y + 24, 7, 1, C.wood[2]);
  if (se === 3) {
    // árbol pelado con nieve
    const br = [[8, 14, 3, 6], [9, 13, 14, 5], [8, 10, 4, 2], [9, 9, 13, 3], [8, 7, 8, 0]];
    br.forEach(([x0, y0, x1, y1]) => { D.line(X + x0, Y + y0, X + x1 + sx, Y + y1, C.wood[1]); D.line(X + x0, Y + y0 - 1, X + x1 + sx, Y + y1 - 1, C.wood[2]); });
    [[3, 5], [14, 4], [4, 1], [13, 2], [8, -1]].forEach(([a, b]) => { D.rect(X + a - 1 + sx, Y + b, 3, 1, '#ffffff'); });
    return;
  }
  // copa: varias masas con contorno
  const blobs = [[8, 7, 7], [4, 10, 5], [12, 10, 5], [8, 3, 5]];
  blobs.forEach(([a, b, r]) => D.disc(X + a + sx, Y + b, r + 1, C.k));
  blobs.forEach(([a, b, r]) => D.disc(X + a + sx, Y + b, r, L[2]));
  // sombra abajo a la derecha y luz arriba a la izquierda
  D.disc(X + 10 + sx, Y + 11, 4, L[1]); D.disc(X + 12 + sx, Y + 12, 3, L[0]);
  D.disc(X + 6 + sx, Y + 5, 3, L[3]); D.disc(X + 5 + sx, Y + 4, 1, L[4]);
  for (let k = 0; k < 7; k++) { const a = 3 + Math.floor(H(v, k) * 11), b = 2 + Math.floor(H(v, k + 9) * 10); D.px(X + a + sx, Y + b, k % 2 ? L[4] : L[1]); }
  if (se === 0 && v % 2) for (let k = 0; k < 6; k++) D.px(X + 3 + Math.floor(H(v, k + 30) * 11) + sx, Y + 2 + Math.floor(H(v, k + 40) * 10), C.blossom[1 + (k % 2)]);
  if (se === 1 && v % 3 === 0) { D.px(X + 5 + sx, Y + 8, '#e04a3a'); D.px(X + 11 + sx, Y + 6, '#e04a3a'); D.px(X + 8 + sx, Y + 11, '#e04a3a'); }
}
function pineTree(D, X, Y, se, v, sway) {
  const P2 = C.pine, sx = sway ? 1 : 0, snow = se === 3;
  D.shadow(X + 8, Y + 28, 7, 2);
  D.rect(X + 7, Y + 21, 3, 7, C.k); D.rect(X + 8, Y + 21, 1, 6, C.wood[3]);
  const tiers = [[0, 5, 7], [5, 7, 8], [10, 9, 9], [15, 10, 8]];
  tiers.forEach(([ty, half, h]) => {
    for (let j = 0; j < h; j++) {
      const w = Math.round((j + 1) / h * half) + 1, yy = Y + ty + j, cx = X + 8 + (j < 3 ? sx : 0);
      D.rect(cx - w - 1, yy, w * 2 + 3, 1, C.k);
      D.rect(cx - w, yy, w, 1, P2[3]); D.rect(cx, yy, w + 1, 1, P2[2]);
      D.px(cx - w, yy, P2[4]); D.px(cx + w, yy, P2[1]);
      if (j === h - 1) { D.rect(cx - w, yy, w * 2 + 1, 1, P2[1]); for (let i = -w; i <= w; i += 3) D.px(cx + i, yy + 1, C.k); }
      if (snow && j < 2) D.rect(cx - w, yy, w * 2 + 1, 1, j ? C.snow[3] : '#ffffff');
    }
  });
  D.px(X + 8 + sx, Y - 1, C.k);
}
CM.forestSprite = (v, winter, pine, se, frame = 0) => {
  const s = winter ? 3 : (se ?? 1);
  return CM.sprite(`f3:${v % 6}:${s}:${pine ? 1 : 0}:${frame}`, () => mk(32, 48, D => {
    const spots = [[1, 10], [14, 6], [6, 18], [17, 19], [-1, 22]].slice(0, 3 + (v % 3));
    spots.sort((a, b) => a[1] - b[1]).forEach(([X, Y], n) => pine || (v + n) % 4 === 0 ? pineTree(D, X, Y - 2, s, v + n, frame && n % 2) : leafTree(D, X, Y + 2, s, v + n, frame && n % 2 === 0));
  }));
};
CM.mountainSprite = (winter, v = 0) => CM.sprite('m3:' + (winter ? 1 : 0) + (v % 3), () => mk(32, 48, D => {
  const s = C.stone, cx = 15 + (v % 3) - 1;
  D.shadow(16, 44, 15, 3);
  // pico trasero chico
  const peak = (px, top, w, cols, snowRows) => {
    const h = 46 - top;
    for (let j = 0; j <= h; j++) { const half = Math.round(j / h * w); D.rect(px - half - 1, top + j, half * 2 + 3, 1, C.k); }
    for (let j = 1; j <= h; j++) {
      const half = Math.round(j / h * w), yy = top + j;
      D.rect(px - half, yy, half, 1, cols[3]); D.rect(px, yy, half + 1, 1, cols[1]);
      D.px(px - half, yy, cols[4]); if (half > 2) D.px(px + half, yy, cols[0]);
      if (j < snowRows) { const sh = Math.max(0, half - (j === snowRows - 1 ? 2 : 0)); D.rect(px - sh, yy, sh, 1, '#ffffff'); D.rect(px, yy, sh + 1, 1, C.snow[2]); }
    }
  };
  peak(cx + 8, 12, 9, [s[0], s[1], s[2], s[3], s[4]], winter ? 14 : 6);
  peak(cx - 2, 6, 14, [s[0], s[1], s[2], s[3], s[4]], winter ? 20 : 9);
  // grietas y facetas
  D.line(cx - 2, 16, cx - 5, 26, s[1]); D.line(cx - 5, 26, cx - 3, 33, s[1]); D.line(cx + 1, 20, cx + 4, 30, s[0]); D.line(cx + 4, 30, cx + 2, 38, s[0]);
  D.line(cx - 9, 34, cx - 6, 40, s[2]); D.px(cx - 8, 36, s[4]);
  // piedras sueltas al pie
  [[4, 43], [25, 44], [10, 45]].forEach(([a, b]) => { D.rect(a, b, 4, 3, C.k); D.rect(a + 1, b, 2, 2, s[3]); D.px(a + 1, b, s[4]); });
  if (!winter) { D.px(6, 41, C.green[3]); D.px(7, 40, C.green[3]); D.px(27, 42, C.green[3]); }
}));

/* =================== piezas de edificios (32×48; la casilla ocupa las filas 16..47) =================== */
const B = CM.B3 = {};
function wall(D, X, Y, w, h, kind, opts = {}) {
  D.rect(X, Y, w, h, C.k);
  const iX = X + 1, iW = w - 2, iY = Y, iH = h - 1;
  if (kind === 'plaster' || kind === 'white') {
    const p = kind === 'white' ? C.plaster : C.wall;
    D.rect(iX, iY, iW, iH, p[3]); D.dither(iX, iY, iW, iH, 'rgba(120,90,60,0.07)', 1);
    for (let k = 0; k < 6; k++) D.px(iX + Math.floor(H(w + k, h) * iW), iY + Math.floor(H(k, w) * iH), p[2]);
  } else if (kind === 'plank') {
    const p = C.wood;
    D.rect(iX, iY, iW, iH, p[3]);
    for (let yy = iY + 2; yy < iY + iH; yy += 3) { D.hline(iX, iX + iW - 1, yy, p[2]); for (let xx = iX + ((yy / 3) | 0) % 5; xx < iX + iW; xx += 9) D.px(xx, yy - 1, p[1]); }
  } else if (kind === 'log') {
    const p = C.log;
    for (let yy = iY; yy < iY + iH; yy += 3) { D.rect(iX, yy, iW, 3, p[2]); D.hline(iX, iX + iW - 1, yy, p[3]); D.hline(iX, iX + iW - 1, yy + 2, p[1]); D.rect(iX - 1, yy, 2, 3, p[3]); D.px(iX - 1, yy + 1, p[4]); D.rect(iX + iW - 1, yy, 2, 3, p[3]); D.px(iX + iW, yy + 1, p[4]); }
  } else if (kind === 'stone' || kind === 'darkstone') {
    const p = C.stone, base = kind === 'stone' ? 3 : 2;
    D.rect(iX, iY, iW, iH, p[base - 1]);
    for (let yy = iY, row = 0; yy < iY + iH; yy += 3, row++) for (let xx = iX - (row % 2) * 3; xx < iX + iW; xx += 6) {
      const bx = Math.max(iX, xx), bw = Math.min(iX + iW, xx + 5) - bx; if (bw <= 0) continue;
      const tone = H(xx * 3 + yy, 5) < 0.3 ? p[base + 1] : H(xx + yy, 6) < 0.3 ? p[base - 1] : p[base];
      D.rect(bx, yy, bw, 2, tone); D.px(bx, yy, p[base + 1]);
    }
  } else if (kind === 'red') {
    D.rect(iX, iY, iW, iH, C.red[3]); for (let xx = iX + 2; xx < iX + iW; xx += 3) D.vline(xx, iY, iY + iH - 1, C.red[2]);
  }
  if (opts.timber) {
    const t = C.wood[1];
    D.vline(iX, iY, iY + iH - 1, t); D.vline(iX + iW - 1, iY, iY + iH - 1, t); D.hline(iX, iX + iW - 1, iY, t);
    if (opts.timber > 1) { D.hline(iX, iX + iW - 1, iY + Math.floor(iH / 2), t); D.line(iX + 1, iY + 1, iX + 5, iY + Math.floor(iH / 2) - 1, t); D.line(iX + iW - 2, iY + 1, iX + iW - 6, iY + Math.floor(iH / 2) - 1, t); }
  }
  if (opts.base) { const p = C.stone; D.rect(iX, iY + iH - 3, iW, 3, p[2]); for (let xx = iX; xx < iX + iW; xx += 4) { D.px(xx, iY + iH - 3, p[4]); D.px(xx + 3, iY + iH - 2, p[1]); } D.hline(iX, iX + iW - 1, iY + iH - 3, p[3]); }
  // luz a la izquierda, sombra a la derecha, oclusión abajo y bajo el alero
  D.rect(iX + iW - 3, iY, 3, iH, 'rgba(27,20,36,0.16)');
  D.rect(iX, iY, 1, iH, 'rgba(255,255,255,0.14)');
  D.rect(iX, iY, iW, 2, 'rgba(27,20,36,0.22)');
  D.rect(iX, iY + iH - 1, iW, 1, 'rgba(27,20,36,0.25)');
}
function roof(D, X, Y, w, h, kind, se, opts = {}) {
  const pal = { red: C.red, blue: C.blue, thatch: C.thatch, slate: C.slate, wood: C.wood, green: C.green }[kind] || C.red;
  const slope = opts.slope ?? 0.5;
  for (let j = 0; j < h; j++) {
    const inset = Math.max(0, Math.round((h - 1 - j) * slope));
    const x0 = X + inset, x1 = X + w - 1 - inset;
    D.rect(x0 - 1, Y + j, x1 - x0 + 3, 1, C.k);
    const t = j / h;
    const col = j === 0 ? pal[5] || pal[4] : t < 0.35 ? pal[4] : t < 0.7 ? pal[3] : pal[2];
    D.rect(x0, Y + j, x1 - x0 + 1, 1, col);
    if (kind === 'thatch') { for (let i = x0; i <= x1; i += 2) if (H(i, j + Y) < 0.5) D.px(i, Y + j, t < 0.5 ? pal[3] : pal[1]); }
    else if (kind === 'slate') { if (j % 3 === 2) D.hline(x0, x1, Y + j, pal[1]); else for (let i = x0 + (Math.floor(j / 3) % 2) * 2; i <= x1; i += 4) D.px(i, Y + j, pal[2]); }
    else { if (j % 3 === 2) { for (let i = x0 + (Math.floor(j / 3) % 2) * 2; i <= x1; i += 4) { D.px(i, Y + j, pal[1]); D.px(i + 1, Y + j, pal[1]); } } }
    D.px(x0, Y + j, pal[5] || pal[4]); D.px(x1, Y + j, pal[1]);
  }
  // alero con canaleta
  D.rect(X - 1, Y + h, w + 2, 2, C.k); D.rect(X, Y + h, w, 1, pal[1]);
  if (kind === 'thatch') for (let i = X; i < X + w; i += 2) D.px(i, Y + h + 1, pal[2]);
  if (se === 3) for (let j = 0; j < Math.min(4, h - 1); j++) { const inset = Math.max(0, Math.round((h - 1 - j) * slope)); const x0 = X + inset, x1 = X + w - 1 - inset; D.rect(x0, Y + j, x1 - x0 + 1, 1, j < 2 ? '#ffffff' : C.snow[3]); if (j === 3) for (let i = x0; i <= x1; i += 3) D.px(i, Y + j + 1, C.snow[2]); }
}
function win(D, X, Y, w = 4, h = 5, o = {}) {
  D.rect(X - 1, Y - 1, w + 2, h + 2, C.k);
  const g = C.glass;
  D.rect(X, Y, w, h, o.lit ? C.glow[2] : g[1]);
  if (!o.lit) { D.rect(X, Y, w, 1, g[0]); D.px(X, Y + 1, g[3]); D.px(X + 1, Y + 1, g[2]); }
  else { D.rect(X, Y, w, 1, C.glow[1]); D.px(X, Y + 1, C.glow[4]); }
  if (w >= 4) D.vline(X + Math.floor(w / 2), Y, Y + h - 1, C.wood[1]);
  if (h >= 5) D.hline(X, X + w - 1, Y + Math.floor(h / 2), C.wood[1]);
  D.rect(X - 1, Y + h, w + 2, 1, C.wood[4]); D.rect(X - 1, Y + h + 1, w + 2, 1, 'rgba(27,20,36,0.25)');
  if (o.shutters) { D.rect(X - 3, Y - 1, 2, h + 2, C.k); D.rect(X - 2, Y, 1, h, o.shutters); D.rect(X + w + 1, Y - 1, 2, h + 2, C.k); D.rect(X + w + 1, Y, 1, h, o.shutters); }
  if (o.box) { D.rect(X - 1, Y + h + 1, w + 2, 2, C.k); D.rect(X, Y + h + 1, w, 1, C.wood[3]); for (let i = 0; i < w; i += 2) D.px(X + i, Y + h, o.box); D.px(X + 1, Y + h, C.green[3]); }
  if (o.arch) { D.px(X - 1, Y - 1, null); D.rect(X, Y - 2, w, 1, C.k); }
}
function door(D, X, Y, w = 5, h = 8, o = {}) {
  D.rect(X - 1, Y - 1, w + 2, h + 1, C.k);
  const p = o.pal || C.wood;
  D.rect(X, Y, w, h, p[3]);
  for (let i = X + 1; i < X + w; i += 2) D.vline(i, Y, Y + h - 1, p[2]);
  D.hline(X, X + w - 1, Y + 1, p[1]); D.hline(X, X + w - 1, Y + h - 2, p[1]);
  D.px(X + w - 2, Y + Math.floor(h / 2), C.gold[3]);
  if (o.arch) { D.rect(X, Y - 2, w, 1, C.k); D.rect(X + 1, Y - 1, w - 2, 1, p[3]); D.px(X - 1, Y - 1, C.k); D.px(X + w, Y - 1, C.k); }
  D.rect(X - 1, Y + h, w + 2, 1, C.stone[3]); D.rect(X - 1, Y + h + 1, w + 2, 1, C.stone[1]);
}
function chimney(D, X, Y, h = 6) { D.rect(X, Y, 4, h, C.k); D.rect(X + 1, Y + 1, 2, h - 1, C.stone[3]); D.px(X + 1, Y + 1, C.stone[4]); D.rect(X - 1, Y, 6, 2, C.k); D.rect(X, Y, 4, 1, C.stone[2]); }
function shadowBase(D, cx, y, rx) { D.shadow(cx, y, rx, 3); }
function fence(D, X1, X2, Y) { for (let x = X1; x <= X2; x += 4) { D.rect(x, Y - 4, 2, 5, C.k); D.px(x, Y - 4, C.wood[4]); D.px(x, Y - 3, C.wood[3]); } D.hline(X1, X2 + 1, Y - 2, C.wood[3]); D.hline(X1, X2 + 1, Y - 1, C.wood[1]); }
function barrel(D, X, Y) { D.rect(X, Y, 5, 6, C.k); D.rect(X + 1, Y, 3, 5, C.wood[3]); D.hline(X + 1, X + 3, Y + 1, C.stone[2]); D.hline(X + 1, X + 3, Y + 4, C.stone[2]); D.px(X + 1, Y + 2, C.wood[4]); }
function crate(D, X, Y, top) { D.rect(X, Y, 6, 5, C.k); D.rect(X + 1, Y + 1, 4, 3, C.wood[4]); D.line(X + 1, Y + 1, X + 4, Y + 3, C.wood[2]); if (top) { D.px(X + 1, Y, top); D.px(X + 2, Y - 1, top); D.px(X + 3, Y, top); D.px(X + 4, Y - 1, top); } }
function flowers(D, X, Y, col) { D.px(X, Y, col); D.px(X + 2, Y - 1, col); D.px(X + 4, Y, col); D.px(X + 1, Y + 1, C.green[3]); D.px(X + 3, Y + 1, C.green[2]); }
CM.ART_PARTS = { wall, roof, win, door, chimney, shadowBase, fence, barrel, crate, flowers };
})();

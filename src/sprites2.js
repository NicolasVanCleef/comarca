/* COMARCA — pixel art procedural v2 (casillas de 16 px, objetos de 16×24 que asoman hacia arriba) */
'use strict';
(function () {
const CM = window.CM;
/* paleta de íconos (compatibilidad) */
const P = CM.PAL = {
  k: '#2b2335', K: '#1b1424', c: '#f3e3c3', C: '#d2b48e', r: '#d9553f', R: '#a8392c', b: '#8a5a3c', B: '#5e3b28',
  y: '#f5d55a', Y: '#c9a43a', g: '#8fd16a', G: '#5aa53a', h: '#3f7d34', l: '#4fa043', L: '#2f7a3a', e: '#a6e07a',
  s: '#a7a3b8', S: '#77738c', x: '#d7d3e0', w: '#5fb2e6', W: '#3c86c7', f: '#bfe6fb', n: '#f2f4ff', N: '#c9d3ec',
  o: '#f0a43a', O: '#c97a22', u: '#4a5bd8', U: '#33409e', p: '#e88fb0', m: '#fffbe8', M: '#b9b0a0', v: '#b47ef0', V: '#6a3ea0',
  a: '#f2cf7e', A: '#d9a95a', d: '#c8935b', D: '#9a6a3e', t: '#e04a3a', q: '#ffe98a', i: '#5c6470', I: '#8a93a0', z: 'rgba(30,18,40,0.28)',
};
/* paleta principal: rampas de 4 tonos, luz desde arriba a la izquierda */
const C = CM.C = {
  k: '#2b2335', K: '#1b1424', z: 'rgba(27,20,36,0.30)', Z: 'rgba(27,20,36,0.16)',
  grass: ['#3c7a35', '#4f9a3c', '#66b34a', '#8acb5f'],
  water: ['#2a5f9e', '#3a7fc4', '#5aa3df', '#a9dcf6', '#e8f8ff'],
  sand: ['#c89a58', '#dcb571', '#ead08f', '#f6e6b6'],
  snow: ['#9aa7c8', '#c3cde6', '#e2e8f6', '#ffffff'],
  dirt: ['#4e3326', '#6b4630', '#8a5d3d', '#a9774d'],
  stone: ['#4d4a62', '#6d6a86', '#9894ae', '#c8c4d9'],
  wood: ['#3f2a20', '#5e3d2b', '#82573a', '#a8774c'],
  red: ['#6e2424', '#9c3430', '#c94b3b', '#e9775a'],
  blue: ['#252c69', '#35419a', '#4b5ec6', '#7a8fe6'],
  thatch: ['#6b4e1f', '#957128', '#bf973c', '#e0c06a'],
  slate: ['#2f3346', '#454b64', '#5f6784', '#8890ad'],
  wall: ['#9c7b5c', '#c9a982', '#e6cfa6', '#fbecca'],
  plaster: ['#8f8aa0', '#b9b4c8', '#dcd8e6', '#f4f2fa'],
  leaf: ['#1f4a2c', '#2d6b36', '#3f8f40', '#68b552'],
  pine: ['#163a33', '#225545', '#2f7354', '#4b9466'],
  glow: ['#c98a2a', '#f2b544', '#ffe08a'],
  gold: ['#9a6a1e', '#d49b2b', '#f5d55a', '#fff2a8'],
  purple: ['#3d2366', '#5e3a96', '#8a5ad0', '#c4a0ff'],
  skin: ['#b8775a', '#e0a07a'], white: '#fff8ea', black: '#2b2335',
};
CM.hash = (v, k) => { let x = (v * 374761393 + k * 668265263) | 0; x = (x ^ (x >>> 13)) * 1274126177 | 0; return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
const H = CM.hash;

function mk(w, h, fn) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  const D = {
    ctx: x,
    px(X, Y, col) { if (!col) return; x.fillStyle = P[col] && col.length === 1 ? P[col] : col; x.fillRect(X, Y, 1, 1); },
    rect(X, Y, W, Hh, col) { if (W <= 0 || Hh <= 0) return; x.fillStyle = P[col] && col.length === 1 ? P[col] : col; x.fillRect(X, Y, W, Hh); },
    map(X, Y, rows, pal) { rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const ch = row[i]; if (ch === '.' || ch === ' ') continue; const col = pal && pal[ch] !== undefined ? pal[ch] : P[ch]; if (col) { x.fillStyle = col; x.fillRect(X + i, Y + j, 1, 1); } } }); },
    hline(X1, X2, Y, col) { D.rect(X1, Y, X2 - X1 + 1, 1, col); },
    vline(X, Y1, Y2, col) { D.rect(X, Y1, 1, Y2 - Y1 + 1, col); },
    shadow(cx, cy, rx, ry, col) { x.fillStyle = col || C.z; for (let yy = -ry; yy <= ry; yy++) { const w = Math.round(rx * Math.sqrt(1 - (yy * yy) / (ry * ry + 0.01))); x.fillRect(cx - w, cy + yy, w * 2, 1); } },
    disc(cx, cy, r, col) { x.fillStyle = col; for (let yy = -r; yy <= r; yy++) { const w = Math.floor(Math.sqrt(r * r - yy * yy + r * 0.8)); x.fillRect(cx - w, cy + yy, w * 2 + 1, 1); } },
  };
  fn(D);
  return c;
}
CM.mk = mk;
const cache = new Map();
CM.sprite = function (key, fn) { let c = cache.get(key); if (!c) { c = fn(); cache.set(key, c); } return c; };

/* =================== terreno =================== */
function grassBase(D, v, pal, winter) {
  const [g0, g1, g2, g3] = pal;
  D.rect(0, 0, 16, 16, g1);
  // manchas suaves de luz y sombra
  for (let k = 0; k < 5; k++) {
    const X = Math.floor(H(v, k) * 14), Y = Math.floor(H(v, k + 20) * 14), lit = H(v, k + 40) < 0.55;
    const col = lit ? g2 : g0;
    D.rect(X, Y, 3, 1, col); D.rect(X + 1, Y + 1, 2, 1, col);
  }
  // matas en forma de "v"
  if (!winter) for (let k = 0; k < 4; k++) {
    const X = 1 + Math.floor(H(v, k + 60) * 13), Y = 2 + Math.floor(H(v, k + 70) * 12);
    D.px(X, Y, g3); D.px(X + 2, Y, g3); D.px(X + 1, Y + 1, g2);
  }
  // flores
  if (!winter && H(v, 99) < 0.3) { const X = 2 + Math.floor(H(v, 98) * 11), Y = 2 + Math.floor(H(v, 97) * 11); const fc = ['#fff4d0', '#f7d04e', '#f29ab8'][Math.floor(H(v, 96) * 3)]; D.px(X, Y, fc); D.px(X + 4, Y + 3, fc); D.px(X + 1, Y + 6 > 15 ? Y - 6 : Y + 6, fc); }
  if (winter) for (let k = 0; k < 4; k++) { D.px(Math.floor(H(v, k + 80) * 16), Math.floor(H(v, k + 90) * 16), '#ffffff'); }
}
function sandBase(D, v) {
  const [s0, s1, s2, s3] = C.sand;
  D.rect(0, 0, 16, 16, s1);
  for (let k = 0; k < 10; k++) { const X = Math.floor(H(v, k) * 16), Y = Math.floor(H(v, k + 30) * 16); D.px(X, Y, k % 3 ? s2 : s0); }
  // ondas de duna
  const Y = 4 + Math.floor(H(v, 50) * 8); D.hline(2, 6, Y, s2); D.hline(3, 7, Y + 1, s0);
  if (H(v, 51) < 0.4) { D.px(11, 3, '#5a8a3a'); D.px(12, 2, '#6ca848'); D.px(10, 2, '#6ca848'); }
}
function snowBase(D, v) {
  const [n0, n1, n2, n3] = C.snow;
  D.rect(0, 0, 16, 16, n2);
  for (let k = 0; k < 6; k++) { const X = Math.floor(H(v, k) * 14), Y = Math.floor(H(v, k + 30) * 14); D.hline(X, X + 2, Y, n1); }
  for (let k = 0; k < 4; k++) D.px(Math.floor(H(v, k + 60) * 16), Math.floor(H(v, k + 70) * 16), n3);
  if (H(v, 51) < 0.35) { D.px(4, 9, C.stone[1]); D.px(5, 9, C.stone[2]); D.px(4, 10, C.stone[0]); D.px(5, 10, C.stone[1]); }
}
function waterBase(D, v, frame) {
  const [w0, w1, w2, w3] = C.water;
  D.rect(0, 0, 16, 16, w1);
  for (let k = 0; k < 3; k++) {
    const X = Math.floor(H(v, k) * 11), Y = (Math.floor(H(v, k + 10) * 14) + frame) % 15;
    D.hline(X + (frame && k % 2 ? 1 : 0), X + 3 + (frame && k % 2 ? 1 : 0), Y, w2);
  }
  D.px(Math.floor(H(v, 20) * 16), Math.floor(H(v, 21) * 16), w0);
  D.px(Math.floor(H(v, 22) * 16), Math.floor(H(v, 23) * 16), w0);
}
/* casilla de suelo con transiciones según vecinos */
const LAND = t => t !== 'water';
CM.groundTile = function (st, i, frame, winter) {
  const T = st.tiles[i], [x, y] = CM.xy(st, i), W = st.W;
  const at = (dx, dy) => { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= st.H) return 'water'; const t = st.tiles[ny * W + nx]; return t.ex ? t.t : T.t; };
  const base = T.t === 'forest' || T.t === 'mountain' ? 'grass' : T.t;
  const n = at(0, -1), s = at(0, 1), e = at(1, 0), w = at(-1, 0), ne = at(1, -1), nw = at(-1, -1), se = at(1, 1), sw = at(-1, 1);
  const norm = t => t === 'forest' || t === 'mountain' ? 'grass' : t;
  let key;
  if (base === 'water') key = `w${T.v % 5}${frame}${[n, s, e, w, ne, nw, se, sw].map(t => LAND(t) ? 1 : 0).join('')}`;
  else key = `${base}${T.v % 6}${winter ? 1 : 0}${[n, s, e, w].map(t => t === 'water' ? 'w' : norm(t)[0]).join('')}`;
  return CM.sprite('g:' + key, () => mk(16, 16, D => {
    if (base === 'water') {
      waterBase(D, T.v % 5, frame);
      const [w0, w1, w2, w3, w4] = C.water;
      const shoreS = LAND(s), shoreN = LAND(n), shoreE = LAND(e), shoreW = LAND(w);
      // banda de agua baja junto a la orilla
      if (shoreW) D.rect(0, 0, 3, 16, w2); if (shoreE) D.rect(13, 0, 3, 16, w2); if (shoreS) D.rect(0, 13, 16, 3, w2);
      if (shoreN) D.rect(0, 3, 16, 3, w2);
      // espuma
      const f = frame;
      if (shoreW) for (let yy = 0; yy < 16; yy++) D.px((yy + f) % 3 ? 1 : 0, yy, w4);
      if (shoreE) for (let yy = 0; yy < 16; yy++) D.px((yy + f) % 3 ? 14 : 15, yy, w4);
      if (shoreS) for (let xx = 0; xx < 16; xx++) D.px(xx, (xx + f) % 3 ? 14 : 15, w4);
      // barranco hacia el norte: la tierra está más alta
      if (shoreN) { D.rect(0, 0, 16, 2, C.dirt[2]); D.rect(0, 2, 16, 1, C.dirt[1]); for (let xx = 0; xx < 16; xx += 3) D.px(xx + (T.v % 2), 1, C.dirt[3]); for (let xx = 0; xx < 16; xx++) D.px(xx, (xx + f) % 3 ? 3 : 4, w4); }
      // esquinas diagonales
      if (LAND(nw) && !shoreN && !shoreW) { D.rect(0, 0, 2, 2, C.dirt[2]); D.px(2, 0, w4); D.px(0, 2, w4); }
      if (LAND(ne) && !shoreN && !shoreE) { D.rect(14, 0, 2, 2, C.dirt[2]); D.px(13, 0, w4); D.px(15, 2, w4); }
      if (LAND(sw) && !shoreS && !shoreW) { D.px(0, 15, w4); D.px(1, 15, w4); D.px(0, 14, w4); }
      if (LAND(se) && !shoreS && !shoreE) { D.px(15, 15, w4); D.px(14, 15, w4); D.px(15, 14, w4); }
      return;
    }
    if (base === 'grass') grassBase(D, T.v % 6, winter ? C.snow : C.grass, winter);
    else if (base === 'sand') sandBase(D, T.v % 6);
    else snowBase(D, T.v % 6);
    // bordes irregulares hacia terrenos distintos (dibuja el color del vecino)
    const edge = (side, t) => {
      t = norm(t); if (t === base || t === 'water') return;
      const pal = t === 'grass' ? (winter ? C.snow : C.grass) : t === 'sand' ? C.sand : C.snow;
      for (let k = 0; k < 16; k++) {
        const d = 1 + (H(T.v + k, side) < 0.45 ? 1 : 0) + (H(k, side + 7) < 0.15 ? 1 : 0);
        for (let j = 0; j < d; j++) {
          const col = j === d - 1 ? pal[2] : pal[1];
          if (side === 0) D.px(k, j, col); if (side === 1) D.px(k, 15 - j, col); if (side === 2) D.px(15 - j, k, col); if (side === 3) D.px(j, k, col);
        }
      }
    };
    // sólo dibujamos la pradera sobre arena/nieve (la pradera "manda")
    if (base !== 'grass') { edge(0, n); edge(1, s); edge(2, e); edge(3, w); }
    // borde de la tierra hacia el agua
    const lip = winter ? C.snow[0] : base === 'grass' ? C.grass[0] : base === 'sand' ? C.sand[0] : C.snow[1];
    if (s === 'water') D.hline(0, 15, 15, lip);
    if (e === 'water') D.vline(15, 0, 15, lip);
    if (w === 'water') D.vline(0, 0, 15, lip);
  }));
};
/* compatibilidad: casilla suelta sin vecinos */
CM.tileSprite = (t, v, winter, frame) => CM.sprite(`ts:${t}:${v % 6}:${winter ? 1 : 0}:${t === 'water' ? frame : 0}`, () => mk(16, 16, D => {
  if (t === 'water') waterBase(D, v % 5, frame); else if (t === 'sand') sandBase(D, v % 6); else if (t === 'snow') snowBase(D, v % 6); else grassBase(D, v % 6, winter ? C.snow : C.grass, winter);
}));

/* =================== árboles y montañas (16×24) =================== */
function leafTree(D, X, Y, winter, s) {
  const [l0, l1, l2, l3] = winter ? ['#8f9bbd', '#b9c4e0', '#dde5f5', '#ffffff'] : C.leaf;
  D.shadow(X + 4, Y + 12, 4, 1);
  D.rect(X + 3, Y + 8, 2, 4, C.wood[1]); D.px(X + 3, Y + 8, C.wood[2]);
  // copa redonda con contorno
  D.disc(X + 4, Y + 4, 4, C.k);
  D.disc(X + 4, Y + 4, 3, l1);
  D.rect(X + 2, Y + 6, 5, 1, l0); D.rect(X + 3, Y + 7, 3, 1, l0);
  D.rect(X + 2, Y + 2, 3, 2, l2); D.px(X + 5, Y + 3, l2); D.px(X + 3, Y + 1, l3); D.px(X + 2, Y + 2, l3);
  if (s) { D.px(X + 6, Y + 4, l2); D.px(X + 1, Y + 5, l2); }
  if (!winter && s === 2) { D.px(X + 5, Y + 5, '#e04a3a'); D.px(X + 2, Y + 4, '#e04a3a'); }
}
function pineTree(D, X, Y, winter) {
  const [p0, p1, p2, p3] = C.pine;
  D.shadow(X + 4, Y + 13, 4, 1);
  D.rect(X + 3, Y + 10, 2, 3, C.wood[1]);
  const rows = [[4, 0, 1], [3, 1, 3], [3, 2, 3], [2, 3, 5], [2, 4, 5], [1, 5, 7], [1, 6, 7], [0, 7, 9], [0, 8, 9], [1, 9, 7]];
  rows.forEach(([ox, oy, w]) => { D.rect(X + ox - 1, Y + oy, w + 2, 1, C.k); });
  rows.forEach(([ox, oy, w], n) => { D.rect(X + ox, Y + oy, w, 1, p1); D.px(X + ox, Y + oy, p2); if (w > 2) D.px(X + ox + w - 1, Y + oy, p0); if (n % 2 && w > 4) D.rect(X + ox + 1, Y + oy, 2, 1, p2); });
  D.px(X + 4, Y - 1, C.k);
  if (winter) { D.rect(X + 3, Y + 1, 3, 1, '#ffffff'); D.rect(X + 2, Y + 4, 2, 1, '#ffffff'); D.rect(X + 1, Y + 7, 3, 1, '#ffffff'); D.px(X + 4, Y + 0, '#ffffff'); }
}
CM.forestSprite = (v, winter, pine) => CM.sprite(`f2:${v % 5}:${winter ? 1 : 0}:${pine ? 1 : 0}`, () => mk(16, 24, D => {
  const spots = [[0, 3], [7, 1], [3, 8], [9, 9], [-1, 11]].slice(0, 3 + (v % 3));
  spots.sort((a, b) => a[1] - b[1]).forEach(([X, Y], n) => pine || (v + n) % 4 === 0 ? pineTree(D, X + 1, Y, winter) : leafTree(D, X + 1, Y + 3, winter, (v + n) % 3));
}));
CM.mountainSprite = (winter, v = 0) => CM.sprite('m2:' + (winter ? 1 : 0) + (v % 2), () => mk(16, 24, D => {
  const [s0, s1, s2, s3] = C.stone;
  D.shadow(8, 22, 8, 2);
  // silueta: pico principal y uno chico detrás
  const back = [[11, 6], [10, 7], [9, 8], [8, 9], [7, 10]];
  const prof = v % 2 ? 7 : 8;
  for (let yy = 0; yy < 18; yy++) {
    const half = Math.round(yy * 0.48) + 1, cx = prof;
    const y0 = 5 + yy;
    D.rect(cx - half - 1, y0, half * 2 + 3, 1, C.k);
  }
  for (let yy = 0; yy < 17; yy++) {
    const half = Math.round(yy * 0.48) + 1, cx = prof, y0 = 6 + yy;
    D.rect(cx - half, y0, half, 1, s2); D.rect(cx, y0, half + 1, 1, s1);
    if (yy > 3) { D.px(cx - half, y0, s3); D.px(cx + half, y0, s0); }
  }
  // grietas y facetas
  D.vline(prof, 8, 21, s1); D.px(prof - 2, 13, s1); D.px(prof - 3, 14, s1); D.px(prof + 2, 15, s0); D.px(prof + 3, 16, s0); D.px(prof + 1, 18, s0);
  D.px(prof - 4, 18, s3); D.px(prof - 5, 19, s3);
  // nieve en la cumbre
  const cap = winter ? 9 : 4;
  for (let yy = 0; yy < cap; yy++) { const half = Math.round(yy * 0.48) + 1, y0 = 6 + yy; const ragged = yy === cap - 1; D.rect(prof - half, y0, half * 2 + 1 - (ragged ? 2 : 0), 1, yy % 2 && ragged ? C.snow[2] : '#ffffff'); D.px(prof + half, y0, C.snow[1]); }
  void back; void s0;
}));

/* =================== piezas de edificios =================== */
function wallBox(D, X, Y, w, h, pal, opts = {}) {
  const [c0, c1, c2, c3] = pal;
  D.rect(X, Y, w, h, C.k);
  D.rect(X + 1, Y, w - 2, h - 1, c2);
  D.rect(X + 1, Y, 1, h - 1, c3);
  D.rect(X + w - 3, Y, 2, h - 1, c1);
  D.rect(X + 1, Y + h - 2, w - 2, 1, c1);
  if (opts.timber) { D.vline(X + 1, Y, Y + h - 2, C.wood[1]); D.vline(X + w - 2, Y, Y + h - 2, C.wood[0]); D.hline(X + 1, X + w - 2, Y, C.wood[1]); if (opts.timber > 1) D.hline(X + 1, X + w - 2, Y + Math.floor(h / 2), C.wood[1]); }
  if (opts.stoneBase) { D.rect(X + 1, Y + h - 3, w - 2, 2, C.stone[2]); for (let i = X + 2; i < X + w - 1; i += 3) D.px(i, Y + h - 3, C.stone[1]); D.rect(X + 1, Y + h - 2, w - 2, 1, C.stone[1]); }
}
function gableRoof(D, X, Y, w, h, pal, snow) {
  // techo a dos aguas visto en 3/4: trapecio con alero
  const [r0, r1, r2, r3] = pal;
  for (let j = 0; j < h; j++) {
    const inset = Math.max(0, Math.round((h - 1 - j) * 0.55));
    const x0 = X + inset, x1 = X + w - 1 - inset;
    D.rect(x0 - 1, Y + j, x1 - x0 + 3, 1, C.k);
    const col = j === 0 ? r3 : j < h * 0.45 ? r2 : j < h - 1 ? r1 : r0;
    D.rect(x0, Y + j, x1 - x0 + 1, 1, col);
    if (j > 0 && j < h - 1 && j % 2 === 0) for (let i = x0 + (j % 4 ? 1 : 0); i <= x1; i += 3) D.px(i, Y + j, j < h * 0.45 ? r1 : r0);
    D.px(x0, Y + j, j < h - 1 ? r3 : r1);
  }
  D.rect(X - 1, Y + h, w + 2, 1, C.k);
  if (snow) for (let j = 0; j < Math.min(3, h - 1); j++) { const inset = Math.max(0, Math.round((h - 1 - j) * 0.55)); D.rect(X + inset, Y + j, w - inset * 2 - (j === 2 ? 3 : 0), 1, j === 2 ? C.snow[2] : '#ffffff'); }
}
function windowAt(D, X, Y, w = 2, h = 2, lit = true) {
  D.rect(X - 1, Y - 1, w + 2, h + 2, C.k);
  D.rect(X, Y, w, h, lit ? C.glow[1] : C.blue[1]);
  D.px(X, Y, lit ? C.glow[2] : C.blue[3]);
  D.rect(X - 1, Y + h, w + 2, 1, C.wood[2]);
}
function doorAt(D, X, Y, h = 4, col = C.wood) {
  D.rect(X - 1, Y - 1, 5, h + 1, C.k);
  D.rect(X, Y, 3, h, col[1]); D.px(X, Y, col[2]); D.vline(X + 1, Y, Y + h - 1, col[0]); D.px(X + 2, Y + Math.floor(h / 2), C.gold[2]);
  D.px(X - 1, Y - 1, null);
}
function chimney(D, X, Y, frame) {
  D.rect(X, Y, 3, 4, C.k); D.rect(X + 1, Y, 1, 3, C.stone[2]);
  const sm = 'rgba(235,235,245,0.75)';
  D.rect(X + (frame ? 1 : 0), Y - 3, 2, 2, sm); D.rect(X + (frame ? 0 : 2), Y - 6, 2, 2, 'rgba(235,235,245,0.5)');
}
function groundShadow(D, cx, y, rx) { D.shadow(cx, y, rx, 2); }

/* =================== edificios (16×24, la casilla ocupa las filas 8..23) =================== */
const B = {};
B.camp = (D, f, o) => {
  groundShadow(D, 7, 21, 7);
  // carpa
  const t = [C.wall[1], C.wall[2], C.wall[3]];
  for (let j = 0; j < 9; j++) { const half = Math.round(j * 0.8) + 1; D.rect(6 - half - 1, 11 + j, half * 2 + 3, 1, C.k); D.rect(6 - half, 11 + j, half, 1, t[2]); D.rect(6, 11 + j, half + 1, 1, t[0]); }
  D.rect(5, 16, 3, 4, C.wood[0]); D.px(6, 16, C.k);
  D.vline(6, 9, 11, C.wood[1]); D.rect(7, 9, 3, 2, C.red[2]); D.px(9, 10, C.red[1]);
  if (o.winter) { D.rect(4, 12, 4, 1, '#ffffff'); D.rect(3, 14, 2, 1, '#ffffff'); }
  // fogata
  D.rect(11, 20, 5, 1, C.wood[1]); D.rect(12, 19, 3, 1, C.wood[2]);
  D.px(12 + f, 18, C.glow[1]); D.px(13, 18, C.glow[2]); D.px(13 - f, 17, '#e85a3a'); D.px(13, 16 + f, C.glow[1]);
  // barril
  D.rect(1, 18, 3, 3, C.k); D.px(2, 18, C.wood[2]); D.px(2, 19, C.wood[1]); D.px(2, 20, C.wood[1]);
};
B.house = (D, f, o) => {
  const lvl = o.lvl || 1;
  if (lvl === 1) {
    groundShadow(D, 8, 22, 7);
    wallBox(D, 2, 15, 12, 7, C.wall, { timber: 1 });
    gableRoof(D, 1, 8, 14, 7, o.winter ? C.thatch : C.thatch, o.winter);
    chimney(D, 11, 6, f);
    doorAt(D, 4, 18, 3); windowAt(D, 9, 17);
  } else if (lvl === 2) {
    groundShadow(D, 8, 22, 8);
    wallBox(D, 1, 12, 14, 10, C.wall, { timber: 2, stoneBase: true });
    gableRoof(D, 0, 4, 16, 8, C.red, o.winter);
    chimney(D, 12, 2, f);
    doorAt(D, 3, 18, 3); windowAt(D, 9, 18); windowAt(D, 4, 13); windowAt(D, 10, 13);
  } else {
    groundShadow(D, 8, 22, 8);
    wallBox(D, 1, 11, 14, 11, C.plaster, { stoneBase: true });
    gableRoof(D, 0, 3, 16, 8, C.blue, o.winter);
    chimney(D, 2, 1, f); chimney(D, 12, 1, f);
    doorAt(D, 6, 18, 3); windowAt(D, 2, 13); windowAt(D, 12, 13); windowAt(D, 2, 18); windowAt(D, 12, 18); windowAt(D, 7, 13, 2, 2);
    D.rect(6, 11, 4, 1, C.gold[2]);
  }
};
const CROPC = { wheat: ['#f2cf5a', '#c99a2e'], straw: ['#e34b3e', '#3f8f40'], corn: ['#ffd54a', '#4f9a3c'], pumpkin: ['#f08a2a', '#3f8f40'], turnip: ['#e7a6d8', '#5aa53a'], flax: ['#7f93ee', '#4f9a3c'], hops: ['#a6e07a', '#2d6b36'], dead: ['#a9774d', '#6b4630'] };
B.farm = (D, f, o) => {
  const [hi, lo] = CROPC[o.crop || 'wheat'] || CROPC.wheat;
  // cerco y surcos
  D.rect(1, 10, 14, 13, C.k);
  D.rect(2, 11, 12, 11, o.winter && o.crop !== 'turnip' ? C.snow[1] : C.dirt[2]);
  for (let j = 0; j < 5; j++) {
    const Y = 12 + j * 2;
    D.hline(2, 13, Y + 1, o.winter && o.crop !== 'turnip' ? C.snow[2] : C.dirt[1]);
    for (let i = 2 + (j % 2); i < 14; i += 2) { D.px(i, Y, lo); D.px(i, Y - 1 < 11 ? Y : Y - 1, hi); }
  }
  // postes
  [1, 14].forEach(X => { D.rect(X, 9, 1, 2, C.wood[2]); D.rect(X, 21, 1, 2, C.wood[2]); });
  // espantapájaros
  D.vline(12, 6, 12, C.wood[1]); D.hline(10, 14, 8, C.wood[1]); D.rect(11, 5, 3, 2, C.thatch[2]); D.px(11, 6, C.k); D.px(12, 7, C.red[2]); D.px(11, 9, C.red[2]); D.px(13, 9, C.red[2]);
};
B.wood = (D, f, o) => {
  groundShadow(D, 8, 22, 8);
  wallBox(D, 1, 15, 10, 7, C.wood.map((c, n) => C.wood[Math.min(3, n + 0)]), { timber: 0 });
  for (let y = 16; y < 21; y += 2) D.hline(2, 8, y, C.wood[1]);
  gableRoof(D, 0, 10, 12, 5, C.slate, o.winter);
  doorAt(D, 3, 18, 3, C.wood); windowAt(D, 7, 17);
  // leña apilada
  D.rect(11, 17, 5, 5, C.k); for (let yy = 0; yy < 2; yy++) for (let xx = 0; xx < 2; xx++) { D.rect(12 + xx * 2, 18 + yy * 2, 1, 1, C.wood[3]); D.px(13 + xx * 2, 18 + yy * 2, C.wood[2]); }
  // hacha en tronco
  D.rect(12, 13, 3, 2, C.wood[1]); D.px(12, 13, C.wood[3]); D.vline(14, 10, 13, C.wood[2]); D.rect(14, 10, 2, 2, C.stone[3]);
};
B.mine = (D, f, o) => {
  // boca de mina tallada en la roca
  const [s0, s1, s2, s3] = C.stone;
  D.rect(1, 9, 14, 13, C.k);
  D.rect(2, 10, 12, 11, s2); D.rect(8, 10, 6, 11, s1); D.rect(2, 10, 12, 1, s3);
  D.rect(4, 13, 8, 8, C.k); D.rect(5, 14, 6, 7, '#140e1c');
  D.rect(3, 12, 10, 2, C.wood[2]); D.vline(4, 13, 20, C.wood[1]); D.vline(11, 13, 20, C.wood[1]);
  D.px(7, 16, C.glow[1]); D.px(7, 15, C.glow[2]);
  if (o.winter) D.rect(2, 9, 12, 2, '#ffffff');
  // vagoneta
  D.rect(11, 18, 5, 3, C.k); D.rect(12, 18, 3, 2, C.stone[1]); D.px(12, 18, C.gold[2]); D.px(13, 18, C.purple[3]); D.px(12, 21, C.k); D.px(14, 21, C.k);
};
B.chapel = (D, f, o) => {
  groundShadow(D, 8, 22, 8);
  wallBox(D, 2, 13, 12, 9, C.plaster, { stoneBase: true });
  gableRoof(D, 1, 8, 14, 6, C.blue, o.winter);
  // campanario
  D.rect(9, 1, 5, 9, C.k); D.rect(10, 2, 3, 7, C.plaster[2]); D.px(10, 2, C.plaster[3]); D.rect(10, 4, 3, 2, C.k); D.px(11, 5, C.gold[2]);
  D.rect(9, 0, 5, 1, C.blue[1]); D.px(11, 0, C.k);
  // vitral y puerta
  D.rect(3, 15, 3, 4, C.k); D.px(4, 16, C.red[3]); D.px(4, 17, C.blue[3]); D.px(4, 18, C.gold[2]);
  doorAt(D, 9, 17, 4, C.wood);
};
B.market = (D, f, o) => {
  groundShadow(D, 8, 22, 8);
  const stall = (X, pal, goods) => {
    D.rect(X, 12, 7, 1, C.k);
    for (let i = 0; i < 7; i++) D.rect(X + i, 13, 1, 3, i % 2 ? pal[2] : C.white);
    D.rect(X, 16, 7, 1, C.k);
    D.vline(X, 17, 21, C.wood[1]); D.vline(X + 6, 17, 21, C.wood[1]);
    D.rect(X, 19, 7, 3, C.k); D.rect(X + 1, 19, 5, 2, C.wood[2]);
    goods.forEach((g, n) => D.px(X + 1 + n, 18, g));
    if (o.winter) D.rect(X, 12, 7, 1, '#ffffff');
  };
  stall(1, C.red, ['#e34b3e', '#f2cf5a', '#e34b3e', '#9ad15a', '#f08a2a']);
  stall(8, C.blue, ['#c4a0ff', '#f5d55a', '#7a8fe6', '#f5d55a', '#e9775a']);
  D.rect(6, 21, 3, 2, C.k); D.px(7, 21, C.gold[2]);
};
B.tavern = (D, f, o) => {
  groundShadow(D, 8, 22, 8);
  wallBox(D, 1, 13, 14, 9, C.wall, { timber: 2 });
  gableRoof(D, 0, 6, 16, 7, C.red, o.winter);
  chimney(D, 3, 4, f);
  doorAt(D, 6, 18, 3); windowAt(D, 2, 18); windowAt(D, 11, 18); windowAt(D, 3, 14); windowAt(D, 11, 14);
  // cartel con jarra
  D.vline(14, 9, 13, C.wood[1]); D.rect(12, 11, 4, 3, C.k); D.rect(13, 12, 2, 1, C.gold[2]);
};
B.windmill = (D, f, o) => {
  groundShadow(D, 8, 22, 5);
  // torre cónica
  for (let j = 0; j < 12; j++) { const half = 3 + Math.floor(j / 4); D.rect(8 - half - 1, 10 + j, half * 2 + 2, 1, C.k); D.rect(8 - half, 10 + j, half * 2, 1, C.wall[2]); D.px(8 - half, 10 + j, C.wall[3]); D.rect(8 + half - 2, 10 + j, 2, 1, C.wall[1]); }
  gableRoof(D, 4, 6, 8, 4, C.red, o.winter);
  doorAt(D, 7, 18, 4); windowAt(D, 7, 13, 2, 2, false);
  // aspas
  const cx = 8, cy = 8, bladeC = C.wood[3], sail = C.white;
  const arms = f ? [[1, 1], [-1, -1], [1, -1], [-1, 1]] : [[1, 0], [-1, 0], [0, 1], [0, -1]];
  arms.forEach(([dx, dy]) => { for (let k = 1; k <= 6; k++) { const X = cx + dx * k, Y = cy + dy * k; D.px(X, Y, bladeC); if (k > 1) { if (dx && dy) D.px(X + dy, Y, sail); else D.px(X + (dy ? 1 : 0), Y + (dx ? 1 : 0), sail); } } });
  D.rect(7, 7, 3, 3, C.k); D.px(8, 8, C.wood[2]);
};
B.watermill = (D, f, o) => {
  groundShadow(D, 7, 22, 7);
  wallBox(D, 1, 14, 10, 8, C.plaster, { stoneBase: true, timber: 1 });
  gableRoof(D, 0, 8, 12, 6, C.slate, o.winter);
  doorAt(D, 3, 18, 3); windowAt(D, 7, 16);
  // rueda
  D.disc(13, 17, 4, C.k); D.disc(13, 17, 3, C.wood[2]); D.disc(13, 17, 1, C.wood[0]);
  const sp = f ? [[0, -3], [0, 3], [-3, 0], [3, 0]] : [[2, -2], [-2, 2], [-2, -2], [2, 2]];
  sp.forEach(([dx, dy]) => D.px(13 + dx, 17 + dy, C.wood[0]));
  D.rect(10, 22, 6, 1, C.water[3]);
};
B.dock = (D, f, o) => {
  // muelle sobre el agua
  D.rect(0, 14, 16, 6, C.k);
  D.rect(1, 15, 14, 4, C.wood[2]); for (let i = 3; i < 15; i += 3) D.vline(i, 15, 18, C.wood[1]); D.hline(1, 14, 15, C.wood[3]);
  [1, 7, 13].forEach(X => D.rect(X, 20, 2, 3, C.wood[0]));
  if (o.winter) D.rect(1, 15, 14, 1, '#ffffff');
  // bote
  const bx = f ? 2 : 3;
  D.rect(bx, 9, 9, 1, C.k); D.rect(bx + 1, 10, 7, 2, C.wood[2]); D.rect(bx + 1, 12, 7, 1, C.k); D.hline(bx + 1, bx + 7, 10, C.wood[3]);
  D.vline(bx + 4, 3, 8, C.wood[1]); D.rect(bx + 5, 4, 3, 4, C.white); D.px(bx + 7, 7, C.plaster[1]);
  // red y barril
  D.rect(12, 11, 3, 3, C.k); D.px(13, 12, C.wood[3]);
};
B.stable = (D, f, o) => {
  groundShadow(D, 8, 22, 8);
  wallBox(D, 1, 14, 14, 8, C.red, {});
  for (let x = 3; x < 14; x += 2) D.vline(x, 15, 20, C.red[1]);
  gableRoof(D, 0, 8, 16, 6, C.slate, o.winter);
  // portón con cruz
  D.rect(5, 16, 6, 6, C.k); D.rect(6, 17, 4, 5, C.wood[2]); for (let k = 0; k < 4; k++) { D.px(6 + k, 17 + k, C.wood[0]); D.px(9 - k, 17 + k, C.wood[0]); }
  D.rect(6, 11, 4, 2, C.k); D.rect(7, 11, 2, 1, C.thatch[2]);
  // caballo asomado
  D.rect(12, 16, 3, 2, C.k); D.px(13, 16, C.wood[3]);
};
B.lighthouse = (D, f, o) => {
  groundShadow(D, 8, 22, 5);
  for (let j = 0; j < 13; j++) { const half = 2 + Math.floor(j / 5); D.rect(8 - half - 1, 9 + j, half * 2 + 2, 1, C.k); D.rect(8 - half, 9 + j, half * 2, 1, Math.floor(j / 3) % 2 ? C.red[2] : C.white); D.px(8 + half - 1, 9 + j, Math.floor(j / 3) % 2 ? C.red[1] : C.plaster[2]); }
  D.rect(4, 4, 8, 5, C.k); D.rect(5, 5, 6, 3, f ? C.glow[2] : C.glow[1]); D.px(6, 5, '#ffffff');
  D.rect(5, 2, 6, 2, C.red[1]); D.rect(6, 1, 4, 1, C.k); D.rect(4, 8, 8, 1, C.stone[1]);
  if (f) { D.rect(0, 5, 4, 2, 'rgba(255,230,140,0.55)'); D.rect(12, 5, 4, 2, 'rgba(255,230,140,0.55)'); }
  doorAt(D, 7, 19, 3);
};
B.tower = (D, f, o) => {
  groundShadow(D, 8, 22, 6);
  const [s0, s1, s2, s3] = C.stone;
  D.rect(3, 6, 10, 16, C.k); D.rect(4, 7, 8, 14, s2); D.rect(4, 7, 1, 14, s3); D.rect(10, 7, 2, 14, s1);
  for (let y = 9; y < 20; y += 3) for (let x = 4 + (y % 2); x < 12; x += 3) D.px(x, y, s1);
  // almenas
  for (let x = 2; x < 14; x += 3) { D.rect(x, 3, 3, 4, C.k); D.rect(x + 1, 4, 1, 2, s3); }
  D.rect(2, 6, 12, 1, C.k);
  if (o.winter) for (let x = 3; x < 14; x += 3) D.px(x, 3, '#ffffff');
  D.rect(7, 10, 2, 3, C.k); doorAt(D, 7, 18, 4);
  D.vline(12, 0, 3, C.wood[1]); D.rect(13, 0, 3, 2, C.red[2]); D.px(15, 1, C.red[1]);
};
B.graveyard = (D, f, o) => {
  D.rect(1, 21, 14, 1, C.wood[1]); for (let x = 1; x < 16; x += 2) D.vline(x, 19, 21, C.wood[2]);
  const stone = (X, Y, cross) => { if (cross) { D.rect(X + 1, Y - 2, 1, 6, C.k); D.rect(X, Y, 3, 1, C.k); D.px(X + 1, Y - 1, C.stone[3]); } else { D.rect(X, Y, 4, 5, C.k); D.rect(X + 1, Y + 1, 2, 3, C.stone[2]); D.px(X + 1, Y + 1, C.stone[3]); D.shadow(X + 2, Y + 5, 2, 1); } };
  stone(2, 11, 0); stone(9, 13, 0); stone(6, 9, 1); stone(12, 9, 1);
  D.rect(3, 17, 3, 1, C.dirt[1]); D.rect(10, 19, 3, 1, C.dirt[1]);
  D.px(5, 16, '#f29ab8'); D.px(12, 18, '#f7d04e');
};
B.granary = (D, f, o) => {
  groundShadow(D, 8, 22, 7);
  // silo redondo
  D.rect(3, 10, 10, 12, C.k); D.rect(4, 10, 8, 11, C.wall[2]); D.rect(4, 10, 2, 11, C.wall[3]); D.rect(10, 10, 2, 11, C.wall[1]);
  for (let y = 12; y < 21; y += 3) D.hline(4, 11, y, C.wall[1]);
  for (let j = 0; j < 6; j++) { const half = 1 + j; D.rect(8 - half - 1, 4 + j, half * 2 + 2, 1, C.k); D.rect(8 - half, 4 + j, half * 2, 1, j < 2 ? C.red[3] : C.red[2]); D.px(8 + half - 1, 4 + j, C.red[1]); }
  if (o.winter) D.rect(6, 5, 4, 2, '#ffffff');
  doorAt(D, 7, 17, 4); D.rect(13, 18, 3, 4, C.k); D.rect(14, 19, 1, 2, C.thatch[2]);
};
B.library = (D, f, o) => {
  groundShadow(D, 8, 22, 8);
  wallBox(D, 1, 12, 14, 10, C.plaster, { stoneBase: true });
  gableRoof(D, 0, 5, 16, 7, C.slate, o.winter);
  // columnas y frontón
  [2, 5, 10, 13].forEach(X => { D.vline(X, 13, 19, C.plaster[3]); D.vline(X + 1, 13, 19, C.plaster[1]); });
  doorAt(D, 7, 17, 4, C.wood); windowAt(D, 7, 13, 2, 2);
  D.rect(6, 7, 4, 3, C.k); D.rect(7, 8, 2, 1, C.white);
};
/* nuevos edificios */
B.bakery = (D, f, o) => {
  groundShadow(D, 8, 22, 7);
  wallBox(D, 1, 14, 14, 8, C.wall, { timber: 1 });
  gableRoof(D, 0, 8, 16, 6, C.red, o.winter);
  chimney(D, 12, 5, f);
  // horno de barro
  D.disc(4, 18, 3, C.k); D.disc(4, 18, 2, C.dirt[3]); D.rect(3, 19, 3, 2, C.k); D.px(4, 19, C.glow[1 + f]);
  doorAt(D, 8, 18, 3); D.rect(11, 15, 3, 2, C.k); D.rect(12, 15, 1, 1, C.thatch[3]);
};
B.sawmill = (D, f, o) => {
  groundShadow(D, 8, 22, 8);
  // galpón abierto
  D.rect(1, 13, 14, 1, C.k); D.vline(1, 13, 21, C.wood[1]); D.vline(14, 13, 21, C.wood[1]); D.vline(8, 13, 21, C.wood[1]);
  gableRoof(D, 0, 8, 16, 5, C.thatch, o.winter);
  // sierra y tronco
  D.rect(3, 18, 9, 2, C.k); D.rect(3, 18, 9, 1, C.wood[3]); D.px(3, 19, C.wood[2]);
  D.disc(10, 16, 2, C.k); D.disc(10, 16, 1, C.stone[3]); D.px(10 + (f ? 1 : -1), 16, C.stone[1]);
  // tablas
  D.rect(12, 19, 4, 3, C.k); D.hline(12, 15, 19, C.wood[3]); D.hline(12, 15, 20, C.wood[2]);
};
B.smithy = (D, f, o) => {
  groundShadow(D, 8, 22, 8);
  wallBox(D, 1, 14, 14, 8, C.stone, {});
  gableRoof(D, 0, 8, 16, 6, C.slate, o.winter);
  chimney(D, 2, 5, f);
  // fragua encendida y yunque
  D.rect(9, 16, 5, 4, C.k); D.rect(10, 17, 3, 2, f ? C.glow[2] : C.glow[1]); D.px(11, 17, '#ff6a3a');
  D.rect(3, 19, 4, 1, C.k); D.rect(4, 18, 3, 1, C.stone[1]); D.rect(4, 20, 2, 2, C.k);
  doorAt(D, 4, 15, 2);
};
B.barracks = (D, f, o) => {
  groundShadow(D, 8, 22, 8);
  wallBox(D, 1, 13, 14, 9, C.wood, { timber: 2 });
  gableRoof(D, 0, 7, 16, 6, C.red, o.winter);
  doorAt(D, 6, 18, 3);
  // escudos y estandarte
  [2, 11].forEach(X => { D.rect(X, 15, 3, 3, C.k); D.px(X + 1, 16, C.gold[2]); });
  D.vline(14, 1, 8, C.wood[1]); D.rect(10, 1, 4, 4, C.k); D.rect(11, 2, 3, 2, C.red[2]); D.px(12, 2, C.gold[2]);
  // lanzas
  D.vline(0, 12, 21, C.wood[2]); D.px(0, 11, C.stone[3]);
};
B.wall = (D, f, o) => {
  const [s0, s1, s2, s3] = C.stone;
  D.rect(0, 12, 16, 10, C.k); D.rect(0, 13, 16, 8, s2); D.rect(0, 13, 16, 1, s3); D.rect(0, 19, 16, 2, s1);
  for (let y = 15; y < 20; y += 2) for (let x = (y % 4 ? 0 : 2); x < 16; x += 4) D.px(x, y, s1);
  for (let x = 0; x < 16; x += 4) { D.rect(x, 9, 3, 4, C.k); D.rect(x + 1, 10, 1, 2, s3); }
  if (o.winter) for (let x = 0; x < 16; x += 4) D.px(x + 1, 9, '#ffffff');
};
CM.BLD_ANIM = { camp: 1, windmill: 1, watermill: 1, lighthouse: 1, dock: 1, house: 1, tavern: 1, bakery: 1, smithy: 1, sawmill: 1, barracks: 0 };

/* =================== elementos del mapa (16×24) =================== */
const F = {};
const cow = (D, X, Y, f) => { D.shadow(X + 4, Y + 6, 4, 1); D.map(X, Y, ['k.....kk.', 'kwkkkkwbk', 'kwwbwwwwk', 'kwwwwbwk.', '.k.k.k.k.'].map(r => r), { w: C.white, b: C.black, k: C.k }); if (f) D.px(X + 1, Y + 1, '#f29ab8'); };
F.cows = (D, f) => { cow(D, 1, 12, f); cow(D, 7, 17, 0); };
const hen = (D, X, Y, f) => { D.map(X, Y + (f ? 1 : 0), ['.r..', 'kwwk', 'kwwwk', '.oo.'], { r: '#e04a3a', w: C.white, k: C.k, o: C.glow[1] }); };
F.chickens = (D, f) => { hen(D, 2, 12, f); hen(D, 9, 14, 1 - f); hen(D, 5, 18, f); };
F.deer = (D, f) => { D.shadow(9, 21, 4, 1); D.map(6, 12 + f, ['k.k.....', '.kk.....', '.kbk.kk.', '..kbbbbk', '..kbBbbk', '..k.k.k.'], { k: C.k, b: C.wood[3], B: C.white }); };
F.fish = (D, f) => { const fi = (X, Y) => D.map(X, Y, f ? ['.qq.', 'qwwq', '.qq.'] : ['q..q', '.ww.', 'q..q'], { q: C.water[4], w: C.water[0] }); fi(2, 12); fi(9, 17); };
F.ore = (D, f) => { const cr = (X, Y, c) => { D.map(X, Y, ['.k.', 'kak', 'kbk', 'kbk', '.k.'], { k: C.k, a: c[3], b: c[2] }); }; cr(8, 15, C.purple); cr(11, 16, C.blue); cr(10, 13, C.purple); D.px(9, 14 + f, '#ffffff'); };
F.chest = (D, f) => {
  D.shadow(8, 21, 5, 1);
  D.map(3, 13, ['.kkkkkkkkk.', 'kbbbbbbbbbk', 'kBBBBBBBBBk', 'kkkkkGkkkkk', 'kbbbbGbbbbk', 'kbbbbbbbbbk', 'kBBBBBBBBBk', '.kkkkkkkkk.'], { k: C.k, b: C.wood[2], B: C.wood[1], G: C.gold[2] });
  D.vline(4, 14, 19, C.gold[1]); D.vline(12, 14, 19, C.gold[1]);
  D.px(2 + f, 11, C.gold[3]); D.px(13, 12 - f, C.gold[3]);
};
F.ruins = (D, f) => {
  const [s0, s1, s2, s3] = C.stone;
  D.rect(1, 11, 4, 11, C.k); D.rect(2, 12, 2, 9, s2); D.px(2, 12, s3);
  D.rect(11, 14, 4, 8, C.k); D.rect(12, 15, 2, 6, s2); D.px(12, 15, s3);
  D.rect(1, 10, 6, 2, C.k); D.rect(2, 10, 4, 1, s2);
  D.rect(6, 19, 5, 3, C.k); D.rect(7, 20, 3, 1, s1);
  D.px(3, 15, C.leaf[3]); D.px(13, 18, C.leaf[3]); D.px(2, 17, C.leaf[2]);
};
F.settlers = (D, f) => {
  D.shadow(8, 21, 7, 1);
  // carreta con lona
  D.rect(2, 12, 11, 6, C.k); D.rect(3, 12, 9, 5, C.white); D.rect(3, 16, 9, 1, C.plaster[1]); D.rect(3, 12, 9, 1, C.plaster[3]);
  D.rect(1, 17, 14, 2, C.k); D.rect(2, 17, 12, 1, C.wood[2]);
  D.disc(4, 20, 1, C.k); D.disc(11, 20, 1, C.k); D.px(4, 20, C.wood[3]); D.px(11, 20, C.wood[3]);
  // viajero
  D.map(13, 13 + f, ['.k.', 'kak', '.r.', 'krk', '.k.'], { k: C.k, a: C.skin[1], r: C.blue[2] });
};
F.village = (D, f) => {
  const hut = (X, Y) => { D.shadow(X + 3, Y + 7, 3, 1); for (let j = 0; j < 4; j++) { const h = j + 1; D.rect(X + 3 - h, Y + j, h * 2, 1, C.k); D.rect(X + 4 - h, Y + j, h * 2 - 2, 1, j < 2 ? C.thatch[3] : C.thatch[2]); } D.rect(X, Y + 4, 6, 3, C.k); D.rect(X + 1, Y + 4, 4, 2, C.wall[2]); D.px(X + 2, Y + 5, C.wood[0]); };
  hut(1, 10); hut(9, 14);
  D.rect(12, 9, 1, 3, C.wood[1]); D.px(12, 8 - f, C.glow[1]);
};
const wolf = (D, X, Y, f) => { D.shadow(X + 4, Y + 5, 4, 1); D.map(X, Y + (f ? 0 : 1), ['k.k.....', 'kgk.....', 'kgEkkkk.', '.kgggggk', '..k.k.kk'], { k: C.k, g: C.stone[2], E: '#e04a3a' }); };
F.wolves = (D, f) => { wolf(D, 1, 12, f); wolf(D, 7, 17, 1 - f); };
F.bandits = (D, f) => {
  D.shadow(7, 21, 7, 1);
  for (let j = 0; j < 8; j++) { const half = Math.round(j * 0.9) + 1; D.rect(7 - half - 1, 12 + j, half * 2 + 3, 1, C.k); D.rect(7 - half, 12 + j, half, 1, C.slate[3]); D.rect(7, 12 + j, half + 1, 1, C.slate[1]); }
  D.rect(6, 16, 3, 4, C.K); D.vline(7, 9, 12, C.wood[1]); D.rect(8, 9, 3, 2, C.k);
  D.vline(13, 13, 21, C.wood[1]); D.px(13, 12, C.stone[3]);
  D.px(14, 20, C.glow[1 + f]); D.px(15, 20, C.glow[1]);
};
F.obelisk = (D, f) => {
  const [p0, p1, p2, p3] = C.purple;
  D.shadow(8, 22, 4, 1);
  D.rect(5, 6, 6, 16, C.k); D.rect(6, 7, 4, 14, p1); D.rect(6, 7, 1, 14, p2); D.rect(9, 7, 1, 14, p0);
  D.rect(6, 5, 4, 1, C.k); D.rect(7, 4, 2, 1, C.k);
  for (let y = 9; y < 20; y += 3) D.px(7 + (y % 2), y, f ? p3 : p2);
  if (f) { D.px(4, 8, p3); D.px(11, 12, p3); }
  D.rect(4, 21, 8, 1, C.k);
};
F.stump = (D, f) => { const s = (X, Y) => { D.map(X, Y, ['kkkk', 'keek', 'kddk', '.kk.'], { k: C.k, e: C.wood[3], d: C.wood[1] }); }; s(2, 13); s(10, 15); s(6, 18); };
CM.FEAT_ANIM = { fish: 1, obelisk: 1, chest: 1, cows: 1, chickens: 1, deer: 1, wolves: 1, settlers: 1, village: 1, bandits: 1, ore: 1 };

/* =================== API =================== */
CM.buildSprite = (id, frame, opts = {}) => CM.sprite(`b2:${id}:${CM.BLD_ANIM[id] ? frame : 0}:${opts.winter ? 1 : 0}:${opts.lvl || 1}:${opts.crop || ''}`, () => mk(16, 24, D => (B[id] || B.house)(D, CM.BLD_ANIM[id] ? frame : 0, opts)));
CM.farmSprite = (crop, winter) => CM.buildSprite('farm', 0, { crop, winter });
CM.featSprite = (id, frame) => CM.sprite(`x2:${id}:${CM.FEAT_ANIM[id] ? frame : 0}`, () => mk(16, 24, D => F[id](D, CM.FEAT_ANIM[id] ? frame : 0)));
CM.scaffold = () => CM.sprite('scaffold2', () => mk(16, 24, D => {
  groundShadow(D, 8, 22, 7);
  D.rect(2, 16, 12, 6, C.k); D.rect(3, 17, 10, 4, C.dirt[3]); for (let x = 3; x < 13; x += 2) D.px(x, 18, C.dirt[2]);
  [2, 7, 13].forEach(X => D.vline(X, 9, 21, C.wood[2]));
  D.hline(2, 13, 9, C.wood[1]); D.hline(2, 13, 14, C.wood[1]);
  for (let k = 0; k < 5; k++) D.px(3 + k, 10 + k, C.wood[1]);
  D.rect(9, 12, 3, 2, C.stone[3]); D.px(9, 12, C.k);
}));
/* aldeanos que caminan */
CM.villager = (n, frame) => CM.sprite(`vil:${n % 6}:${frame}`, () => mk(4, 7, D => {
  const shirts = [C.blue[2], C.red[2], C.leaf[2], C.gold[1], C.purple[2], C.wall[1]];
  const hair = [C.wood[0], C.gold[1], C.k, C.wood[2], C.k, C.red[1]];
  D.rect(1, 0, 2, 1, hair[n % 6]); D.rect(1, 1, 2, 2, C.skin[1]); D.px(1, 1, hair[n % 6]);
  D.rect(0, 3, 4, 2, shirts[n % 6]); D.px(0, 3, C.k); D.px(3, 3, C.k);
  if (frame) { D.px(1, 5, C.k); D.px(2, 6, C.k); D.px(1, 6, C.wood[0]); } else { D.px(2, 5, C.k); D.px(1, 6, C.k); D.px(2, 6, C.wood[0]); }
}));

/* ---------- íconos (8×8) ---------- */
const ICONS = {
  food: ['....kk..', '...kgk..', '.kkkkkk.', 'krmrrrRk', 'krrrrrRk', 'krrrrRRk', '.kRRRRk.', '..kkkk..'],
  gold: ['..kkkk..', '.kyyyqk.', 'kyyYyyqk', 'kyYkYyyk', 'kyyYyyyk', 'kYyyyyYk', '.kYYYYk.', '..kkkk..'],
  faith: ['...k....', '..kqk...', '..kqk...', '.kqyqk..', '.kyoyk..', '..kok...', '.kmmmk..', '.kkkkk..'],
  prod: ['kkkk....', 'kIIIk...', 'kIIIkk..', '.kkkbk..', '....kbk.', '.....kbk', '......kk', '........'],
  people: ['..kkk...', '.kcCCk..', '.kcCCk..', '..kkk...', '.kuuuk..', 'kuuUUuk.', 'kuUUUuk.', '.kk.kk..'],
  tp: ['.kkkkk..', 'kmmmmMk.', 'kmkkmMk.', 'kmmmmMk.', 'kmkkkMk.', 'kmmmmMk.', '.kkkkk..', '........'],
  crown: ['........', 'k..k..k.', 'kk.k.kk.', 'kykykyk.', 'kyyyyyk.', 'kyqyqyk.', 'kkkkkkk.', '........'],
  day: ['...q....', '.q.y.q..', '..yyy...', 'qyyyyyq.', '..yyy...', '.q.y.q..', '...q....', '........'],
  clear: ['...q....', '.q.y.q..', '..yyy...', 'qyyyyyq.', '..yyy...', '.q.y.q..', '...q....', '........'],
  rain: ['..kkk...', '.kmmmk..', 'kmmmmmk.', 'kkkkkkk.', '.w.w.w..', 'w.w.w...', '.w.w.w..', '........'],
  drought: ['.o..o...', '..oo....', 'oooooo..', '..oo....', '.o..o...', 'DDDDDDD.', 'D.D.D.D.', '........'],
  snow: ['...n....', '.n.n.n..', '..nnn...', 'nnnnnnn.', '..nnn...', '.n.n.n..', '...n....', '........'],
  bread: ['........', '..kkkk..', '.kaaaAk.', 'kaqaqaAk', 'kaaaaaAk', 'kAAAAAAk', '.kkkkkk.', '........'],
  tools: ['.kkk..kk', 'kIIIkkIk', 'kIkkkIk.', '.kbkkk..', '..kbk...', '..kkbk..', '.kk.kbk.', '.k...kk.'],
  mood: ['..kkkk..', '.kyyyyk.', 'kykyykyk', 'kyyyyyyk', 'kykyykyk', 'kyykkyyk', '.kyyyyk.', '..kkkk..'],
  moodbad: ['..kkkk..', '.koooOk.', 'kokookOk', 'kooooOOk', 'kookkoOk', 'kokooOkk', '.kOOOOk.', '..kkkk..'],
  book: ['kkkkkkk.', 'krrrrrRk', 'krmmmmRk', 'krrrrrRk', 'krmmmRRk', 'krrrrrRk', 'kkkkkkkk', '........'],
  sword: ['......kk', '.....kIk', '....kIk.', 'k..kIk..', 'kkkIk...', '.kbk....', 'kbkk....', 'kk......'],
  storm: ['..kkk...', '.kSSSk..', 'kSSSSSk.', 'kkkkkkk.', '..qq....', '.qq.....', '..q.....', '........'],
  explore: ['..kkk...', '.kmmMk..', 'kmkkkMk.', 'kmk.kMk.', 'kmkkkMk.', '.kmmkk..', '...kbbk.', '....kk..'],
  build: ['.kkk....', 'kIIIk...', 'kIkIk...', '.kbk....', '..kbk...', '...kbk..', '....kk..', '........'],
};

CM.icon = function (k, scale) {
  return CM.sprite('i:' + k + ':' + scale, () => {
    const c = document.createElement('canvas'); c.width = c.height = 8 * scale;
    const x = c.getContext('2d');
    (ICONS[k] || ICONS.day).forEach((row, j) => { for (let i = 0; i < 8; i++) { const ch = row[i]; if (ch && ch !== '.') { x.fillStyle = P[ch]; x.fillRect(i * scale, j * scale, scale, scale); } } });
    return c;
  });
};
CM.iconURL = (k, scale = 3) => CM.sprite('u:' + k + scale, () => CM.icon(k, scale).toDataURL());
/* imagen para tarjetas: objeto sobre su casilla, 16×24 escalado */
CM.spriteURL = function (kind, id, scale = 3) {
  return CM.sprite('su2:' + kind + id + scale, () => {
    const c = document.createElement('canvas'); c.width = 16 * scale; c.height = 24 * scale;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    const ground = id === 'dock' || id === 'fish' ? 'water' : 'grass';
    x.drawImage(CM.tileSprite(ground, 3, false, 0), 0, 8 * scale, 16 * scale, 16 * scale);
    if (id === 'mine' || id === 'ore') x.drawImage(CM.mountainSprite(false), 0, 0, 16 * scale, 24 * scale);
    const src = kind === 'b' ? CM.buildSprite(id, 0) : CM.featSprite(id, 0);
    x.drawImage(src, 0, 0, 16 * scale, 24 * scale);
    return c.toDataURL();
  });
};
})();

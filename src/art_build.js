/* COMARCA — arte v3: edificios (32×48) */
'use strict';
(function () {
const CM = window.CM, C = CM.C, H = CM.hash, B = CM.B3;
const { wall, roof, win, door, chimney, shadowBase, fence, barrel, crate, flowers } = CM.ART_PARTS;
/* anclas para humo y luces nocturnas (en píxeles de arte) */
CM.SMOKE = { house1: [[23, 12]], house2: [[25, 4]], house3: [[6, 1], [27, 1]], camp: [[26, 34]], tavern: [[7, 4]], bakery: [[21, 12]], smithy: [[6, 8]] };
CM.LIGHTS = {
  camp: [[26, 39]], house1: [[20, 36]], house2: [[7, 37], [25, 37], [8, 28], [24, 28]], house3: [[5, 28], [26, 28], [5, 37], [26, 37], [16, 26]],
  wood: [[16, 35]], mine: [[11, 26]], chapel: [[9, 31], [25, 13]], tavern: [[5, 29], [26, 29], [5, 38], [26, 38]], windmill: [[16, 30]], watermill: [[14, 33]],
  dock: [[24, 28]], stable: [[24, 30]], lighthouse: [[16, 8]], tower: [[16, 20]], library: [[9, 33], [23, 33]], bakery: [[10, 35], [27, 40]], smithy: [[24, 36]], barracks: [[8, 33], [24, 33]], granary: [], market: [[8, 34], [23, 34]],
};

B.camp = (D, f, o) => {
  shadowBase(D, 14, 44, 14);
  // carpa a rayas
  const apex = 18;
  for (let j = 0; j <= 22; j++) { const half = Math.round(j * 0.62) + 1, yy = apex + j, cx = 12; D.rect(cx - half - 1, yy, half * 2 + 3, 1, C.k); for (let i = -half; i <= half; i++) { const stripe = Math.floor((i + 40) / 3) % 2; D.px(cx + i, yy, i < 0 ? (stripe ? C.plaster[4] : C.red[4]) : (stripe ? C.plaster[2] : C.red[3])); } }
  for (let j = 10; j <= 22; j++) { const half = Math.round((j - 10) * 0.35); D.rect(12 - half, apex + j, half * 2 + 1, 1, '#2b1d2a'); }
  D.vline(12, 12, 18, C.wood[2]); D.rect(13, 12, 5, 3, C.k); D.rect(13, 12, 4, 2, C.gold[3]);
  if (o.se === 3) { D.rect(10, 19, 4, 1, '#fff'); D.rect(8, 22, 3, 1, '#fff'); D.rect(14, 23, 3, 1, '#fff'); }
  // fogata
  D.shadow(26, 43, 5, 1);
  [[22, 42], [24, 43], [27, 43], [29, 42]].forEach(([a, b]) => { D.rect(a, b, 2, 1, C.stone[2]); D.px(a, b, C.stone[4]); });
  D.line(23, 42, 29, 40, C.wood[2]); D.line(23, 40, 29, 42, C.wood[3]);
  const fl = f ? [[25, 39], [26, 37], [27, 38], [26, 35]] : [[25, 38], [26, 36], [27, 39], [27, 36]];
  fl.forEach(([a, b], n) => D.px(a, b, [C.glow[2], C.glow[3], '#e85a3a', C.glow[4]][n]));
  D.rect(25, 39, 3, 1, C.glow[1]);
  // tronco para sentarse y barril
  D.rect(17, 43, 6, 3, C.k); D.rect(18, 43, 4, 2, C.log[3]); D.px(18, 44, C.log[4]);
  barrel(D, 1, 37);
};
B.house = (D, f, o) => {
  const lvl = o.lvl || 1, se = o.se;
  if (lvl === 1) {
    shadowBase(D, 16, 45, 14);
    wall(D, 4, 30, 24, 15, 'plaster', { timber: 1 });
    roof(D, 2, 17, 28, 13, 'thatch', se, { slope: 0.55 });
    chimney(D, 21, 13, 7);
    door(D, 8, 36, 5, 8);
    win(D, 18, 34, 5, 5, { shutters: C.green[2], box: '#f29ab8' });
    if (se !== 3) { flowers(D, 1, 44, '#f7d04e'); }
  } else if (lvl === 2) {
    shadowBase(D, 16, 45, 15);
    wall(D, 3, 24, 26, 21, 'plaster', { timber: 2, base: true });
    roof(D, 1, 9, 30, 15, 'red', se, { slope: 0.5 });
    chimney(D, 23, 5, 7);
    door(D, 13, 35, 6, 9, { arch: 1 });
    win(D, 5, 35, 4, 5, { box: '#f29ab8' }); win(D, 23, 35, 4, 5, { box: '#f7d04e' });
    win(D, 6, 26, 4, 4, { shutters: C.blue[3] }); win(D, 22, 26, 4, 4, { shutters: C.blue[3] });
  } else {
    shadowBase(D, 16, 45, 16);
    wall(D, 1, 22, 30, 23, 'stone', { base: true });
    roof(D, 0, 6, 32, 16, 'blue', se, { slope: 0.42 });
    chimney(D, 4, 2, 7); chimney(D, 25, 2, 7);
    D.rect(1, 22, 30, 1, C.gold[3]);
    door(D, 13, 34, 7, 10, { arch: 1, pal: C.red });
    win(D, 3, 26, 4, 5, { shutters: C.green[2] }); win(D, 25, 26, 4, 5, { shutters: C.green[2] }); win(D, 3, 35, 4, 5, { box: '#f29ab8' }); win(D, 25, 35, 4, 5, { box: '#f29ab8' }); win(D, 14, 25, 4, 4, { arch: 1 });
    if (se !== 3) { D.ell(9, 45, 3, 1, C.green[2]); D.ell(23, 45, 3, 1, C.green[2]); D.px(8, 44, C.green[4]); D.px(22, 44, C.green[4]); }
  }
};
const CROP = {
  wheat: (D, x, y, se) => { D.vline(x, y - 3, y, C.thatch[2]); D.rect(x - 1, y - 5, 2, 2, C.thatch[4]); D.px(x, y - 5, C.thatch[5]); },
  straw: (D, x, y) => { D.ell(x, y - 1, 2, 2, C.green[3]); D.px(x - 1, y - 2, C.green[4]); D.px(x + 1, y - 1, '#e8363a'); D.px(x - 1, y, '#e8363a'); },
  corn: (D, x, y) => { D.vline(x, y - 6, y, C.green[2]); D.px(x - 1, y - 4, C.green[3]); D.px(x + 1, y - 2, C.green[3]); D.rect(x + 1, y - 5, 1, 2, C.gold[3]); },
  pumpkin: (D, x, y) => { D.px(x - 2, y - 3, C.green[3]); D.ell(x, y - 1, 2, 1, '#e07a22'); D.px(x, y - 1, '#b85a18'); D.px(x - 1, y - 2, '#f2a040'); D.px(x, y - 3, C.green[1]); },
  turnip: (D, x, y) => { D.rect(x - 1, y - 1, 3, 2, '#c87ab8'); D.px(x, y - 1, '#f0d6ea'); D.px(x - 1, y - 3, C.green[3]); D.px(x + 1, y - 3, C.green[3]); D.px(x, y - 2, C.green[2]); },
  flax: (D, x, y) => { D.vline(x, y - 3, y, C.green[2]); D.px(x, y - 4, C.blue[4]); D.px(x - 1, y - 4, C.blue[5]); D.px(x + 1, y - 2, C.blue[4]); },
  hops: (D, x, y) => { D.px(x, y - 2, C.green[4]); D.px(x, y - 1, C.green[3]); D.px(x - 1, y - 3, C.green[3]); },
  dead: (D, x, y) => { D.px(x, y - 1, C.wood[3]); D.px(x - 1, y - 2, C.wood[2]); },
};
B.farm = (D, f, o) => {
  const crop = o.crop || 'wheat', snowy = o.se === 3 && crop !== 'turnip';
  D.rect(1, 18, 30, 28, C.k);
  D.rect(2, 19, 28, 26, snowy ? C.snow[3] : C.dirt[3]);
  for (let r = 0; r < 5; r++) {
    const y = 23 + r * 5;
    D.hline(2, 29, y + 1, snowy ? C.snow[2] : C.dirt[2]); D.hline(2, 29, y + 2, snowy ? C.snow[4] : C.dirt[4]);
    if (snowy) continue;
    for (let c = 0; c < 7; c++) CROP[crop](D, 4 + c * 4 + (r % 2), y, o.se);
  }
  if (crop === 'hops') for (let x = 4; x < 30; x += 8) { D.vline(x, 15, 44, C.wood[2]); D.line(x, 16, x + 8, 22, C.green[2]); }
  // cerco
  for (let x = 1; x <= 30; x += 29) { D.rect(x, 15, 2, 31, C.k); D.vline(x, 15, 44, C.wood[3]); }
  D.hline(1, 30, 17, C.wood[3]); D.hline(1, 30, 18, C.wood[1]);
  // espantapájaros
  D.vline(25, 6, 18, C.wood[1]); D.hline(21, 29, 10, C.wood[2]);
  D.rect(23, 9, 5, 6, C.k); D.rect(24, 9, 3, 5, C.red[3]); D.px(24, 11, C.red[2]);
  D.rect(23, 3, 5, 6, C.k); D.rect(24, 4, 3, 4, C.thatch[4]); D.px(24, 5, C.k); D.px(26, 5, C.k); D.rect(22, 3, 7, 1, C.thatch[2]);
  if (snowy) D.rect(22, 2, 7, 1, '#fff');
};
B.wood = (D, f, o) => {
  shadowBase(D, 15, 45, 15);
  wall(D, 2, 29, 20, 16, 'log');
  roof(D, 0, 18, 24, 11, 'slate', o.se);
  door(D, 5, 37, 5, 7); win(D, 14, 33, 4, 4);
  // leña apilada
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3 - (r === 2 ? 1 : 0); c++) { const X = 23 + c * 3 + (r === 2 ? 1 : 0), Y = 41 - r * 3; D.disc(X, Y, 1, C.k); D.px(X, Y, C.log[4]); D.px(X + 1, Y, C.log[3]); }
  // tocón con hacha
  D.rect(24, 29, 6, 4, C.k); D.rect(25, 29, 4, 3, C.log[3]); D.hline(25, 28, 29, C.log[4]);
  D.line(28, 24, 26, 28, C.wood[3]); D.rect(27, 23, 3, 2, C.stone[4]); D.px(29, 24, C.stone[2]);
  for (let k = 0; k < 4; k++) D.px(23 + k * 2, 34 + (k % 2), C.thatch[4]);
};
B.mine = (D, f, o) => {
  const s = C.stone;
  D.shadow(16, 45, 15, 2);
  for (let j = 0; j < 32; j++) { const half = Math.min(15, Math.round(6 + j * 0.6)); D.rect(16 - half - 1, 13 + j, half * 2 + 3, 1, C.k); D.rect(16 - half, 13 + j, half, 1, s[3]); D.rect(16, 13 + j, half + 1, 1, s[2]); D.px(16 - half, 13 + j, s[4]); }
  if (o.se === 3) for (let j = 0; j < 4; j++) { const half = Math.round(6 + j * 0.6); D.rect(16 - half, 13 + j, half * 2 + 1, 1, '#fff'); }
  for (let k = 0; k < 10; k++) D.px(3 + Math.floor(H(k, 1) * 26), 18 + Math.floor(H(k, 2) * 24), k % 2 ? s[1] : s[4]);
  // boca de la mina
  D.rect(9, 25, 14, 20, C.k); D.rect(10, 27, 12, 18, '#140e1c'); D.rect(10, 27, 12, 3, '#22182c');
  D.rect(8, 23, 16, 3, C.k); D.rect(9, 24, 14, 1, C.wood[4]); D.rect(9, 25, 14, 1, C.wood[2]);
  D.rect(9, 25, 2, 20, C.wood[3]); D.rect(21, 25, 2, 20, C.wood[2]);
  // rieles
  for (let y = 36; y < 46; y += 2) D.hline(12, 20, y, C.wood[2]); D.vline(13, 34, 46, C.stone[3]); D.vline(19, 34, 46, C.stone[3]);
  // farol y vagoneta
  D.rect(11, 26, 2, 3, C.k); D.px(11, 27, C.glow[3]);
  D.rect(17, 38, 9, 6, C.k); D.rect(18, 39, 7, 3, C.stone[1]); D.px(19, 38, C.gold[3]); D.px(21, 37, C.purple[4]); D.px(23, 38, C.gold[3]); D.disc(19, 45, 1, C.k); D.disc(24, 45, 1, C.k);
};
B.chapel = (D, f, o) => {
  shadowBase(D, 15, 45, 15);
  wall(D, 2, 27, 22, 18, 'white', { base: true });
  roof(D, 0, 17, 26, 10, 'blue', o.se);
  // campanario
  wall(D, 19, 8, 11, 37, 'stone');
  D.rect(22, 11, 5, 6, C.k); D.rect(23, 12, 3, 5, '#1e1828'); D.rect(23, 13, 3, 3, C.gold[3]); D.px(23, 13, C.gold[4]); D.px(24, 16, C.gold[1]);
  for (let j = 0; j < 7; j++) { const half = Math.round(j * 0.85); D.rect(24 - half - 1, 1 + j, half * 2 + 3, 1, C.k); D.rect(24 - half, 1 + j, half * 2 + 1, 1, j < 3 ? C.blue[4] : C.blue[3]); }
  if (o.se === 3) D.rect(22, 4, 5, 2, '#fff');
  D.vline(24, -1, 1, C.gold[3]); D.hline(23, 25, 0, C.gold[3]);
  // rosetón y puerta
  D.disc(9, 31, 3, C.k); D.disc(9, 31, 2, C.red[4]); D.px(9, 31, C.gold[4]); D.px(8, 30, C.blue[5]); D.px(10, 32, C.blue[4]);
  door(D, 8, 37, 6, 8, { arch: 1, pal: C.wood });
  win(D, 24, 22, 3, 5, { arch: 1 });
};
B.market = (D, f, o) => {
  shadowBase(D, 16, 45, 15);
  const stall = (X, col, goods) => {
    D.rect(X, 25, 15, 1, C.k);
    for (let i = 0; i < 15; i++) { const c = Math.floor(i / 2) % 2 ? col[3] : C.plaster[4]; D.vline(X + i, 26, 30, c); D.px(X + i, 26, Math.floor(i / 2) % 2 ? col[4] : '#fff'); }
    for (let i = 0; i < 15; i += 3) { D.rect(X + i, 31, 3, 1, C.k); D.px(X + i + 1, 31, Math.floor(i / 2) % 2 ? col[2] : C.plaster[2]); }
    if (o.se === 3) D.rect(X, 25, 15, 1, '#fff');
    D.vline(X + 1, 32, 44, C.wood[2]); D.vline(X + 13, 32, 44, C.wood[2]);
    D.rect(X, 37, 15, 7, C.k); D.rect(X + 1, 38, 13, 5, C.wood[4]); D.hline(X + 1, X + 13, 38, C.wood[5]); D.hline(X + 1, X + 13, 42, C.wood[2]);
    goods.forEach((g, n) => { D.px(X + 2 + n * 2, 36, g); D.px(X + 3 + n * 2, 36, g); D.px(X + 2 + n * 2, 35, g); });
  };
  stall(0, C.red, ['#e8363a', '#f5d55a', '#8acb3a', '#f08a2a', '#e8363a', '#f5d55a']);
  stall(17, C.blue, ['#c4a0ff', '#f5d55a', '#7a8fe6', '#e46a4c', '#f8f2e4', '#c4a0ff']);
  // sacos
  D.ell(15, 44, 2, 2, C.k); D.ell(15, 44, 1, 1, C.thatch[4]); D.rect(14, 41, 3, 1, C.thatch[2]);
};
B.tavern = (D, f, o) => {
  shadowBase(D, 16, 45, 16);
  wall(D, 1, 24, 30, 21, 'plaster', { timber: 2, base: true });
  roof(D, 0, 9, 32, 15, 'red', o.se, { slope: 0.45 });
  chimney(D, 5, 5, 6);
  door(D, 13, 35, 6, 9, { arch: 1 });
  win(D, 3, 27, 5, 4, { lit: 1 }); win(D, 24, 27, 5, 4, { lit: 1 }); win(D, 3, 36, 5, 4, { lit: 1, box: '#f7d04e' }); win(D, 24, 36, 5, 4, { lit: 1, box: '#f29ab8' });
  // cartel con jarra
  D.hline(26, 31, 21, C.wood[1]); D.vline(31, 19, 22, C.wood[1]);
  D.rect(26, 22, 6, 6, C.k); D.rect(27, 23, 4, 4, C.wood[4]); D.rect(28, 24, 2, 2, C.gold[3]); D.px(30, 24, C.gold[2]); D.px(28, 24, '#fff');
  barrel(D, 26, 40);
};
B.windmill = (D, f, o) => {
  shadowBase(D, 16, 45, 9);
  for (let j = 0; j < 28; j++) { const half = 6 + Math.floor(j / 6), yy = 17 + j; D.rect(16 - half - 1, yy, half * 2 + 2, 1, C.k); D.rect(16 - half, yy, half * 2, 1, j > 22 ? C.stone[3] : C.wall[3]); D.px(16 - half, yy, j > 22 ? C.stone[4] : C.wall[4]); D.rect(16 + half - 3, yy, 3, 1, 'rgba(27,20,36,0.16)'); }
  for (let y = 20; y < 40; y += 4) D.hline(11, 21, y, C.wall[2]);
  roof(D, 8, 10, 16, 7, 'red', o.se, { slope: 0.7 });
  door(D, 14, 37, 5, 7); win(D, 14, 27, 4, 4, {});
  // aspas con enrejado
  const cx = 16, cy = 13;
  const arms = f ? [[1, 1], [-1, -1], [1, -1], [-1, 1]] : [[1, 0], [-1, 0], [0, 1], [0, -1]];
  arms.forEach(([dx, dy]) => {
    for (let k = 2; k <= 13; k++) { const X = cx + dx * k, Y = cy + dy * k; D.px(X, Y, C.wood[2]); }
    for (let k = 4; k <= 13; k++) {
      const X = cx + dx * k, Y = cy + dy * k;
      if (dx && dy) { D.px(X + dy, Y, C.plaster[4]); D.px(X + dy * 2, Y, k % 3 ? C.plaster[3] : C.wood[2]); D.px(X, Y - dx, C.plaster[4]); }
      else { const px = dy ? 1 : 0, py = dx ? 1 : 0; D.px(X + px, Y + py, C.plaster[4]); D.px(X + px * 2, Y + py * 2, k % 3 ? C.plaster[3] : C.wood[2]); D.px(X + px * 3, Y + py * 3, C.plaster[2]); }
    }
  });
  D.disc(cx, cy, 2, C.k); D.px(cx, cy, C.wood[4]);
};
B.watermill = (D, f, o) => {
  shadowBase(D, 12, 45, 12);
  wall(D, 1, 27, 20, 18, 'white', { timber: 2, base: true });
  roof(D, 0, 17, 22, 10, 'slate', o.se);
  door(D, 4, 36, 5, 8); win(D, 13, 31, 4, 4, {});
  // rueda de paletas
  D.disc(25, 37, 8, C.k); D.disc(25, 37, 7, C.wood[3]); D.disc(25, 37, 5, C.wood[2]); D.disc(25, 37, 4, '#2b2335'); D.disc(25, 37, 1, C.wood[4]);
  for (let a = 0; a < 8; a++) { const ang = a * Math.PI / 4 + (f ? Math.PI / 8 : 0); const x1 = Math.round(25 + Math.cos(ang) * 7), y1 = Math.round(37 + Math.sin(ang) * 7); D.line(25, 37, x1, y1, C.wood[4]); D.rect(x1 - 1, y1 - 1, 2, 2, C.wood[1]); }
  D.rect(17, 44, 15, 3, C.water[3]); D.hline(17, 31, 44, C.water[5]); D.px(20 + f * 4, 45, '#fff');
};
B.dock = (D, f, o) => {
  // bote amarrado
  const bx = 3 + f;
  D.rect(bx, 26, 17, 1, C.k); D.rect(bx + 1, 27, 15, 3, C.wood[3]); D.hline(bx + 1, bx + 15, 27, C.wood[5]); D.rect(bx + 2, 30, 13, 1, C.k); D.rect(bx + 3, 30, 11, 1, C.wood[1]);
  D.vline(bx + 8, 8, 26, C.wood[2]);
  for (let j = 0; j < 14; j++) { const w = Math.round(j * 0.5) + 1; D.rect(bx + 9, 10 + j, w, 1, j % 4 === 3 ? C.plaster[2] : C.plaster[4]); D.px(bx + 9 + w, 10 + j, C.k); }
  D.px(bx + 8, 7, C.red[4]); D.px(bx + 9, 7, C.red[3]);
  D.rect(bx, 31, 17, 1, 'rgba(255,255,255,0.4)');
  // muelle de tablas
  D.rect(0, 32, 32, 7, C.k); D.rect(0, 33, 32, 5, C.wood[4]);
  for (let x = 2; x < 32; x += 4) D.vline(x, 33, 37, C.wood[2]); D.hline(0, 31, 33, C.wood[5]);
  if (o.se === 3) D.hline(0, 31, 33, '#fff');
  [1, 12, 23, 30].forEach(X => { D.rect(X, 39, 2, 7, C.k); D.vline(X, 39, 45, C.wood[2]); D.px(X, 45, C.water[4]); });
  crate(D, 22, 28, null); barrel(D, 27, 27);
  D.ell(19, 35, 2, 1, C.thatch[3]);
};
B.stable = (D, f, o) => {
  shadowBase(D, 16, 45, 16);
  wall(D, 1, 25, 30, 20, 'red');
  roof(D, 0, 12, 32, 13, 'slate', o.se, { slope: 0.55 });
  // portón con cruz blanca
  D.rect(10, 32, 12, 13, C.k); D.rect(11, 33, 10, 12, C.red[2]); D.rect(11, 33, 10, 1, '#fff'); D.vline(11, 33, 44, '#fff'); D.vline(20, 33, 44, '#fff'); D.vline(16, 33, 44, '#fff'); D.line(11, 33, 16, 44, '#fff'); D.line(20, 33, 16, 44, '#fff');
  // pajar
  D.rect(13, 20, 6, 5, C.k); D.rect(14, 21, 4, 4, C.thatch[4]); D.px(14, 21, C.thatch[5]);
  // caballo asomado
  D.rect(24, 30, 6, 5, C.k); D.rect(25, 31, 4, 3, '#1e1828'); D.rect(25, 30, 3, 4, C.wood[3]); D.px(25, 30, C.wood[1]); D.px(26, 32, C.k); D.rect(27, 31, 2, 2, C.wood[2]);
  // fardos
  D.rect(2, 40, 7, 5, C.k); D.rect(3, 41, 5, 3, C.thatch[4]); D.hline(3, 7, 42, C.thatch[2]);
};
B.lighthouse = (D, f, o) => {
  shadowBase(D, 16, 45, 9);
  for (let j = 0; j < 32; j++) { const half = 4 + Math.floor(j / 8), yy = 13 + j; D.rect(16 - half - 1, yy, half * 2 + 2, 1, C.k); const band = Math.floor(j / 5) % 2; D.rect(16 - half, yy, half * 2, 1, band ? C.red[3] : C.plaster[4]); D.px(16 - half, yy, band ? C.red[4] : '#fff'); D.rect(16 + half - 2, yy, 2, 1, band ? C.red[2] : C.plaster[2]); }
  D.rect(10, 12, 12, 2, C.k); D.hline(11, 20, 12, C.stone[3]);
  D.rect(12, 4, 8, 8, C.k); D.rect(13, 5, 6, 6, f ? C.glow[4] : C.glow[3]); D.vline(16, 5, 10, C.wood[1]); D.px(13, 5, '#fff');
  for (let j = 0; j < 4; j++) D.rect(16 - j - 1, j, j * 2 + 3, 1, C.k), D.rect(16 - j, j, j * 2 + 1, 1, C.red[3]);
  if (o.se === 3) D.rect(14, 1, 5, 2, '#fff');
  door(D, 14, 38, 4, 6);
  win(D, 15, 25, 2, 3, {});
};
B.tower = (D, f, o) => {
  shadowBase(D, 16, 45, 11);
  wall(D, 6, 12, 20, 33, 'stone');
  for (let x = 5; x < 27; x += 4) { D.rect(x, 7, 4, 6, C.k); D.rect(x + 1, 8, 2, 4, C.stone[4]); D.px(x + 1, 8, C.stone[5]); }
  D.rect(5, 12, 22, 2, C.k);
  if (o.se === 3) for (let x = 5; x < 27; x += 4) D.rect(x + 1, 7, 2, 1, '#fff');
  D.rect(15, 18, 2, 6, C.k); D.rect(15, 28, 2, 6, C.k);
  door(D, 13, 37, 6, 8, { arch: 1 });
  // bandera
  D.vline(24, 0, 8, C.wood[2]);
  const wav = f ? [0, 1, 1, 0, 0, 1] : [1, 0, 0, 1, 1, 0];
  for (let i = 0; i < 6; i++) D.rect(25 + i, 1 + wav[i], 1, 4, i % 2 ? C.red[3] : C.red[4]);
};
B.graveyard = (D, f, o) => {
  D.rect(3, 36, 26, 4, C.dirt[3]); D.hline(3, 28, 36, C.dirt[4]);
  const stone = (X, Y) => { D.shadow(X + 3, Y + 8, 3, 1); D.rect(X, Y + 1, 6, 8, C.k); D.rect(X + 1, Y, 4, 1, C.k); D.rect(X + 1, Y + 1, 4, 7, C.stone[3]); D.px(X + 1, Y + 1, C.stone[5]); D.rect(X + 4, Y + 2, 1, 6, C.stone[2]); D.hline(X + 2, X + 3, Y + 3, C.stone[1]); if (o.se === 3) D.rect(X + 1, Y, 4, 1, '#fff'); };
  const cross = (X, Y) => { D.rect(X + 2, Y, 2, 10, C.k); D.rect(X, Y + 2, 6, 2, C.k); D.vline(X + 2, Y, Y + 9, C.wood[3]); D.hline(X, X + 5, Y + 2, C.wood[3]); };
  stone(4, 22); stone(19, 24); cross(12, 20); cross(24, 18); stone(9, 30);
  for (let x = 1; x < 32; x += 3) { D.rect(x, 39, 1, 7, C.k); D.px(x, 38, C.stone[2]); } D.hline(0, 31, 41, C.k); D.hline(0, 31, 44, C.k);
  if (o.se !== 3) { flowers(D, 7, 32, '#f29ab8'); flowers(D, 20, 34, '#f7d04e'); }
};
B.granary = (D, f, o) => {
  shadowBase(D, 15, 45, 12);
  D.rect(5, 22, 20, 23, C.k); D.rect(6, 22, 18, 22, C.wood[4]);
  for (let x = 8; x < 24; x += 3) D.vline(x, 22, 43, C.wood[3]); D.rect(6, 22, 3, 22, C.wood[5]); D.rect(20, 22, 4, 22, 'rgba(27,20,36,0.18)');
  D.hline(6, 23, 28, C.stone[2]); D.hline(6, 23, 37, C.stone[2]);
  for (let j = 0; j < 11; j++) { const half = 2 + j; D.rect(15 - half - 1, 11 + j, half * 2 + 3, 1, C.k); D.rect(15 - half, 11 + j, half * 2 + 1, 1, j < 4 ? C.red[4] : j < 8 ? C.red[3] : C.red[2]); D.px(15 + half, 11 + j, C.red[1]); }
  if (o.se === 3) D.rect(12, 12, 6, 3, '#fff');
  door(D, 13, 37, 5, 7);
  D.rect(25, 36, 6, 8, C.k); D.rect(26, 37, 4, 7, C.thatch[4]); D.hline(26, 29, 38, C.thatch[2]);
};
B.library = (D, f, o) => {
  shadowBase(D, 16, 46, 16);
  wall(D, 2, 25, 28, 18, 'white');
  for (let j = 0; j < 8; j++) { const half = Math.round(j * 1.9) + 1; D.rect(16 - half - 1, 15 + j, half * 2 + 3, 1, C.k); D.rect(16 - half, 15 + j, half * 2 + 1, 1, j < 3 ? C.slate[4] : C.slate[3]); }
  D.rect(1, 23, 30, 2, C.k); D.hline(2, 29, 23, C.plaster[4]);
  D.disc(16, 19, 2, C.k); D.disc(16, 19, 1, C.gold[3]);
  if (o.se === 3) D.rect(11, 15, 10, 2, '#fff');
  [4, 9, 20, 25].forEach(X => { D.rect(X, 25, 3, 17, C.k); D.rect(X + 1, 25, 1, 17, '#fff'); D.px(X, 25, C.plaster[3]); });
  door(D, 13, 33, 6, 9, { arch: 1 });
  D.rect(1, 42, 30, 2, C.k); D.hline(2, 29, 42, C.stone[4]); D.rect(0, 44, 32, 2, C.k); D.hline(1, 30, 44, C.stone[3]);
};
B.bakery = (D, f, o) => {
  shadowBase(D, 15, 45, 15);
  wall(D, 1, 29, 22, 16, 'plaster', { timber: 1 });
  roof(D, 0, 18, 24, 11, 'thatch', o.se);
  chimney(D, 19, 13, 6);
  door(D, 4, 36, 5, 8); win(D, 13, 33, 6, 4, { lit: 1 });
  D.px(14, 32, C.thatch[4]); D.px(16, 32, C.thatch[5]);
  // horno de barro
  D.ell(27, 40, 5, 5, C.k); D.ell(27, 40, 4, 4, C.red[3]); D.ell(26, 39, 2, 2, C.red[4]); D.rect(25, 41, 4, 3, C.k); D.rect(26, 42, 2, 2, f ? C.glow[3] : C.glow[2]);
  D.rect(22, 44, 10, 1, C.k);
};
B.sawmill = (D, f, o) => {
  shadowBase(D, 16, 45, 15);
  roof(D, 0, 17, 32, 8, 'thatch', o.se, { slope: 0.3 });
  [2, 15, 29].forEach(X => { D.rect(X, 26, 2, 19, C.k); D.vline(X, 26, 44, C.wood[3]); });
  // mesa y sierra
  D.rect(5, 36, 20, 4, C.k); D.rect(6, 36, 18, 2, C.wood[4]); D.vline(7, 39, 44, C.wood[2]); D.vline(22, 39, 44, C.wood[2]);
  D.disc(16, 34, 4, C.k); D.disc(16, 34, 3, C.stone[4]); D.disc(16, 34, 1, C.stone[2]);
  for (let a = 0; a < 6; a++) { const ang = a * Math.PI / 3 + (f ? Math.PI / 6 : 0); D.px(Math.round(16 + Math.cos(ang) * 4), Math.round(34 + Math.sin(ang) * 4), C.stone[5]); }
  D.rect(5, 34, 7, 2, C.log[3]); D.px(5, 34, C.log[4]);
  // tablas
  D.rect(24, 40, 8, 5, C.k); for (let y = 41; y < 45; y++) D.hline(25, 31, y, y % 2 ? C.wood[5] : C.wood[4]);
};
B.smithy = (D, f, o) => {
  shadowBase(D, 16, 45, 15);
  wall(D, 1, 27, 22, 18, 'darkstone');
  roof(D, 0, 17, 24, 10, 'slate', o.se);
  chimney(D, 4, 9, 9);
  // fragua
  D.rect(15, 33, 8, 8, C.k); D.rect(16, 34, 6, 6, '#1e1828'); D.rect(17, 37, 4, 3, f ? C.glow[3] : C.glow[2]); D.px(18, 36, '#ff7a3a');
  door(D, 5, 36, 5, 8);
  // yunque y herradura
  D.rect(24, 40, 7, 2, C.k); D.rect(25, 39, 5, 1, C.stone[1]); D.rect(26, 42, 3, 3, C.k);
  D.rect(26, 23, 5, 5, C.k); D.rect(27, 24, 3, 3, C.wood[4]); D.px(28, 25, C.stone[3]);
};
B.barracks = (D, f, o) => {
  shadowBase(D, 16, 45, 16);
  wall(D, 1, 27, 30, 18, 'plank', { timber: 1 });
  roof(D, 0, 15, 32, 12, 'red', o.se, { slope: 0.4 });
  door(D, 13, 36, 6, 8, { arch: 1 });
  win(D, 6, 31, 4, 4, {}); win(D, 22, 31, 4, 4, {});
  // estandartes
  [3, 26].forEach(X => { D.rect(X, 29, 4, 8, C.k); D.rect(X + 1, 30, 2, 6, C.blue[3]); D.px(X + 1, 31, C.gold[3]); D.px(X + 2, 32, C.gold[3]); });
  // muñeco de práctica
  D.vline(30, 33, 45, C.wood[2]); D.hline(28, 31, 37, C.wood[2]); D.rect(29, 35, 3, 6, C.k); D.rect(30, 36, 1, 4, C.thatch[4]);
};
B.wall = (D, f, o) => {
  const s = C.stone;
  D.rect(0, 28, 32, 17, C.k);
  for (let yy = 29, r = 0; yy < 44; yy += 3, r++) for (let xx = -(r % 2) * 3; xx < 32; xx += 6) { const bx = Math.max(0, xx), bw = Math.min(32, xx + 5) - bx; if (bw > 0) { D.rect(bx, yy, bw, 2, H(xx + yy, 3) < 0.3 ? s[4] : s[3]); D.px(bx, yy, s[5]); } }
  D.rect(0, 42, 32, 2, 'rgba(27,20,36,0.25)');
  for (let x = 0; x < 32; x += 6) { D.rect(x, 22, 4, 7, C.k); D.rect(x + 1, 23, 2, 5, s[4]); D.px(x + 1, 23, s[5]); if (o.se === 3) D.rect(x + 1, 22, 2, 1, '#fff'); }
};
CM.scaffold = () => CM.sprite('scaffold3', () => CM.mk(32, 48, D => {
  shadowBase(D, 16, 45, 14);
  D.rect(3, 36, 26, 9, C.k); D.rect(4, 37, 24, 7, C.stone[3]); for (let x = 5; x < 28; x += 5) D.vline(x, 37, 43, C.stone[2]); D.hline(4, 27, 37, C.stone[4]);
  [4, 15, 27].forEach(X => { D.rect(X, 16, 2, 21, C.k); D.vline(X, 16, 36, C.wood[4]); });
  [18, 27].forEach(Y => { D.rect(3, Y, 27, 2, C.k); D.hline(4, 28, Y, C.wood[4]); });
  for (let k = 0; k < 9; k++) D.px(6 + k, 19 + k, C.wood[2]);
  D.rect(20, 30, 6, 5, C.k); D.rect(21, 31, 4, 3, C.stone[4]);
  D.line(24, 12, 27, 16, C.wood[2]);
}));
CM.buildSprite = (id, frame, opts = {}) => {
  const se = opts.se ?? (opts.winter ? 3 : 1);
  const anim = { camp: 1, windmill: 1, watermill: 1, lighthouse: 1, dock: 1, tower: 1, bakery: 1, smithy: 1, sawmill: 1 }[id] ? frame : 0;
  return CM.sprite(`b3:${id}:${anim}:${se}:${opts.lvl || 1}:${opts.crop || ''}`, () => CM.mk(32, 48, D => (B[id] || B.house)(D, anim, { se, lvl: opts.lvl || 1, crop: opts.crop })));
};
CM.farmSprite = (crop, winter) => CM.buildSprite('farm', 0, { crop, winter });
})();

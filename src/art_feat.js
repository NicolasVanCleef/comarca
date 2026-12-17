/* COMARCA — arte v3: elementos del mapa, aldeanos, pájaros e íconos de 16 px */
'use strict';
(function () {
const CM = window.CM, C = CM.C, H = CM.hash;
const { barrel, crate } = CM.ART_PARTS;
const F = {};
const cow = (D, X, Y, f) => {
  D.shadow(X + 7, Y + 10, 7, 1);
  D.map(X, Y + (f ? 1 : 0), [
    '..k.........k...',
    '.kwk.......kkk..',
    'kwwwkkkkkkkwwBk.',
    'kwBwwwwwBBwwwwpk',
    '.kwwBBwwwwwwwwk.',
    '.kwwBBwwwwBwwk..',
    '.kwwwwwwwwwwwk..',
    '..kk.kk..kk.kk..',
    '..kk.kk..kk.kk..',
  ], { k: C.k, w: '#fff8ea', B: '#3a2f3a', p: '#f2a6b8' });
};
F.cows = (D, f) => { cow(D, 1, 22, f); cow(D, 14, 33, 1 - f); };
const hen = (D, X, Y, f) => { D.shadow(X + 3, Y + 6, 3, 1); D.map(X, Y + (f ? 1 : 0), ['.rr...', 'kwwk..', 'kwowk.', 'kwwwwk', '.kwwk.', '..oo..'], { r: '#e04a3a', w: '#fff8ea', k: C.k, o: C.glow[2] }); };
F.chickens = (D, f) => { hen(D, 4, 24, f); hen(D, 18, 28, 1 - f); hen(D, 10, 36, f); hen(D, 24, 38, 1 - f); };
F.deer = (D, f) => {
  D.shadow(16, 44, 7, 1);
  D.map(9, 27 + f, [
    'k.k.k.........',
    '.kkk..........',
    '..kbbk........',
    '..kbkbk.....k.',
    '...kbbbbbbbbbk',
    '...kbwbbbbbbbk',
    '....kbbbbbbbk.',
    '....kbk..kbk..',
    '....kbk..kbk..',
    '....kk...kk...',
  ], { k: C.k, b: C.wood[4], w: '#fff8ea' });
};
F.fish = (D, f) => {
  const rip = (X, Y, r) => { D.ell(X, Y, r + 2, r, 'rgba(214,241,255,0.55)'); D.ell(X, Y, r, Math.max(1, r - 1), C.water[2]); };
  rip(9, 28, f ? 3 : 2); rip(22, 38, f ? 2 : 3);
  if (f) D.map(18, 32, ['..kk..', '.kwwk.', 'kwwwwk', '.kkkk.'], { k: C.k, w: C.water[4] });
  else D.map(6, 34, ['k.kk.', 'kkwwk', 'k.kk.'], { k: C.k, w: C.water[4] });
};
F.ore = (D, f) => {
  const cr = (X, Y, c, h) => { D.rect(X - 1, Y - h, 5, h + 1, C.k); D.rect(X, Y - h + 1, 3, h, c[3]); D.vline(X, Y - h + 1, Y, c[4]); D.px(X + 2, Y, c[2]); D.px(X + 1, Y - h, C.k); };
  cr(16, 40, C.purple, 7); cr(21, 41, C.blue, 5); cr(12, 42, C.purple, 4); cr(19, 36, C.blue, 4);
  D.px(17, 34 + f, '#ffffff'); D.px(22, 37 - f, '#ffffff');
};
F.chest = (D, f) => {
  D.shadow(16, 42, 8, 2);
  D.rect(8, 30, 16, 12, C.k); D.rect(9, 31, 14, 4, C.wood[4]); D.rect(9, 31, 14, 1, C.wood[5]); D.rect(9, 35, 14, 1, C.k); D.rect(9, 36, 14, 5, C.wood[3]); D.rect(9, 40, 14, 1, C.wood[2]);
  [11, 20].forEach(X => D.vline(X, 31, 40, C.gold[2])); D.rect(15, 34, 3, 4, C.k); D.rect(16, 35, 1, 2, C.gold[4]);
  D.px(6 + f * 2, 27, C.gold[4]); D.px(25 - f, 28 + f, C.gold[4]); D.px(19, 25 + f, '#ffffff');
};
F.ruins = (D, f) => {
  const s = C.stone;
  const col = (X, Y, h) => { D.rect(X, Y, 6, h, C.k); D.rect(X + 1, Y, 4, h - 1, s[3]); D.vline(X + 1, Y, Y + h - 2, s[4]); D.vline(X + 4, Y, Y + h - 2, s[2]); for (let y = Y + 3; y < Y + h; y += 4) D.hline(X + 1, X + 4, y, s[2]); D.rect(X - 1, Y - 2, 8, 2, C.k); D.hline(X, X + 6, Y - 2, s[4]); };
  col(3, 22, 22); col(22, 30, 14);
  D.rect(10, 40, 10, 5, C.k); D.rect(11, 41, 8, 3, s[2]); D.hline(11, 18, 41, s[4]);
  // enredaderas
  [[4, 26], [5, 30], [4, 34], [23, 33], [24, 37], [6, 38]].forEach(([a, b]) => { D.px(a, b, C.green[3]); D.px(a + 1, b + 1, C.green[2]); });
};
F.settlers = (D, f) => {
  D.shadow(14, 44, 12, 2);
  // carreta con lona
  for (let j = 0; j < 9; j++) { const w = 10 - Math.abs(j - 3); D.rect(4, 26 + j, 20, 1, C.k); D.rect(5, 26 + j, 18, 1, j < 3 ? C.plaster[4] : C.plaster[3]); void w; }
  D.rect(4, 26, 20, 1, C.k); D.vline(8, 27, 34, C.plaster[2]); D.vline(14, 27, 34, C.plaster[2]); D.vline(20, 27, 34, C.plaster[2]);
  D.rect(3, 35, 22, 4, C.k); D.rect(4, 36, 20, 2, C.wood[3]);
  D.disc(8, 40, 3, C.k); D.disc(8, 40, 2, C.wood[4]); D.px(8, 40, C.k); D.disc(20, 40, 3, C.k); D.disc(20, 40, 2, C.wood[4]); D.px(20, 40, C.k);
  // viajeros
  const ppl = (X, Y, c) => D.map(X, Y, ['.kk.', 'kssk', '.kk.', 'kcck', 'kcck', '.kk.', '.kk.'], { k: C.k, s: C.skin[2], c });
  ppl(26, 32 + f, C.cloth[0]); ppl(1, 34 + (1 - f), C.cloth[7]);
};
F.village = (D, f) => {
  const hut = (X, Y) => {
    D.shadow(X + 6, Y + 14, 7, 1);
    for (let j = 0; j < 7; j++) { const half = j + 1; D.rect(X + 6 - half - 1, Y + j, half * 2 + 3, 1, C.k); D.rect(X + 6 - half, Y + j, half * 2 + 1, 1, j < 3 ? C.thatch[4] : C.thatch[3]); }
    D.rect(X, Y + 7, 13, 7, C.k); D.rect(X + 1, Y + 7, 11, 6, C.wall[3]); D.rect(X + 5, Y + 9, 3, 5, C.wood[1]);
  };
  hut(1, 20); hut(17, 28);
  D.rect(26, 22, 1, 6, C.wood[2]); D.px(26, 21 - f, C.glow[3]); D.px(26, 20, C.glow[4]);
  D.rect(8, 40, 6, 1, C.stone[2]); D.px(10, 39, C.glow[2 + f]);
};
const wolf = (D, X, Y, f) => {
  D.shadow(X + 8, Y + 9, 7, 1);
  D.map(X, Y + (f ? 0 : 1), [
    '.k.k............',
    'kgkgk...........',
    'kggggk.......kk.',
    'kgEggkkkkkkkkgk.',
    '.kggggggggggggk.',
    '..kggGggggGgggk.',
    '..kgk.kgk.kgk.k.',
    '..kk..kk..kk....',
  ], { k: C.k, g: C.stone[3], G: C.stone[2], E: '#ff4a3a' });
};
F.wolves = (D, f) => { wolf(D, 2, 24, f); wolf(D, 13, 34, 1 - f); };
F.bandits = (D, f) => {
  D.shadow(14, 44, 13, 2);
  for (let j = 0; j <= 16; j++) { const half = Math.round(j * 0.75) + 1; D.rect(12 - half - 1, 26 + j, half * 2 + 3, 1, C.k); D.rect(12 - half, 26 + j, half, 1, C.slate[4]); D.rect(12, 26 + j, half + 1, 1, C.slate[2]); }
  for (let j = 7; j <= 16; j++) { const half = Math.round((j - 7) * 0.35); D.rect(12 - half, 26 + j, half * 2 + 1, 1, '#140e1c'); }
  D.vline(12, 20, 26, C.wood[2]); D.rect(13, 20, 4, 3, C.k); D.rect(13, 20, 3, 2, '#2b2335'); D.px(14, 21, '#e04a3a');
  // fogata y bandido de guardia
  D.px(24, 41, C.glow[2 + f]); D.px(25, 40, C.glow[3]); D.px(23, 40 + f, '#e85a3a'); D.hline(22, 26, 42, C.wood[2]);
  D.map(26, 31 + f, ['.kk.', 'kddk', 'krrk', 'kddk', 'kddk', '.kk.', '.kk.'], { k: C.k, d: C.wood[3], r: C.red[3] });
  D.vline(30, 28, 37, C.stone[4]);
};
F.obelisk = (D, f) => {
  const p = C.purple;
  D.shadow(16, 45, 7, 2);
  D.rect(10, 12, 12, 33, C.k); D.rect(11, 13, 10, 31, p[2]); D.rect(11, 13, 3, 31, p[3]); D.rect(18, 13, 3, 31, p[1]);
  for (let j = 0; j < 5; j++) D.rect(16 - j - 1, 7 + j, j * 2 + 2, 1, C.k), D.rect(16 - j, 7 + j, j * 2, 1, p[3]);
  for (let y = 16; y < 42; y += 5) { const c = f ? p[4] : p[3]; D.px(14, y, c); D.px(15, y + 1, c); D.px(17, y, c); D.px(16, y + 2, c); }
  if (f) { D.px(7, 18, p[4]); D.px(24, 24, p[4]); D.px(9, 32, p[4]); }
  D.rect(8, 44, 16, 2, C.k); D.hline(9, 22, 44, C.stone[3]);
};
F.stump = (D) => { const s = (X, Y) => { D.shadow(X + 3, Y + 5, 3, 1); D.rect(X, Y, 7, 5, C.k); D.rect(X + 1, Y, 5, 2, C.log[4]); D.px(X + 3, Y + 1, C.log[2]); D.rect(X + 1, Y + 2, 5, 2, C.log[2]); }; s(4, 24); s(19, 28); s(11, 36); };
const FEAT_ANIM = { fish: 1, obelisk: 1, chest: 1, cows: 1, chickens: 1, deer: 1, wolves: 1, settlers: 1, village: 1, bandits: 1, ore: 1 };
CM.featSprite = (id, frame) => CM.sprite(`x3:${id}:${FEAT_ANIM[id] ? frame : 0}`, () => CM.mk(32, 48, D => F[id](D, FEAT_ANIM[id] ? frame : 0)));

/* aldeanos (6×11) y pájaros */
CM.villager = (n, frame) => CM.sprite(`vil3:${n % 8}:${frame}`, () => CM.mk(6, 11, D => {
  const shirt = C.cloth[n % 8], hair = [C.wood[1], C.gold[2], C.k, C.wood[3], C.k, C.red[2], C.wood[2], C.stone[4]][n % 8];
  D.rect(1, 0, 4, 1, C.k); D.rect(1, 1, 4, 3, C.skin[2]); D.rect(1, 1, 4, 1, hair); D.px(1, 2, hair); D.px(4, 2, C.k);
  D.rect(0, 4, 6, 4, C.k); D.rect(1, 4, 4, 3, shirt); D.px(1, 4, 'rgba(255,255,255,0.3)');
  if (frame) { D.rect(1, 8, 1, 3, C.k); D.rect(3, 8, 1, 2, C.k); D.px(4, 10, C.k); } else { D.rect(1, 8, 1, 2, C.k); D.px(0, 10, C.k); D.rect(3, 8, 1, 3, C.k); }
}));
CM.bird = frame => CM.sprite('bird' + frame, () => CM.mk(7, 4, D => { if (frame) { D.px(0, 0, C.k); D.px(1, 1, C.k); D.px(2, 2, C.k); D.px(3, 1, C.k); D.px(4, 2, C.k); D.px(5, 1, C.k); D.px(6, 0, C.k); } else { D.px(0, 2, C.k); D.px(1, 1, C.k); D.px(2, 1, C.k); D.px(3, 2, C.k); D.px(4, 1, C.k); D.px(5, 1, C.k); D.px(6, 2, C.k); } }));

/* =================== íconos de 16 px =================== */
const I = {};
I.food = D => { D.disc(8, 9, 6, C.k); D.disc(8, 9, 5, '#d9333a'); D.disc(6, 7, 2, '#f0645a'); D.px(5, 6, '#ffd0c8'); D.disc(10, 11, 2, '#a8242c'); D.vline(8, 2, 4, C.wood[1]); D.rect(9, 2, 3, 2, C.k); D.rect(9, 2, 2, 1, C.green[3]); D.px(10, 3, C.green[2]); };
I.gold = D => { D.disc(8, 8, 7, C.k); D.disc(8, 8, 6, C.gold[2]); D.disc(8, 8, 4, C.gold[3]); D.disc(7, 7, 2, C.gold[4]); D.rect(7, 5, 2, 6, C.gold[1]); D.rect(6, 6, 4, 1, C.gold[1]); D.rect(6, 9, 4, 1, C.gold[1]); D.px(4, 4, '#fff'); };
I.faith = D => { D.disc(8, 5, 4, 'rgba(255,224,138,0.35)'); D.rect(6, 8, 4, 7, C.k); D.rect(7, 8, 2, 6, C.plaster[4]); D.px(7, 8, '#fff'); D.rect(4, 14, 8, 2, C.k); D.rect(5, 14, 6, 1, C.gold[2]); D.vline(8, 6, 7, C.k); D.map(6, 1, ['..k.', '.kok', 'kooyk', 'koyyk', '.kyk.'], { k: C.k, o: '#f08a2a', y: C.glow[4] }); };
I.prod = D => { D.line(3, 13, 9, 7, C.k); D.line(4, 13, 10, 7, C.k); D.line(3, 12, 9, 6, C.wood[4]); D.line(4, 12, 9, 7, C.wood[3]); D.rect(8, 2, 7, 5, C.k); D.rect(9, 3, 5, 3, C.stone[4]); D.hline(9, 13, 3, C.stone[5]); D.px(13, 5, C.stone[2]); };
I.people = D => { D.disc(8, 4, 3, C.k); D.disc(8, 4, 2, C.skin[2]); D.rect(6, 2, 5, 2, C.wood[2]); D.rect(3, 8, 10, 7, C.k); D.rect(4, 9, 8, 5, C.blue[3]); D.rect(4, 9, 2, 5, C.blue[4]); D.rect(10, 9, 2, 5, C.blue[2]); D.rect(4, 8, 8, 1, C.k); D.ell(8, 8, 4, 1, C.k); D.rect(5, 8, 6, 1, C.blue[3]); };
I.bread = D => { D.ell(8, 9, 7, 5, C.k); D.ell(8, 9, 6, 4, C.thatch[3]); D.ell(7, 8, 4, 2, C.thatch[4]); D.ell(8, 12, 5, 1, C.thatch[2]); [[5, 6], [8, 6], [11, 6]].forEach(([a, b]) => { D.line(a, b + 3, a + 2, b + 1, C.thatch[1]); }); D.px(5, 6, C.thatch[5]); };
I.tools = D => { D.line(2, 14, 12, 4, C.k); D.line(3, 14, 13, 4, C.k); D.line(2, 13, 12, 3, C.wood[4]); D.map(8, 1, ['.kkkk...', 'kssssk..', 'k.kksk..', '....kk..'], { k: C.k, s: C.stone[4] }); D.line(13, 14, 5, 6, C.k); D.line(12, 14, 5, 7, C.wood[3]); D.rect(3, 3, 5, 4, C.k); D.rect(4, 4, 3, 2, C.stone[3]); };
I.tp = D => { D.rect(1, 3, 14, 11, C.k); D.rect(2, 4, 6, 9, C.plaster[4]); D.rect(8, 4, 6, 9, C.plaster[3]); D.vline(8, 4, 12, C.k); for (let y = 6; y < 12; y += 2) { D.hline(3, 6, y, C.stone[2]); D.hline(10, 13, y, C.stone[2]); } D.rect(1, 13, 14, 2, C.red[2]); D.hline(1, 14, 15, C.k); };
I.crown = D => { D.map(0, 3, ['k...k..k..k...k.', 'kk.kgk.k.kgk.kk.', 'kgkgggkgkgggkgk.', 'kgggggggggggggk.', 'kgrggbgggbggrgk.', 'kgggggggggggggk.', 'kYYYYYYYYYYYYYk.', 'kkkkkkkkkkkkkkk.'], { k: C.k, g: C.gold[3], Y: C.gold[2], r: '#e8363a', b: C.blue[4] }); };
I.mood = D => { D.disc(8, 8, 7, C.k); D.disc(8, 8, 6, C.gold[3]); D.disc(6, 6, 2, C.gold[4]); D.rect(5, 6, 2, 2, C.k); D.rect(10, 6, 2, 2, C.k); D.px(4, 10, C.k); D.hline(5, 10, 11, C.k); D.px(11, 10, C.k); D.px(4, 9, '#f29ab8'); D.px(12, 9, '#f29ab8'); };
I.moodbad = D => { D.disc(8, 8, 7, C.k); D.disc(8, 8, 6, '#f08a2a'); D.rect(5, 6, 2, 2, C.k); D.rect(10, 6, 2, 2, C.k); D.px(4, 5, C.k); D.px(12, 5, C.k); D.px(4, 12, C.k); D.hline(5, 10, 11, C.k); D.px(11, 12, C.k); };
I.book = D => { D.rect(2, 1, 12, 14, C.k); D.rect(3, 2, 10, 12, C.red[3]); D.rect(3, 2, 2, 12, C.red[2]); D.rect(6, 4, 6, 3, C.gold[3]); D.rect(7, 5, 4, 1, C.gold[1]); D.rect(12, 3, 1, 11, C.plaster[4]); D.rect(10, 11, 2, 4, C.blue[3]); };
I.sword = D => { D.line(3, 13, 13, 3, C.k); D.line(4, 13, 14, 3, C.k); D.line(3, 12, 13, 2, C.k); D.line(4, 12, 13, 3, C.stone[5]); D.line(5, 12, 13, 4, C.stone[3]); D.line(2, 10, 6, 14, C.k); D.line(3, 10, 6, 13, C.gold[3]); D.rect(1, 13, 3, 3, C.k); D.px(2, 14, C.wood[3]); };
I.clear = D => { for (let a = 0; a < 8; a++) { const ang = a * Math.PI / 4; D.line(Math.round(8 + Math.cos(ang) * 5), Math.round(8 + Math.sin(ang) * 5), Math.round(8 + Math.cos(ang) * 7), Math.round(8 + Math.sin(ang) * 7), C.gold[2]); } D.disc(8, 8, 4, C.k); D.disc(8, 8, 3, C.gold[3]); D.disc(7, 7, 1, C.gold[4]); };
const cloud = (D, dark) => { D.disc(5, 8, 3, C.k); D.disc(10, 7, 4, C.k); D.rect(2, 9, 13, 4, C.k); const a = dark ? C.slate[3] : '#ffffff', b = dark ? C.slate[2] : C.plaster[3]; D.disc(5, 8, 2, a); D.disc(10, 7, 3, a); D.rect(3, 9, 11, 3, a); D.hline(3, 13, 11, b); };
I.rain = D => { cloud(D, 0); [[4, 13], [8, 14], [12, 13]].forEach(([a, b]) => { D.vline(a, b, b + 2, C.water[3]); }); };
I.drought = D => { I.clear(D); D.rect(0, 12, 16, 4, C.k); D.rect(0, 13, 16, 3, C.dirt[4]); D.line(3, 13, 5, 15, C.dirt[1]); D.line(10, 13, 9, 15, C.dirt[1]); D.line(13, 14, 15, 14, C.dirt[1]); };
I.snow = D => { const c = C.blue[5]; D.line(8, 1, 8, 15, C.k); D.line(1, 8, 15, 8, C.k); D.line(3, 3, 13, 13, C.k); D.line(13, 3, 3, 13, C.k); D.line(8, 2, 8, 14, c); D.line(2, 8, 14, 8, c); D.line(4, 4, 12, 12, '#fff'); D.line(12, 4, 4, 12, '#fff'); D.disc(8, 8, 1, '#fff'); };
I.storm = D => { cloud(D, 1); D.map(6, 10, ['.kkk.', '.kyk.', 'kyyk.', 'kkyyk', '..kyk', '..kk.'], { k: C.k, y: C.gold[3] }); };
I.explore = D => { D.disc(8, 8, 7, C.k); D.disc(8, 8, 6, C.plaster[4]); D.disc(8, 8, 5, C.wood[4]); D.disc(8, 8, 4, C.plaster[4]); D.map(6, 3, ['..k..', '..r..', '.krk.', '.krk.', '.kwk.', '.kwk.', '..w..', '..k..'], { k: C.k, r: '#e8363a', w: C.stone[3] }); D.px(8, 8, C.k); };
I.day = I.clear;
const MINI8 = {
  shield: ['.kkkkkk.', 'kuuuuuUk', 'kuuyuuUk', 'kuyyyuUk', 'kuuyuuUk', '.kuuuUk.', '..kuUk..', '...kk...'],
  up: ['...kk...', '..kggk..', '.kggggk.', 'kkkggkkk', '...ggk..', '...ggk..', '...ggk..', '...kk...'],
  heart: ['.kk.kk..', 'krrkrrk.', 'krrrrRk.', 'krrrrRk.', '.krrRk..', '..kRk...', '...k....', '........'],
  skull: ['.kkkkk..', 'kmmmmmk.', 'kmkmkmk.', 'kmmmmmk.', '.kmkmk..', '.kkkkk..', '........', '........'],
};
CM.icon = function (k, scale = 1) {
  return CM.sprite('i3:' + k + ':' + scale, () => {
    if (MINI8[k]) { const c = document.createElement('canvas'); c.width = c.height = 16 * scale; const x = c.getContext('2d'); MINI8[k].forEach((r, j) => { for (let i = 0; i < 8; i++) { const ch = r[i]; if (ch !== '.') { x.fillStyle = CM.PAL[ch]; x.fillRect(i * 2 * scale, j * 2 * scale, 2 * scale, 2 * scale); } } }); return c; }
    const base = CM.mk(16, 16, D => (I[k] || I.clear)(D));
    if (scale === 1) return base;
    const c = document.createElement('canvas'); c.width = c.height = 16 * scale; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(base, 0, 0, 16 * scale, 16 * scale); return c;
  });
};
CM.iconURL = (k, scale = 2) => CM.sprite('u3:' + k + scale, () => CM.icon(k, Math.max(1, Math.round(scale * 2 / 3))).toDataURL());
/* imagen para tarjetas */
CM.spriteURL = function (kind, id, scale = 2) {
  return CM.sprite('su3:' + kind + id + scale, () => {
    const c = document.createElement('canvas'); c.width = 32 * scale; c.height = 48 * scale;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    const ground = id === 'dock' || id === 'fish' ? 'water' : 'grass';
    x.drawImage(CM.tileSprite(ground, 3, false, 0), 0, 16 * scale, 32 * scale, 32 * scale);
    if (id === 'mine' || id === 'ore') x.drawImage(CM.mountainSprite(false), 0, 0, 32 * scale, 48 * scale);
    const src = kind === 'b' ? CM.buildSprite(id, 0) : CM.featSprite(id, 0);
    x.drawImage(src, 0, 0, 32 * scale, 48 * scale);
    return c.toDataURL();
  });
};
})();

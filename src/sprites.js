/* COMARCA — pixel art procedural (16×16) */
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
CM.hash = (v, k) => { let x = (v * 374761393 + k * 668265263) | 0; x = (x ^ (x >>> 13)) * 1274126177 | 0; return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };

function mk(w, h, fn) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  const D = {
    px(X, Y, col) { if (!col || col === '.') return; x.fillStyle = P[col] || col; x.fillRect(X, Y, 1, 1); },
    rect(X, Y, W, H, col) { x.fillStyle = P[col] || col; x.fillRect(X, Y, W, H); },
    map(X, Y, rows) { rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) D.px(X + i, Y + j, row[i]); }); },
    hline(X1, X2, Y, col) { D.rect(X1, Y, X2 - X1 + 1, 1, col); },
    vline(X, Y1, Y2, col) { D.rect(X, Y1, 1, Y2 - Y1 + 1, col); },
    box(X, Y, W, H, fill, out) { D.rect(X, Y, W, H, out || 'k'); D.rect(X + 1, Y + 1, W - 2, H - 2, fill); },
    shadow(X, Y, W) { D.rect(X + 1, Y, W - 2, 1, 'z'); D.rect(X, Y + 1, W, 1, 'z'); },
    ctx: x,
  };
  fn(D);
  return c;
}
CM.mk = mk;

/* ---------- terreno ---------- */
const BASE = {
  grass: ['G', 'g', 'h'], sand: ['a', 'm', 'A'], snow: ['n', 'm', 'N'], water: ['w', 'f', 'W'], forest: ['G', 'g', 'h'], mountain: ['G', 'g', 'h'],
};
function terrainBase(t, v, winter, frame) {
  return mk(16, 16, D => {
    let [b, l, d] = BASE[t];
    if (winter && (t === 'grass' || t === 'forest' || t === 'mountain')) { b = 'N'; l = 'n'; d = 'S'; }
    D.rect(0, 0, 16, 16, b);
    for (let k = 0; k < 14; k++) {
      const X = Math.floor(CM.hash(v, k) * 16), Y = Math.floor(CM.hash(v, k + 50) * 16);
      if (t === 'water') {
        const ph = (frame + Math.floor(CM.hash(v, k + 9) * 2)) % 2;
        if (k < 4) D.hline(Math.min(13, X), Math.min(15, X + 2), (Y + ph) % 16, l);
        else if (k < 7) D.px(X, Y, d);
      } else {
        D.px(X, Y, k % 3 === 0 ? d : l);
        if (t !== 'sand' && t !== 'snow' && !winter && k % 4 === 1) { D.px(X, Y - 1, l); D.px(X + 1, Y - 2 < 0 ? 0 : Y, l); }
      }
    }
    if (t === 'grass' && !winter && CM.hash(v, 99) < 0.25) { const X = 3 + Math.floor(CM.hash(v, 98) * 10), Y = 3 + Math.floor(CM.hash(v, 97) * 10); D.px(X, Y, CM.hash(v, 96) < .5 ? 'y' : 'p'); D.px(X + 3, Y + 2, 'm'); }
  });
}

function tree(D, X, Y, winter, pine) {
  if (pine) {
    D.rect(X + 2, Y + 7, 1, 2, 'B');
    const c1 = winter ? 'n' : 'L', c2 = winter ? 'N' : 'l';
    D.map(X, Y, ['..k..', '.kLk.', '.klLk', 'kllLk', '.kLLk', 'kllLLk', 'kLLLLk'].map(r => r.replace(/l/g, c2 === 'N' ? 'N' : 'l').replace(/L/g, c1 === 'n' ? 'n' : 'L')));
    return;
  }
  D.rect(X + 2, Y + 6, 2, 3, 'B');
  const top = winter ? 'n' : 'l', dark = winter ? 'N' : 'L', hi = winter ? 'm' : 'e';
  D.map(X, Y, ['.kkkk.', 'k' + hi + top + top + top + 'k', 'k' + top + top + top + dark + 'k', 'k' + top + top + dark + dark + 'k', '.k' + dark + dark + 'k.', '..kk..']);
}
function mountain(D, winter) {
  D.map(1, 1, [
    '.......kk.......',
    '......knnk......',
    '.....knnNsk.....',
    '....knNxssSk....',
    '...kxxsssSSSk...',
    '..kxxssssSSSSk..',
    '.kxxsssssSSSSSk.',
    'kxsssssssSSSSSSk',
    'kkkkkkkkkkkkkkkk',
  ].map(r => r.slice(0, 14)));
  D.shadow(1, 10, 14);
}

/* ---------- edificios ---------- */
function house(D, o) {
  const X = o.x ?? 2, Y = o.y ?? 5, W = o.w ?? 12, H = o.h ?? 6;
  D.shadow(X, Y + H, W);
  D.box(X, Y, W, H, o.wall || 'c');
  D.vline(X + W - 2, Y + 1, Y + H - 2, o.wallD || 'C');
  // techo
  const rh = o.rh ?? 4;
  for (let j = 0; j < rh; j++) { D.hline(X - 1 + (rh - 1 - j), X + W - (rh - 1 - j), Y - 1 - j, 'k'); }
  for (let j = 0; j < rh - 1; j++) { const a = X + (rh - 1 - j), b = X + W - 1 - (rh - 1 - j); if (b >= a) D.hline(a, b, Y - 1 - j, j === 0 ? (o.roofD || 'R') : (o.roof || 'r')); }
  D.hline(X - 1, X + W, Y - 1, 'k'); D.hline(X, X + W - 1, Y - 1, o.roofD || 'R');
  // puerta y ventana
  if (o.door !== false) { const dx = X + (o.doorX ?? 2); D.rect(dx, Y + H - 4, 2, 3, 'B'); D.px(dx + 1, Y + H - 3, 'b'); }
  if (o.win !== false) { const wx = X + (o.winX ?? W - 5); D.rect(wx, Y + 2, 2, 2, o.winC || 'u'); }
}
const B = {};
B.camp = (D, f) => {
  D.shadow(2, 12, 12);
  D.map(2, 3, ['....kk....', '...kmmk...', '..kmmMMk..', '.kmmmMMMk.', 'kmmmkkMMMk', 'kmmkBBkMMk', 'kkkkkkkkkk']);
  // fogata
  D.rect(11, 11, 4, 1, 'B'); D.px(12, 10, f ? 'o' : 'q'); D.px(13, 10, f ? 'q' : 'o'); D.px(12 + (f ? 1 : 0), 9, 't');
  D.map(1, 11, ['b', 'B']);
};
B.house = D => house(D, {});
const CROPC = { wheat: ['y', 'Y'], straw: ['r', 'G'], corn: ['Y', 'G'], pumpkin: ['o', 'G'], turnip: ['p', 'g'], flax: ['u', 'G'], hops: ['e', 'G'], dead: ['d', 'B'] };
B.farm = (D, f, crop) => {
  const [hi, lo] = CROPC[crop || 'wheat'] || CROPC.wheat;
  D.shadow(1, 14, 14);
  D.box(1, 3, 14, 11, 'D');
  for (let j = 0; j < 4; j++) { D.hline(2, 13, 4 + j * 2 + 1, lo); for (let i = 2 + (j % 2); i < 14; i += 2) D.px(i, 4 + j * 2, hi); }
  D.map(11, 1, ['.k.', 'kbk', '.b.', 'kbk']);
};
B.wood = D => {
  house(D, { x: 2, y: 6, w: 8, h: 5, roof: 'b', roofD: 'B', winX: 5, door: true, doorX: 1 });
  D.map(10, 9, ['kkkkk', 'kdDdk', 'kkkkk', 'kdDdk', 'kkkkk']);
  D.map(11, 3, ['.kk', 'kIk', '.b.', '.b.']);
};
B.mine = D => {
  D.map(1, 2, ['....kkkkkk....', '..kkxxsssSkk..', '.kxsssssssSSk.', 'kxssskkkkkSSSk', 'kssskKKKKkSSSk', 'kssskKKKKkSSSk', 'kkkkkkkkkkkkkk']);
  D.rect(5, 5, 6, 1, 'b'); D.vline(5, 5, 8, 'b'); D.vline(10, 5, 8, 'b');
  D.map(9, 10, ['kkkkk', 'kioik', '.k.k.']);
  D.shadow(1, 9, 14);
};
B.chapel = D => {
  house(D, { x: 2, y: 8, w: 12, h: 5, roof: 'u', roofD: 'U', winC: 'q', doorX: 5, winX: 9, rh: 3 });
  D.map(3, 0, ['.k.', 'kqk', '.k.', 'kck', 'kck', 'kck', 'kCk', 'kck']);
  D.map(2, 0, ['.']);
};
B.market = D => {
  D.shadow(1, 13, 14);
  const stall = (X, c1, c2) => { D.map(X, 4, ['kkkkkkk', 'k' + c1 + 'm' + c1 + 'm' + c1 + 'k', 'kkkkkkk', '.b...b.', '.bkkkb.', '.boyob.', '.kkkkk.']); void c2; };
  stall(1, 'r', 'R'); stall(8, 'u', 'U');
  D.map(5, 11, ['kyk', 'kok']);
};
B.tavern = D => {
  house(D, { x: 2, y: 6, w: 12, h: 6, roof: 'o', roofD: 'O', winC: 'q', doorX: 2, winX: 7 });
  D.map(10, 2, ['kkk', 'kmk', 'kyk', 'kkk']); D.vline(11, 1, 1, 'b');
  D.map(11, 10, ['kkk', 'kbk', 'kkk']);
};
B.windmill = (D, f) => {
  D.shadow(4, 14, 8);
  D.map(5, 5, ['.kkkkk.', 'kcccCCk', 'kccbcCk', 'kccbcCk', 'kcccCCk', 'kcccCCk', 'kckkkCk', 'kcBBcCk', 'kkkkkkk']);
  D.map(5, 3, ['.kkkkk.', 'kRRRRRk']);
  const bl = f ? ['k.......k', '.kM...Mk.', '..kM.Mk..', '...kbk...', '..kM.Mk..', '.kM...Mk.', 'k.......k'] : ['....k....', '....M....', '....M....', 'kMMMbMMMk', '....M....', '....M....', '....k....'];
  D.map(4, 0, bl);
};
B.watermill = (D, f) => {
  house(D, { x: 1, y: 6, w: 10, h: 6, roof: 'b', roofD: 'B', winX: 6, doorX: 1 });
  const wh = f ? ['.kkk.', 'kbkbk', 'kkbkk', 'kbkbk', '.kkk.'] : ['.kbk.', 'kkbkk', 'bbbbb', 'kkbkk', '.kbk.'];
  D.map(11, 7, wh); D.map(10, 13, ['wfwfww']);
};
B.dock = (D, f) => {
  D.rect(1, 6, 14, 6, 'k'); D.rect(2, 7, 12, 4, 'b');
  for (let i = 3; i < 14; i += 3) D.vline(i, 7, 10, 'B');
  D.map(3, 1, ['...k....', '..kmk...', '.kmmMk..', 'kkkkkkk.', f ? '.kbbbk..' : 'kbbbbbk.']);
  D.vline(1, 12, 14, 'B'); D.vline(14, 12, 14, 'B');
};
B.stable = D => {
  house(D, { x: 1, y: 6, w: 14, h: 6, roof: 'r', roofD: 'R', wall: 'R', wallD: 'k', winC: 'c', doorX: 5, winX: 10 });
  D.rect(6, 8, 3, 4, 'm'); D.px(7, 9, 'k');
};
B.lighthouse = (D, f) => {
  D.shadow(4, 14, 8);
  D.map(5, 2, ['..kkk..', '.kqqqk.', '.kkkkk.', '.kmmmk.', '.ktttk.', '.kmmmk.', '.ktttk.', '.kmmmk.', 'kktttkk', 'kmmmmmk', 'kkkkkkk']);
  if (f) { D.rect(1, 3, 3, 1, 'q'); D.rect(12, 3, 3, 1, 'q'); }
  D.rect(6, 0, 5, 2, 'k'); D.rect(7, 0, 3, 1, 'r');
};
B.tower = D => {
  D.shadow(3, 14, 10);
  D.map(3, 3, ['k.k.k.k.k.', 'kkkkkkkkkk', 'kxssssSSk.', 'kxssssSSk.', 'kxsskssSk.', 'kxssssSSk.', 'kxsskssSk.', 'kxssssSSk.', 'kxssBBsSk.', 'kkkkkkkkk.']);
  D.vline(8, 0, 3, 'B'); D.map(9, 0, ['tt', 't.']);
};
B.graveyard = D => {
  D.rect(1, 13, 14, 1, 'b'); for (let i = 1; i < 15; i += 2) D.vline(i, 11, 13, 'b');
  const stone = (X, Y) => D.map(X, Y, ['.kk.', 'kxsk', 'kxsk', 'kssk', 'kkkk']);
  stone(2, 4); stone(7, 6); stone(11, 3);
  D.map(3, 0, ['.k.', 'kmk', '.k.']);
};
B.granary = D => {
  D.shadow(3, 14, 10);
  D.map(3, 2, ['...kkkk...', '..krrrRk..', '.krrrrRRk.', 'kkkkkkkkkk', 'kccccccCCk', 'kcyycccCCk', 'kccccccCCk', 'kcccbbcCCk', 'kcccbbcCCk', 'kccccccCCk', 'kkkkkkkkkk']);
};
B.library = D => {
  house(D, { x: 1, y: 6, w: 14, h: 6, roof: 'U', roofD: 'k', wall: 'x', wallD: 's', winC: 'q', doorX: 6, winX: 2 });
  D.map(10, 7, ['kkk', 'kuk', 'kkk']);
  D.map(5, 2, ['.kkkk.', 'kmmMmk', 'kkkkkk']);
};
CM.BLD_ANIM = { camp: 1, windmill: 1, watermill: 1, lighthouse: 1, dock: 1 };

/* ---------- elementos ---------- */
const F = {};
F.cows = D => { const cow = (X, Y) => D.map(X, Y, ['k.....kk', 'kmkkkkmk', 'kmmkmmmk', 'kmmmmkmk', '.k.k.k.k']); cow(1, 4); cow(7, 9); };
F.chickens = D => { const ch = (X, Y) => D.map(X, Y, ['.tk.', 'kmmk', 'kmmMk', '.oo.']); ch(2, 3); ch(9, 5); ch(5, 10); };
F.deer = D => D.map(6, 7, ['k.k....', '.kb..kk', '..kbbbk', '..kbbbk', '..k.k.k']);
F.fish = (D, f) => { const fi = (X, Y) => D.map(X, Y, f ? ['.ff.', 'fWWf', '.ff.'] : ['f..f', '.WW.', 'f..f']); fi(3, 4); fi(9, 9); };
F.ore = D => { D.map(9, 9, ['.k.k.', 'kvkuk', 'kvvuk', '.kkk.']); D.px(10, 8, 'm'); };
F.chest = D => { D.shadow(4, 12, 8); D.map(4, 5, ['kkkkkkkk', 'kbbbbbbk', 'kkkyykkk', 'kBByyBBk', 'kBBBBBBk', 'kkkkkkkk']); D.px(3, 3, 'q'); D.px(12, 4, 'q'); };
F.ruins = D => { D.map(2, 3, ['kk....kk', 'kx....xk', 'ksk...sk', 'ksk..ksk', 'ksk..ksk', 'kkkkkkkk']); D.map(9, 10, ['kkkk', 'ksSk', 'kkkk']); D.px(4, 12, 'l'); D.px(13, 6, 'l'); };
F.settlers = D => { D.shadow(2, 13, 12); D.map(2, 4, ['..kkkkkk....', '.kmmmmmmk...', 'kmmmmmmmmk..', 'kbbbbbbbbkkk', 'kbbbbbbbbbbk', '.kk....kk...', 'kBBk..kBBk..', '.kk....kk...']); };
F.village = D => { const hut = (X, Y) => { D.map(X, Y, ['..kk..', '.kddk.', 'kddddk', 'kDDDDk', 'kcbbck', 'kkkkkk']); }; hut(1, 2); hut(8, 7); D.px(12, 3, 'o'); };
F.wolves = D => { const w = (X, Y) => D.map(X, Y, ['k.k.....', 'kIk.....', 'kIIkkkkk', '.kIIIIIk', '..k.k.k.']); w(1, 3); w(7, 9); D.px(2, 4, 't'); D.px(8, 10, 't'); };
F.bandits = D => { D.shadow(2, 13, 12); D.map(2, 3, ['.....kk.....', '....kiik....', '...kiiIIk...', '..kiiiIIIk..', '.kiiikkIIIk.', 'kiiiikkIIIIk', 'kkkkkkkkkkkk']); D.vline(13, 1, 9, 'B'); D.map(14, 1, ['tt', 't.']); };
F.obelisk = (D, f) => { D.shadow(5, 14, 6); D.map(5, 1, ['..kk..', '.kVvk.', '.kVvk.', '.kVvk.', '.kVvk.', 'kVVvvk', 'kVvvvk', 'kVVvvk', 'kVVvvk', 'kVVVvk', 'kkkkkk']); D.px(7, f ? 4 : 6, 'q'); };
F.stump = D => { const s = (X, Y) => D.map(X, Y, ['kkk', 'kdk', 'kBk']); s(3, 4); s(10, 6); s(6, 11); };
CM.FEAT_ANIM = { fish: 1, obelisk: 1 };

/* ---------- caché ---------- */
const cache = new Map();
CM.sprite = function (key, fn) { let c = cache.get(key); if (!c) { c = fn(); cache.set(key, c); } return c; };
CM.tileSprite = (t, v, winter, frame) => CM.sprite(`t:${t}:${v % 6}:${winter ? 1 : 0}:${t === 'water' ? frame : 0}`, () => terrainBase(t, v % 6 * 7 + 1, winter, frame));
CM.forestSprite = (v, winter, pine) => CM.sprite(`f:${v % 4}:${winter ? 1 : 0}:${pine ? 1 : 0}`, () => mk(16, 16, D => {
  const spots = [[1, 1], [8, 0], [4, 6], [10, 7], [0, 8]];
  const n = 3 + (v % 3);
  spots.slice(0, n).sort((a, b) => a[1] - b[1]).forEach(([X, Y]) => tree(D, X, Y, winter, pine));
}));
CM.mountainSprite = winter => CM.sprite('m:' + (winter ? 1 : 0), () => mk(16, 16, D => mountain(D, winter)));
CM.buildSprite = (id, frame) => CM.sprite(`b:${id}:${CM.BLD_ANIM[id] ? frame : 0}`, () => mk(16, 16, D => B[id](D, frame)));
CM.featSprite = (id, frame) => CM.sprite(`x:${id}:${CM.FEAT_ANIM[id] ? frame : 0}`, () => mk(16, 16, D => F[id](D, frame)));
CM.farmSprite = crop => CM.sprite('farm:' + crop, () => mk(16, 16, D => B.farm(D, 0, crop)));
CM.scaffold = () => CM.sprite('scaffold', () => mk(16, 16, D => {
  D.shadow(2, 14, 12);
  D.rect(2, 4, 12, 10, 'D'); D.rect(3, 5, 10, 8, 'd');
  for (let i = 2; i < 15; i += 4) D.vline(i, 3, 13, 'b');
  D.hline(2, 13, 7, 'b'); D.hline(2, 13, 11, 'b');
  D.px(6, 2, 'k'); D.px(7, 1, 'k'); D.px(8, 2, 'k');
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
CM.spriteURL = function (kind, id, scale = 4) {
  return CM.sprite('su:' + kind + id + scale, () => {
    const src = kind === 'b' ? CM.buildSprite(id, 0) : kind === 'f' ? CM.featSprite(id, 0) : kind === 't' ? composeTile(id) : CM.icon(id, 1);
    const c = document.createElement('canvas'); c.width = c.height = 16 * scale;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    if (kind === 'b' || kind === 'f') x.drawImage(CM.tileSprite(id === 'dock' || id === 'fish' ? 'water' : id === 'mine' || id === 'ore' ? 'grass' : 'grass', 3, false, 0), 0, 0, 16 * scale, 16 * scale);
    if (id === 'mine' || id === 'ore') x.drawImage(CM.mountainSprite(false), 0, 0, 16 * scale, 16 * scale);
    x.drawImage(src, 0, 0, 16 * scale, 16 * scale);
    return c.toDataURL();
  });
};
function composeTile(t) {
  return mk(16, 16, D => {
    D.ctx.drawImage(CM.tileSprite(t === 'forest' || t === 'mountain' ? 'grass' : t, 2, false, 0), 0, 0);
    if (t === 'forest') D.ctx.drawImage(CM.forestSprite(1, false, false), 0, 0);
    if (t === 'mountain') D.ctx.drawImage(CM.mountainSprite(false), 0, 0);
  });
}
})();

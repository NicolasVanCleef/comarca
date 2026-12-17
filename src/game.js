/* COMARCA — reglas */
'use strict';
(function () {
const CM = (typeof window !== 'undefined' ? window : globalThis).CM;

CM.rnd = st => { let t = (st.rng = (st.rng + 0x6D2B79F5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
CM.ri = (st, a, b) => a + Math.floor(CM.rnd(st) * (b - a + 1));
CM.pick = (st, a) => a[Math.floor(CM.rnd(st) * a.length)];
const xy = (st, i) => [i % st.W, Math.floor(i / st.W)];
CM.xy = xy;
CM.nb = function (st, i, diag = true) {
  const [x, y] = xy(st, i), out = [];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    if (!dx && !dy) continue;
    if (!diag && dx && dy) continue;
    const nx = x + dx, ny = y + dy;
    if (nx >= 0 && ny >= 0 && nx < st.W && ny < st.H) out.push(ny * st.W + nx);
  }
  return out;
};
CM.log = (st, text, kind) => { st.log.unshift({ d: st.day, text, kind: kind || '' }); if (st.log.length > 60) st.log.length = 60; st.ev.push({ t: 'log', text, kind }); };

/* ---------- mapa ---------- */
function noise(st, W, H, sc) {
  const gw = Math.ceil(W / sc) + 2, gh = Math.ceil(H / sc) + 2, g = [];
  for (let i = 0; i < gw * gh; i++) g.push(CM.rnd(st));
  const out = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const fx = x / sc, fy = y / sc, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
    const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
    const a = g[y0 * gw + x0], b = g[y0 * gw + x0 + 1], c = g[(y0 + 1) * gw + x0], d = g[(y0 + 1) * gw + x0 + 1];
    out[y * W + x] = (a * (1 - sx) + b * sx) * (1 - sy) + (c * (1 - sx) + d * sx) * sy;
  }
  return out;
}

CM.newGame = function (o) {
  const W = o.size || 28, H = o.size || 28;
  const st = {
    v: 1, seed: o.seed >>> 0, rng: o.seed >>> 0, W, H, tiles: [], day: 1, tick: 0,
    res: { food: 15, gold: 10, faith: 0, prod: 12, bread: 0, tools: 0 }, mood: 60, moodBuffs: [], laws: {}, lawReady: 1, people: 5, pop: 5, tp: 0, techs: {}, techBought: 0,
    faction: o.faction || 'corona', mode: o.mode || 'campaign', timeMode: o.timeMode || 'real', speed: 1,
    tribute: null, explore: [], log: [], ev: [], pending: null, weather: 'clear', over: false, won: false,
    nextEvent: 6, stats: { built: 0, explored: 0, tributes: 0, found: 0 }, goal: o.mode === 'campaign' ? CM.CAMPAIGN_GOAL : 0,
    every: o.every || CM.TRIBUTE_EVERY, hunger: 0, decrees: {}, extraPosts: 0,
  };
  const F = CM.FACTIONS[st.faction];
  for (const k in F.start || {}) st.res[k] += F.start[k];
  (F.techs || []).forEach(t => st.techs[t] = 1);
  // terreno
  const nWater = noise(st, W, H, Math.max(5, W / 4)), nMtn = noise(st, W, H, Math.max(3, W / 7)), nFor = noise(st, W, H, Math.max(3, W / 7)), nBio = noise(st, W, H, Math.max(7, W / 3));
  const cx = Math.floor(W / 2), cy = Math.floor(H / 2);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    const edge = Math.min(x, y, W - 1 - x, H - 1 - y);
    const dc = Math.max(Math.abs(x - cx), Math.abs(y - cy));
    let t = 'grass';
    const wv = nWater[i] - (edge < 2 ? 0.25 * (2 - edge) : 0) + (dc < 3 ? 0.4 : 0);
    if (wv < 0.32) t = 'water';
    else if (nMtn[i] > 0.66 && dc > 1) t = 'mountain';
    else if (nFor[i] > 0.55 && dc > 0) t = 'forest';
    else {
      const north = y < H * 0.28 + (nBio[i] - 0.5) * 4, south = y > H * 0.74 + (nBio[i] - 0.5) * 4;
      if (north && dc > 2) t = 'snow'; else if (south && dc > 2) t = 'sand';
    }
    st.tiles.push({ t, f: null, ex: 0, b: null, v: Math.floor(CM.rnd(st) * 1000) });
  }
  // asegurar terreno inicial útil
  const c = cy * W + cx;
  st.tiles[c].t = 'grass';
  const ring = CM.nb(st, c);
  ring.forEach(j => { if (st.tiles[j].t === 'water' || st.tiles[j].t === 'mountain') st.tiles[j].t = 'grass'; });
  const forests = ring.filter(j => st.tiles[j].t === 'forest');
  forests.slice(2).forEach(j => { st.tiles[j].t = 'grass'; });
  if (!forests.length) st.tiles[ring[0]].t = 'forest';
  ring.forEach(j => { if (st.tiles[j].t === 'sand' || st.tiles[j].t === 'snow') st.tiles[j].t = 'grass'; });
  // contenido de las casillas
  for (let i = 0; i < W * H; i++) { if (i !== c && !ring.includes(i)) st.tiles[i].f = rollFeature(st, st.tiles[i].t); }
  ring.forEach(j => { st.tiles[j].f = null; });
  st.tiles[ring[3]].f = st.tiles[ring[3]].t === 'grass' ? 'cows' : null;
  // inicio
  st.tiles[c].b = { id: 'camp', left: 0 };
  st.tiles[c].ex = 1; ring.forEach(j => st.tiles[j].ex = 1);
  st.start = c;
  st.tribute = makeTribute(st, 0);
  CM.log(st, 'Tus colonos llegan a una tierra nueva. El Rey espera su primer tributo.', 'big');
  st.ev = [];
  return st;
};

function rollFeature(st, t) {
  const r = CM.rnd(st);
  const T = {
    grass:    [[.12, 'cows'], [.2, 'chickens'], [.27, 'chest'], [.33, 'ruins'], [.38, 'settlers'], [.42, 'village'], [.45, 'bandits'], [.47, 'obelisk']],
    forest:   [[.2, 'deer'], [.33, 'wolves'], [.39, 'chest'], [.44, 'ruins']],
    mountain: [[.38, 'ore'], [.46, 'chest'], [.5, 'wolves']],
    water:    [[.38, 'fish'], [.44, 'chest']],
    sand:     [[.12, 'chest'], [.24, 'ruins'], [.32, 'settlers'], [.4, 'bandits'], [.44, 'obelisk']],
    snow:     [[.1, 'deer'], [.18, 'chest'], [.24, 'ruins'], [.3, 'wolves'], [.34, 'settlers'], [.36, 'obelisk']],
  }[t];
  for (const [p, f] of T) if (r < p) return f;
  return null;
}

function makeTribute(st, n) {
  const base = CM.TRIBUTES[n % CM.TRIBUTES.length], mult = Math.pow(CM.TRIBUTE_GROWTH, Math.floor(n / CM.TRIBUTES.length)) * (1 + (n % CM.TRIBUTES.length) * 0.04);
  const amount = {};
  const km = st.rel ? 1 + (50 - st.rel.king) / 250 : 1;
  for (const k in base) amount[k] = Math.ceil(base[k] * mult * (k === 'people' ? 1 : km));
  const due = n === 0 ? CM.TRIBUTE_FIRST : st.day + st.every;
  return { n, due, amount, post: 0 };
}

/* ---------- consultas ---------- */
CM.has = (st, t) => !!st.techs[t];
CM.season = st => Math.floor(((st.day - 1) % (CM.SEASON_LEN * 4)) / CM.SEASON_LEN);
CM.isWinter = st => CM.season(st) === 3;
CM.nearT = (st, i, t) => CM.nb(st, i).some(j => st.tiles[j].t === t);
CM.nearLand = (st, i) => CM.nb(st, i, false).some(j => st.tiles[j].t !== 'water');
CM.dec = (st, k) => !!(st.decrees && st.decrees[k]);
CM.builders = st => 2 + (CM.has(st, 'guild') ? 1 : 0) + (CM.dec(st, 'guild') ? 1 : 0);
CM.building = st => st.tiles.filter(t => t.b && t.b.left > 0).length;
CM.explorers = st => (CM.has(st, 'feet') ? 2 : 1) + (CM.dec(st, 'couriers') ? 1 : 0);
CM.exploreDays = st => Math.max(1, (CM.has(st, 'feet') ? 1 : 2) - (CM.dec(st, 'couriers') ? 1 : 0));
CM.exploreCost = st => st.faction === 'arena' ? 0 : 2;
CM.techCost = st => 2 + st.techBought;
CM.protectedTile = (st, i) => CM.dec(st, 'garrison') || [i].concat(CM.nb(st, i)).some(j => st.tiles[j].b && st.tiles[j].b.id === 'tower' && !st.tiles[j].b.left);
CM.costOf = function (st, id) {
  const B = CM.BUILD[id], c = {};
  for (const k in B.cost) c[k] = CM.dec(st, 'austerity') ? Math.ceil(B.cost[k] * 0.75) : B.cost[k];
  return c;
};
CM.daysOf = (st, id) => Math.max(1, CM.BUILD[id].days - (id === 'mine' && CM.dec(st, 'mining') ? 1 : 0));
CM.defaultCrop = st => { const se = CM.season(st); return CM.CROPS.wheat.s.includes(se) ? 'wheat' : 'turnip'; };
CM.cropOk = (st, crop) => CM.CROPS[crop].s.includes(CM.season(st));
CM.afford = (st, cost) => Object.keys(cost).every(k => k === 'people' ? st.people >= cost[k] : st.res[k] >= cost[k]);
CM.pay = (st, cost) => { for (const k in cost) { if (k === 'people') { st.people -= cost[k]; st.pop -= cost[k]; } else st.res[k] -= cost[k]; } };

CM.canBuild = function (st, i, id) {
  const T = st.tiles[i], B = CM.BUILD[id];
  if (!T.ex || T.b) return 'ocupado';
  if (B.tech && !CM.has(st, B.tech)) return 'tech';
  if (!B.on.includes(T.t)) return 'terreno';
  if (['wolves', 'bandits', 'chest', 'ruins', 'settlers', 'village', 'obelisk'].includes(T.f)) return 'despejar';
  if (B.need === 'nearWater' && !CM.nearT(st, i, 'water')) return 'agua';
  if (B.need === 'nearLand' && !CM.nearLand(st, i)) return 'tierra';
  if (B.need === 'animals' && T.f !== 'cows' && T.f !== 'chickens') return 'animales';
  if (st.people < B.work) return 'gente';
  if (CM.building(st) >= CM.builders(st)) return 'obras';
  if (!CM.afford(st, CM.costOf(st, id))) return 'recursos';
  return true;
};
CM.build = function (st, i, id) {
  if (CM.canBuild(st, i, id) !== true) return false;
  const B = CM.BUILD[id], T = st.tiles[i];
  CM.pay(st, CM.costOf(st, id));
  st.people -= B.work;
  T.b = { id, left: CM.daysOf(st, id), work: B.work, days: CM.daysOf(st, id) };
  if (id === 'farm') T.b.crop = CM.defaultCrop(st);
  if (T.f === 'deer' || T.f === 'stump') T.f = null;
  st.ev.push({ t: 'build', i, id });
  return true;
};
CM.demolish = function (st, i) {
  const T = st.tiles[i];
  if (!T.b || T.b.id === 'camp') return;
  st.people += T.b.work || 0;
  if (T.b.id === 'house' && !T.b.left) { const p = CM.houseCap(st, T.b.lvl || 1); st.people -= p; st.pop -= p; if (st.people < 0) { st.pop -= st.people; st.people = 0; } }
  CM.log(st, `Demoliste: ${CM.BUILD[T.b.id].n}.`);
  T.b = null;
  st.ev.push({ t: 'demolish', i });
};
CM.houseCap = (st, lvl = 1) => { let n = CM.BUILD.house.people + (st.faction === 'corona' ? 1 : 0) + (CM.has(st, 'mason') ? 1 : 0); for (let l = 2; l <= lvl; l++) n += CM.HOUSE_LV[l].add; return n; };
CM.within = (st, i, r) => { const [x, y] = CM.xy(st, i), out = []; for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < st.W && ny < st.H) out.push(ny * st.W + nx); } return out; };
const hasNear = (st, i, id, r) => CM.within(st, i, r).some(j => { const b = st.tiles[j].b; return b && b.id === id && !b.left; });
CM.upgradeInfo = function (st, i) {
  const T = st.tiles[i]; if (!T.b || T.b.id !== 'house' || T.b.left) return null;
  const lvl = T.b.lvl || 1; if (lvl >= 3) return { max: true, lvl };
  const L = CM.HOUSE_LV[lvl + 1];
  const needs = L.need.map(([id, r]) => id === 'bread' ? { n: 'Pan en el almacén', ok: st.res.bread >= 1 } : { n: `${CM.BUILD[id].n} a ${r} casillas o menos`, ok: hasNear(st, i, id, r) });
  const ok = needs.every(n => n.ok) && CM.afford(st, L.cost);
  return { lvl, next: lvl + 1, L, needs, ok, canPay: CM.afford(st, L.cost) };
};
CM.upgradeHouse = function (st, i) {
  const u = CM.upgradeInfo(st, i); if (!u || u.max || !u.ok) return false;
  CM.pay(st, u.L.cost);
  const T = st.tiles[i], before = CM.houseCap(st, u.lvl), after = CM.houseCap(st, u.next);
  T.b.lvl = u.next; st.people += after - before; st.pop += after - before;
  CM.log(st, `Una vivienda ahora es ${u.L.n.toLowerCase()}: +${after - before} habitantes.`, 'good');
  st.ev.push({ t: 'upgrade', i });
  return true;
};
/* ánimo */
CM.law = (st, k) => !!(st.laws && st.laws[k]);
CM.moodTarget = function (st) {
  const why = []; let v = 50;
  const add = (n, t) => { if (!n) return; v += n; why.push([n, t]); };
  const cnt = id => st.tiles.filter(t => t.b && t.b.id === id && !t.b.left).length;
  add(Math.min(16, cnt('chapel') * 4), 'Capillas');
  add(Math.min(12, cnt('tavern') * 4), 'Tabernas');
  add(Math.min(6, cnt('graveyard') * 2), 'Cementerios');
  const lv2 = st.tiles.filter(t => t.b && t.b.id === 'house' && (t.b.lvl || 1) === 2).length, lv3 = st.tiles.filter(t => t.b && t.b.id === 'house' && (t.b.lvl || 1) === 3).length;
  add(Math.min(12, lv2 + lv3 * 2), 'Viviendas dignas');
  if (lv3 && st.res.bread <= 0) add(-8, 'Las casonas no tienen pan');
  else if (st.res.bread > 0 && cnt('bakery')) add(6, 'Pan fresco');
  if (st.res.food <= 0) add(-15, 'Hambre');
  if (CM.isWinter(st)) add(-5, 'Invierno');
  if (st.weather === 'storm') add(-3, 'Tormenta');
  for (const k in st.laws || {}) add(CM.LAWS[k].mood, 'Ley: ' + CM.LAWS[k].n);
  if (st.rel) add(Math.round((st.rel.people - 50) / 5), 'Relación con el pueblo');
  (st.moodBuffs || []).forEach(b => { if (b.until >= st.day) add(b.v, b.n); });
  return { v: Math.max(0, Math.min(100, v)), why };
};
CM.moodBuff = (st, v, days, n) => { (st.moodBuffs = st.moodBuffs || []).push({ v, until: st.day + days, n }); };
CM.moodLv = st => { const m = st.mood ?? 60; let L = CM.MOOD_LV[0]; CM.MOOD_LV.forEach(l => { if (m >= l.min) L = l; }); return L; };
CM.signLaw = function (st, k) {
  const L = CM.LAWS[k];
  if (!L || CM.law(st, k) || (L.ex && CM.law(st, L.ex)) || st.day < (st.lawReady || 1) || !CM.afford(st, L.cost)) return false;
  CM.pay(st, L.cost); st.laws[k] = st.day; st.lawReady = st.day + CM.LAW_COOLDOWN;
  CM.log(st, `Firmaste la ley: ${L.n}.`, 'big');
  st.ev.push({ t: 'law', k });
  return true;
};

/* rendimiento diario de una casilla, con desglose */
CM.yieldOf = function (st, i, detail) {
  const T = st.tiles[i];
  const out = { food: 0, gold: 0, faith: 0, prod: 0, bread: 0, tools: 0 }, why = [];
  if (!T.b || T.b.left > 0) return detail ? { y: out, why } : out;
  const B = CM.BUILD[T.b.id];
  if (T.b.id === 'house') { const L = CM.HOUSE_LV[T.b.lvl || 1]; out.food = L.food; out.gold = L.gold; out.faith = L.faith || 0; out.bread = L.bread || 0; }
  else for (const k in B.y) out[k] += B.y[k];
  if (T.b.dmg && T.b.dmg >= st.day) { why.push('Dañado: no produce'); const z = { food: Math.min(0, out.food), gold: 0, faith: 0, prod: 0, bread: 0, tools: 0 }; return detail ? { y: z, why } : z; }
  const nbs = CM.nb(st, i);
  (B.adj || []).forEach(a => {
    let cnt = 0;
    const [kind, key] = a.k.split(':');
    if (kind === 'self') cnt = T.f === key ? 1 : 0;
    else nbs.forEach(j => { const t = st.tiles[j]; if (kind === 'b' && t.b && t.b.id === key && !t.b.left) cnt++; if (kind === 't' && t.t === key) cnt++; if (kind === 'f' && t.f === key && t.ex) cnt++; });
    if (a.max) cnt = Math.min(cnt, a.max);
    if (cnt) { out[a.r] += cnt * a.n; why.push(`${a.n * cnt > 0 ? '+' : ''}${a.n * cnt} ${CM.RES[a.r].n.toLowerCase()} · ${adjName(a.k)}${cnt > 1 ? ' ×' + cnt : ''}`); }
  });
  const add = (r, n, why_) => { if (!n) return; out[r] += n; why.push(`${n > 0 ? '+' : ''}${n} ${CM.RES[r].n.toLowerCase()} · ${why_}`); };
  const id = T.b.id;
  // facción y tecnologías
  if (id === 'wood' && st.faction === 'norte') add('prod', 1, 'Clanes del Norte');
  if ((id === 'market' || id === 'tavern') && st.faction === 'arena') add('gold', 1, 'Sultanato');
  if (id === 'farm' && CM.has(st, 'rotate')) add('food', 1, 'Rotación');
  if (id === 'mine' && CM.has(st, 'mason')) add('prod', 1, 'Mampostería');
  // decretos
  const D = k => 'Decreto: ' + CM.DECREES[k].n.toLowerCase();
  if (id === 'farm' && CM.dec(st, 'harvest')) add('food', 1, D('harvest'));
  if (id === 'wood' && CM.dec(st, 'forest')) add('prod', 1, D('forest'));
  if (id === 'chapel' && CM.dec(st, 'tithe')) add('faith', 2, D('tithe'));
  if (id === 'tavern' && CM.dec(st, 'tithe')) add('gold', -1, D('tithe'));
  if (id === 'house' && CM.dec(st, 'hearth')) { add('gold', 1, D('hearth')); add('food', -1, D('hearth')); }
  if (id === 'mine' && CM.dec(st, 'mining')) add('gold', 2, D('mining'));
  if (id === 'market' && CM.dec(st, 'fair')) add('gold', 2, D('fair'));
  if (id === 'camp' && CM.dec(st, 'shrine')) add('faith', 2, D('shrine'));
  if (id === 'camp' && CM.dec(st, 'granary')) add('gold', -2, D('granary'));
  if (id === 'camp' && CM.dec(st, 'austerity')) add('food', -1, D('austerity'));
  // lúpulo vecino de tabernas
  if (id === 'tavern') { const n = nbs.filter(j => { const b = st.tiles[j].b; return b && b.id === 'farm' && !b.left && b.crop === 'hops' && CM.cropOk(st, 'hops'); }).length; add('gold', 2 * n, 'lúpulo vecino' + (n > 1 ? ' ×' + n : '')); }
  // cultivo y clima
  if (id === 'farm') {
    const crop = T.b.crop || 'wheat', C = CM.CROPS[crop];
    const winterOk = st.faction === 'norte' && CM.isWinter(st);
    if (!CM.cropOk(st, crop) && !winterOk && !CM.dec(st, 'granary')) {
      const food = Math.min(out.food, 1);
      why.length = 0; why.push(`${C.n} fuera de estación: sembrá otro cultivo`);
      out.food = food; out.gold = 0; out.faith = 0; out.prod = 0;
      return detail ? { y: out, why, wither: true } : out;
    }
    for (const r in C.y) add(r, C.y[r], C.n.toLowerCase());
    if (st.weather === 'rain') add('food', 1, 'lluvia');
    const bad = (st.weather === 'drought' || st.weather === 'snow') && crop !== 'turnip' && !CM.dec(st, 'granary');
    if (bad) {
      const gran = st.tiles.some(t => t.b && t.b.id === 'granary' && !t.b.left);
      const loss = Math.floor(Math.max(0, out.food) * (gran ? 0.25 : 0.5));
      add('food', -loss, CM.WEATHER[st.weather].n.toLowerCase());
    }
  }
  if (id === 'wood' && st.weather === 'snow') add('prod', -1, 'nevada');
  // cadenas de producción
  if (id === 'bakery') { if (nbs.some(j => { const b = st.tiles[j].b; return b && b.id === 'windmill' && !b.left; })) { add('food', -2, 'harina'); add('bread', 2, 'horno'); } else why.push('Necesita un molino de viento al lado'); }
  if (id === 'smithy') { if (hasNear(st, i, 'mine', 2)) { add('gold', -1, 'carbón'); add('prod', -2, 'hierro'); add('tools', 1, 'forja'); } else why.push('Necesita una mina a 2 casillas o menos'); }
  // leyes
  const LW = k => 'Ley: ' + CM.LAWS[k].n.toLowerCase();
  if (id === 'house' && CM.law(st, 'ration')) add('food', 1, LW('ration'));
  if (id === 'house' && CM.law(st, 'feast')) add('food', -1, LW('feast'));
  if (CM.law(st, 'overtime')) { if (id === 'farm') add('food', 1, LW('overtime')); if (id === 'wood') add('prod', 1, LW('overtime')); if (id === 'mine') add('gold', 1, LW('overtime')); }
  if (CM.law(st, 'rest')) { if (id === 'wood') add('prod', -1, LW('rest')); if (id === 'mine') add('gold', -1, LW('rest')); }
  if (id === 'chapel' && CM.law(st, 'sermons')) add('faith', 2, LW('sermons'));
  if (id === 'chapel' && CM.law(st, 'freedom')) add('faith', -1, LW('freedom'));
  if (id === 'farm' && CM.law(st, 'harvesttax')) add('gold', 1, LW('harvesttax'));
  if (id === 'camp' && CM.law(st, 'opendoors')) add('food', -1, LW('opendoors'));
  return detail ? { y: out, why } : out;
};
function adjName(k) {
  const [kind, key] = k.split(':');
  if (kind === 'b') return CM.BUILD[key].n.toLowerCase();
  if (kind === 't') return CM.TERRAIN[key].n.toLowerCase();
  if (kind === 'f' || kind === 'self') return CM.FEATURES[key].n.toLowerCase();
  return key;
}
CM.daily = function (st) {
  const pos = { food: 0, gold: 0, faith: 0, prod: 0, bread: 0, tools: 0 }, neg = { food: 0, gold: 0, faith: 0, prod: 0, bread: 0, tools: 0 };
  st.tiles.forEach((t, i) => { if (t.b) { const y = CM.yieldOf(st, i); for (const k in pos) { if (y[k] > 0) pos[k] += y[k]; else neg[k] += y[k] || 0; } } });
  const m = CM.moodLv(st).m, s = {};
  for (const k in pos) s[k] = (k === 'bread' || k === 'tools' ? pos[k] : Math.round(pos[k] * m)) + neg[k];
  return s;
};

/* ---------- acciones sobre casillas ---------- */
CM.tileActions = function (st, i) {
  const T = st.tiles[i], out = [];
  if (!T.ex) {
    const adj = CM.nb(st, i, false).some(j => st.tiles[j].ex);
    if (adj && !st.explore.some(e => e.i === i)) out.push({ k: 'explore', n: 'Explorar', cost: { food: CM.exploreCost(st) }, d: `Tarda ${CM.exploreDays(st)} día${CM.exploreDays(st) > 1 ? 's' : ''} y ocupa a 1 habitante.` });
    return out;
  }
  if (T.t === 'forest' && !T.b) out.push({ k: 'chop', n: 'Talar', gain: { prod: 6 }, d: 'Da madera. El bosque vuelve a crecer si dejás la casilla vacía.' });
  if ((T.f === 'cows' || T.f === 'chickens' || T.f === 'deer') && !T.b) out.push({ k: 'hunt', n: 'Cazar', gain: { food: T.f === 'cows' ? 8 : 5 }, d: 'Comida al instante. Los animales vuelven con el tiempo.' });
  if (T.f === 'chest') out.push({ k: 'chest', n: 'Abrir cofre', d: 'Oro, comida o materiales.' });
  if (T.f === 'ruins') out.push({ k: 'ruins', n: 'Investigar', d: 'Conocimiento o materiales antiguos.' });
  if (T.f === 'settlers') out.push({ k: 'settlers', n: 'Recibir viajeros', cost: { food: 4 }, d: '+2 habitantes.' });
  if (T.f === 'village') { const m = CM.dec(st, 'fair') ? 1.5 : 1; out.push({ k: 'trade', n: 'Comerciar', cost: { food: 6 }, gain: { gold: Math.round(8 * m) }, d: 'Cambiar comida por oro. Se puede repetir.' }, { k: 'trade2', n: 'Comprar víveres', cost: { gold: 6 }, gain: { food: Math.round(9 * m) }, d: 'Cambiar oro por comida.' }); }
  if ((T.f === 'wolves' || T.f === 'bandits') && (st.heroes || []).some(h => CM.ready(st, h))) out.push({ k: 'fight', n: 'Atacar con héroes', d: 'Combate por turnos. Si ganan: botín y experiencia.' });
  if (T.f === 'wolves') out.push({ k: 'wolves', n: 'Ahuyentar lobos', cost: CM.protectedTile(st, i) ? {} : { people: 1 }, gain: { food: 3 }, d: CM.protectedTile(st, i) ? 'La guardia de la torre se encarga.' : 'Un habitante no vuelve de la cacería.' });
  if (T.f === 'bandits') out.push({ k: 'bandits', n: 'Expulsar bandidos', cost: CM.dec(st, 'garrison') ? {} : CM.protectedTile(st, i) ? { people: 1 } : { people: 3 }, gain: { gold: 15 }, d: 'Recuperás el botín, pero hay bajas.' });
  if (T.f === 'obelisk') out.push({ k: 'obelisk', n: 'Tocar el obelisco', d: 'Una bendición o una maldición.' });
  if (T.b && T.b.id !== 'camp') out.push({ k: 'demolish', n: 'Demoler', d: 'Libera a los trabajadores. No devuelve recursos.' });
  return out;
};

CM.doAction = function (st, i, k) {
  const T = st.tiles[i];
  const a = CM.tileActions(st, i).find(x => x.k === k);
  if (!a) return false;
  if (a.cost && !CM.afford(st, a.cost)) return false;
  if (k === 'explore') {
    if (st.explore.length >= CM.explorers(st) || st.people < 1) return false;
    CM.pay(st, a.cost); st.people -= 1;
    st.explore.push({ i, done: st.day + CM.exploreDays(st) });
    st.ev.push({ t: 'explore', i });
    return true;
  }
  if (a.cost) CM.pay(st, a.cost);
  const gain = g => { for (const r in g) st.res[r] += g[r]; st.ev.push({ t: 'gain', i, g }); };
  switch (k) {
    case 'chop': T.t = 'grass'; T.f = 'stump'; T.regrow = st.day + (CM.dec(st, 'forest') ? 5 : 10); gain(a.gain); break;
    case 'hunt': T.back = { f: T.f, day: st.day + 10 }; T.f = null; gain(a.gain); break;
    case 'chest': {
      const r = CM.rnd(st), g = r < 0.45 ? { gold: CM.ri(st, 10, 18) } : r < 0.75 ? { food: CM.ri(st, 10, 16) } : { prod: CM.ri(st, 10, 16) };
      T.f = null; gain(g); CM.log(st, 'Abriste un cofre: ' + fmtRes(g) + '.'); break;
    }
    case 'ruins': {
      T.f = null;
      if (CM.rnd(st) < 0.6) { st.tp += 2; st.ev.push({ t: 'gain', i, g: { tp: 2 } }); CM.log(st, 'Las ruinas guardaban escritos antiguos: +2 de saber.'); }
      else { gain({ prod: 12, gold: 6 }); CM.log(st, 'Rescatás piedra y metal de las ruinas.'); }
      break;
    }
    case 'settlers': T.f = null; st.people += 2; st.pop += 2; st.ev.push({ t: 'gain', i, g: { people: 2 } }); CM.log(st, 'Dos viajeros se suman a tu comarca.'); break;
    case 'trade': case 'trade2': gain(a.gain); break;
    case 'wolves': T.f = null; gain(a.gain); CM.log(st, a.cost.people ? 'Ahuyentaste a los lobos, pero perdiste a un habitante.' : 'La guardia ahuyentó a los lobos.'); break;
    case 'bandits': T.f = null; gain(a.gain); CM.log(st, 'Expulsaste a los bandidos y recuperaste su botín.'); break;
    case 'obelisk': {
      T.f = null;
      if (CM.rnd(st) < 0.6) { const g = { faith: 12, gold: 8 }; gain(g); CM.log(st, 'El obelisco brilla con calidez: +12 fe, +8 oro.', 'good'); }
      else { const lose = Math.min(st.res.food, 10); st.res.food -= lose; st.ev.push({ t: 'gain', i, g: { food: -lose } }); CM.log(st, 'Una sombra sale del obelisco y pudre las provisiones: −' + lose + ' comida.', 'bad'); }
      break;
    }
    case 'demolish': CM.demolish(st, i); break;
  }
  return true;
};
function fmtRes(g) { return Object.entries(g).map(([k, v]) => `${v > 0 ? '+' : ''}${v} ${k === 'people' ? 'habitantes' : k === 'tp' ? 'saber' : CM.RES[k].n.toLowerCase()}`).join(', '); }
CM.fmtRes = fmtRes;

/* ---------- tecnologías ---------- */
CM.buyTech = function (st, t) {
  if (st.techs[t] || st.tp < CM.techCost(st)) return false;
  st.tp -= CM.techCost(st); st.techBought++; st.techs[t] = 1;
  CM.log(st, `Aprendiste ${CM.TECHS[t].n}.`, 'good');
  st.ev.push({ t: 'tech', tech: t });
  return true;
};

/* ---------- tributo ---------- */
CM.canPayTribute = st => CM.afford(st, st.tribute.amount);
CM.payTribute = function (st) {
  if (!CM.canPayTribute(st)) return false;
  CM.pay(st, st.tribute.amount);
  st.stats.tributes++;
  CM.log(st, `Pagaste el tributo n.º ${st.stats.tributes} al Rey.`, 'good');
  st.ev.push({ t: 'tribute' });
  if (st.goal && st.stats.tributes >= st.goal) { st.over = true; st.won = true; st.ev.push({ t: 'over', won: true }); return true; }
  st.tribute = makeTribute(st, st.tribute.n + 1);
  if (st.pending && st.pending.k === 'tribute') st.pending = null;
  st.pending = { k: 'decree', opts: decreeOptions(st) };
  st.ev.push({ t: 'decree' });
  return true;
};
CM.postpone = function (st) {
  if (CM.postsLeft(st) <= 0) return false;
  st.posts = (st.posts || 0) + 1;
  st.tribute.post++;
  st.tribute.due = st.day + 4;
  for (const k in st.tribute.amount) st.tribute.amount[k] = Math.ceil(st.tribute.amount[k] * 1.2);
  CM.log(st, `Postergaste el tributo. El Rey exige un 20% más (${CM.postsLeft(st)} prórrogas restantes).`, 'bad');
  st.pending = null;
  return true;
};
CM.postsLeft = st => CM.MAX_POSTPONE + (st.extraPosts || 0) - (st.posts || 0);
const REPEAT = { mercy: 1, settlers: 1, school: 1, clemency: 1 };
function decreeOptions(st) {
  const pool = Object.keys(CM.DECREES).filter(k => REPEAT[k] || !CM.dec(st, k));
  const out = [];
  while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(CM.rnd(st) * pool.length), 1)[0]);
  return out;
}
CM.chooseDecree = function (st, k) {
  const p = st.pending;
  if (!p || p.k !== 'decree' || !p.opts.includes(k)) return false;
  st.decrees[k] = (st.decrees[k] || 0) + 1;
  if (k === 'mercy') for (const r in st.tribute.amount) st.tribute.amount[r] = Math.max(1, Math.floor(st.tribute.amount[r] * 0.7));
  if (k === 'settlers') { st.people += 4; st.pop += 4; st.res.food = Math.max(0, st.res.food - 6); }
  if (k === 'school') st.tp += 3;
  if (k === 'clemency') st.extraPosts = (st.extraPosts || 0) + 1;
  CM.log(st, `Decreto real: ${CM.DECREES[k].n}.`, 'big');
  st.pending = null;
  st.ev.push({ t: 'decree-done', k });
  return true;
};
CM.setCrop = function (st, i, crop) {
  const T = st.tiles[i];
  if (!T.b || T.b.id !== 'farm' || T.b.crop === crop) return false;
  const seed = CM.CROPS[crop].seed;
  if (st.res.gold < seed) return false;
  st.res.gold -= seed; T.b.crop = crop;
  st.ev.push({ t: 'crop', i, crop });
  return true;
};
CM.farmLook = (st, T) => { const c = T.b.crop || 'wheat'; return CM.cropOk(st, c) || (st.faction === 'norte' && CM.isWinter(st)) || CM.dec(st, 'granary') ? c : 'dead'; };
CM.withered = st => st.tiles.filter(t => t.b && t.b.id === 'farm' && !t.b.left && !CM.cropOk(st, t.b.crop || 'wheat')).length;

/* ---------- eventos ---------- */
const EVENTS = [
  { k: 'plague', w: 2, min: 8, t: 'Plaga', d: st => CM.dec(st, 'shrine') ? 'Una fiebre recorre las casas, pero el santuario protege a la gente.' : `Una fiebre recorre las casas. Si no la atendés, morirán ${CM.has(st, 'med') ? 1 : 2} habitantes.`,
    ch: st => [{ n: 'Rezar y cuidar a los enfermos', cost: { faith: 8 }, fx: () => CM.log(st, 'La fe de la comarca contuvo la plaga.') },
      { n: 'Dejar que pase', fx: () => { const n = CM.dec(st, 'shrine') ? 0 : Math.min(st.people, CM.has(st, 'med') ? 1 : 2); if (!n) { CM.log(st, 'La fiebre pasó sin víctimas.'); return; } st.people -= n; st.pop -= n; CM.moodBuff(st, -8, 6, 'Duelo por la plaga'); CM.log(st, `La plaga se llevó ${n} habitante${n > 1 ? 's' : ''}.`, 'bad'); } }] },
  { k: 'refugees', w: 3, min: 3, t: 'Refugiados', d: () => 'Un grupo de cuatro refugiados pide asilo. Traen hambre, pero también manos para trabajar.',
    ch: st => [{ n: 'Recibirlos', cost: { food: 8 }, fx: () => { st.people += 4; st.pop += 4; CM.log(st, 'Cuatro refugiados se suman a la comarca.', 'good'); } }, { n: 'Rechazarlos', fx: () => CM.log(st, 'Los refugiados siguen su camino.') }] },
  { k: 'merchant', w: 3, min: 2, t: 'Mercader viajero', d: () => 'Un mercader llega con su carreta cargada.',
    ch: st => [{ n: 'Vender comida', cost: { food: 10 }, fx: () => { st.res.gold += 12; } }, { n: 'Comprar materiales', cost: { gold: 10 }, fx: () => { st.res.prod += 14; } }, { n: 'No comprar nada', fx: () => { } }] },
  { k: 'harvest', w: 2, min: 4, t: 'Cosecha abundante', d: () => 'Los campos dieron más de lo esperado.', ch: st => [{ n: 'Guardar todo (+12 comida)', fx: () => { st.res.food += 12; } }, { n: 'Hacer una fiesta (+8 fe, +4 comida)', fx: () => { st.res.faith += 8; st.res.food += 4; } }] },
  { k: 'fire', w: 2, min: 10, t: 'Incendio', d: () => 'Una chispa prendió fuego un depósito de madera.',
    ch: st => [{ n: 'Apagarlo entre todos', cost: { food: 6 }, fx: () => CM.log(st, 'El fuego se apagó a tiempo.') }, { n: 'Dejar que se consuma', fx: () => { const l = Math.min(st.res.prod, 12); st.res.prod -= l; CM.log(st, `El incendio consumió ${l} de producción.`, 'bad'); } }] },
  { k: 'bandits', w: 2, min: 9, t: 'Asaltantes', d: st => `Unos asaltantes exigen ${10 + st.stats.tributes * 3} de oro para no saquear la comarca.`,
    ch: st => { const g = 10 + st.stats.tributes * 3; return [{ n: 'Pagar', cost: { gold: g }, fx: () => { } }, { n: 'Resistir', fx: () => { const prot = st.tiles.some(t => t.b && t.b.id === 'tower' && !t.b.left); if (prot) CM.log(st, 'La torre de guardia hizo huir a los asaltantes.', 'good'); else { const n = Math.min(2, st.people); st.people -= n; st.pop -= n; const l = Math.min(st.res.gold, 6); st.res.gold -= l; CM.log(st, `Los asaltantes se llevaron ${l} de oro y ${n} habitantes murieron defendiendo.`, 'bad'); } } }]; } },
  { k: 'pilgrims', w: 2, min: 5, t: 'Peregrinos', d: () => 'Peregrinos camino al santuario piden refugio por una noche.', ch: st => [{ n: 'Darles alojamiento', cost: { food: 4 }, fx: () => { st.res.faith += 10; } }, { n: 'Cobrarles la estadía', fx: () => { st.res.gold += 6; st.res.faith = Math.max(0, st.res.faith - 3); } }] },
  { k: 'wolfpack', w: 2, min: 7, t: 'Aullidos', d: () => 'Una manada de lobos bajó al bosque cercano.', ch: st => [{ n: 'Ojalá se vayan…', fx: () => spawnWolves(st) }] },
  { k: 'gift', w: 1, min: 6, t: 'Carta del Rey', d: () => 'El Rey está conforme con la comarca y envía un obsequio.', ch: st => [{ n: 'Aceptar con gratitud', fx: () => { st.res.gold += 10; st.res.faith += 4; } }] },
  { k: 'scholar', w: 1, min: 6, t: 'Sabio errante', d: () => 'Un sabio ofrece enseñar a los niños a cambio de oro.', ch: st => [{ n: 'Pagarle (+2 saber)', cost: { gold: 10 }, fx: () => { st.tp += 2; } }, { n: 'Despedirlo', fx: () => { } }] },
];
const bestFarm = st => st.tiles.reduce((m, t, i) => t.b && t.b.id === 'farm' && !t.b.left ? Math.max(m, CM.yieldOf(st, i).food) : m, 0);
EVENTS.push(
  { k: 'fest0', w: 0, fest: 1, t: 'Feria de las Flores', d: () => 'La primavera llegó y los vecinos quieren celebrar con flores y música.',
    ch: st => [{ n: 'Celebrar: +8 fe y 2 habitantes nuevos', cost: { food: 6 }, fx: () => { CM.moodBuff(st, 8, 8, 'Feria de las Flores'); st.res.faith += 8; st.people += 2; st.pop += 2; CM.log(st, 'La Feria de las Flores atrajo a dos familias nuevas.', 'good'); } },
      { n: 'Este año no (−3 fe, el pueblo se desanima)', fx: () => { st.res.faith = Math.max(0, st.res.faith - 3); CM.moodBuff(st, -5, 6, 'Sin feria'); } }] },
  { k: 'fest1', w: 0, fest: 1, t: 'Festival del Sol', d: () => 'El día más largo del año. La gente quiere una fiesta junto al fuego.',
    ch: st => [{ n: 'Hacer la fiesta: +12 fe y 1 de saber', cost: { gold: 8 }, fx: () => { st.res.faith += 12; st.tp += 1; CM.moodBuff(st, 8, 8, 'Festival del Sol'); } },
      { n: 'Aprovechar el día para trabajar: +6 producción', fx: () => { st.res.prod += 6; } }] },
  { k: 'fest2', w: 0, fest: 1, t: 'Feria de la Cosecha', d: st => `Las aldeas de la región presentan sus mejores cosechas. Tu mejor granja rinde ${bestFarm(st)} de comida por día.`,
    ch: st => { const f = bestFarm(st); return [{ n: `Presentar tu mejor cosecha: +${f * 3} oro`, fx: () => { st.res.gold += f * 3; CM.log(st, f >= 6 ? 'Tu cosecha ganó el primer premio de la feria.' : 'Tu cosecha recibió una mención.', f >= 6 ? 'good' : ''); } },
      { n: 'Vender comida en la feria: +14 oro', cost: { food: 10 }, fx: () => { st.res.gold += 14; } }]; } },
  { k: 'fest3', w: 0, fest: 1, t: 'Fiesta de las Luces', d: () => 'En la noche más larga, la aldea cuelga faroles para espantar el frío.',
    ch: st => [{ n: 'Encender faroles: +10 fe y 2 de saber', cost: { prod: 10 }, fx: () => { st.res.faith += 10; st.tp += 2; CM.moodBuff(st, 10, 8, 'Fiesta de las Luces'); } },
      { n: 'Quedarse en casa', fx: () => { } }] },
);
function spawnWolves(st) {
  const cand = st.tiles.map((t, i) => i).filter(i => st.tiles[i].ex && st.tiles[i].t === 'forest' && !st.tiles[i].f && !st.tiles[i].b && !CM.protectedTile(st, i));
  if (cand.length) { const i = CM.pick(st, cand); st.tiles[i].f = 'wolves'; st.ev.push({ t: 'spawn', i }); CM.log(st, 'Hay lobos en el bosque.', 'bad'); }
}
CM.rollEvent = function (st) {
  const pool = EVENTS.filter(e => e.w > 0 && st.day >= e.min);
  const tot = pool.reduce((a, e) => a + e.w, 0);
  let r = CM.rnd(st) * tot;
  for (const e of pool) { r -= e.w; if (r <= 0) return e; }
  return pool[0];
};
CM.eventView = function (st, e) {
  const chs = e.ch(st).map(c => ({ n: c.n, cost: c.cost, ok: !c.cost || CM.afford(st, c.cost) }));
  return { k: e.k, t: e.t, d: e.d(st), chs };
};
CM.chooseEvent = function (st, idx) {
  const p = st.pending;
  if (!p || p.k !== 'event') return;
  const e = EVENTS.find(x => x.k === p.e);
  const c = e.ch(st)[idx];
  if (c.cost && !CM.afford(st, c.cost)) return;
  if (c.cost) CM.pay(st, c.cost);
  c.fx();
  st.pending = null;
  st.ev.push({ t: 'event-done' });
};

/* ---------- avance del día ---------- */
CM.endDay = function (st) {
  if (st.over || st.pending) return;
  const day = st.day;
  // obras
  st.tiles.forEach((t, i) => {
    if (t.b && t.b.left > 0) {
      t.b.left--;
      if (!t.b.left) {
        const B = CM.BUILD[t.b.id];
        st.stats.built++; st.tp += 1;
        if (t.b.id === 'house') { t.b.lvl = 1; const p = CM.houseCap(st, 1); st.people += p; st.pop += p; }
        if (t.b.id === 'lighthouse') CM.nb(st, i).concat(CM.nb(st, i).flatMap(j => CM.nb(st, j))).forEach(j => { if (!st.tiles[j].ex) { st.tiles[j].ex = 1; st.stats.explored++; } });
        CM.log(st, `${B.n} terminado. +1 de saber.`);
        st.ev.push({ t: 'done', i, id: t.b.id });
      }
    }
  });
  // exploraciones
  st.explore = st.explore.filter(e => {
    if (st.weather === 'storm') { e.done++; return true; }
    if (day + 1 < e.done) return true;
    const T = st.tiles[e.i];
    T.ex = 1; st.people += 1; st.stats.explored++;
    if (T.f) st.stats.found++;
    CM.log(st, T.f ? `Exploraste ${CM.TERRAIN[T.t].n.toLowerCase()}: ${CM.FEATURES[T.f].n.toLowerCase()}.` : `Exploraste ${CM.TERRAIN[T.t].n.toLowerCase()}.`);
    st.ev.push({ t: 'revealed', i: e.i, f: T.f });
    return false;
  });
  // producción
  const y = CM.daily(st);
  for (const k in y) st.res[k] += y[k];
  st.ev.push({ t: 'yield', y });
  // biblioteca
  st.tiles.forEach(t => { if (t.b && t.b.id === 'library' && !t.b.left && day % 4 === 0) { st.tp++; } });
  // hambre
  if (st.res.food < 0) {
    st.res.food = 0;
    CM.moodBuff(st, -5, 3, 'Hambre reciente');
    if (st.people > 0) { st.people--; st.pop--; CM.log(st, 'Falta comida: un habitante abandona la comarca.', 'bad'); }
    else {
      const farms = st.tiles.filter(t => t.b && t.b.id !== 'camp' && !t.b.left && t.b.work > 0);
      if (farms.length) { const t = CM.pick(st, farms); t.b.work--; st.pop--; CM.log(st, 'Falta comida: un trabajador abandona su puesto.', 'bad'); }
    }
    st.ev.push({ t: 'hunger' });
  }
  ['gold', 'faith', 'prod', 'bread', 'tools'].forEach(k => { if ((st.res[k] || 0) < 0) st.res[k] = 0; });
  // ánimo
  const mt = CM.moodTarget(st).v;
  st.mood = st.mood ?? 60;
  st.mood += Math.max(-4, Math.min(4, mt - st.mood));
  st.moodBuffs = (st.moodBuffs || []).filter(b => b.until >= day);
  if (st.mood < 25 && st.people > 0 && CM.rnd(st) < 0.25) { st.people--; st.pop--; CM.log(st, 'El pueblo está furioso: una familia se fue de la comarca.', 'bad'); }
  if (CM.law(st, 'opendoors') && day % 6 === 0) { st.people++; st.pop++; CM.log(st, 'Llegó un habitante nuevo por las puertas abiertas.', 'good'); }
  // bosques y animales vuelven
  st.tiles.forEach(t => {
    if (t.f === 'stump' && !t.b && t.regrow <= day) { t.t = 'forest'; t.f = null; }
    if (t.back && t.back.day <= day && !t.b && !t.f) { t.f = t.back.f; t.back = null; }
  });
  // amenazas
  st.tiles.forEach((t, i) => {
    if (!t.ex || CM.law(st, 'curfew')) return;
    if (t.f === 'wolves' && (day + i) % 3 === 0 && !CM.protectedTile(st, i)) {
      const targets = CM.nb(st, i).filter(j => st.tiles[j].b && st.tiles[j].b.id !== 'camp' && !st.tiles[j].b.left && !CM.protectedTile(st, j));
      if (targets.length) { const j = CM.pick(st, targets); st.tiles[j].b.dmg = day + 3; CM.log(st, `Los lobos atacaron: ${CM.BUILD[st.tiles[j].b.id].n.toLowerCase()} dañado por 3 días.`, 'bad'); st.ev.push({ t: 'attack', i: j }); }
    }
    if (t.f === 'bandits' && (day + i) % 5 === 0 && !CM.protectedTile(st, i)) {
      const l = Math.min(st.res.gold, 5); if (l) { st.res.gold -= l; CM.log(st, `Los bandidos robaron ${l} de oro.`, 'bad'); st.ev.push({ t: 'attack', i }); }
    }
  });
  (CM.DAY_HOOKS || []).forEach(f => f(st, day));
  // clima
  const winter = CM.isWinter(st);
  const r = CM.rnd(st);
  st.weather = winter ? (r < 0.4 ? 'snow' : r < 0.5 ? 'storm' : 'clear') : (r < 0.62 ? 'clear' : r < 0.82 ? 'rain' : r < 0.94 ? 'drought' : 'storm');
  st.day++;
  if (CM.season(st) !== CM.season(Object.assign({}, st, { day: st.day - 1 }))) {
    const w = CM.withered(st);
    CM.log(st, `Comienza ${CM.SEASONS[CM.season(st)].n.toLowerCase()}.` + (w ? ` ${w} granja${w > 1 ? 's tienen' : ' tiene'} el cultivo fuera de estación.` : ''), 'big');
    st.ev.push({ t: 'season', withered: w });
  }
  // tributo
  if (st.day >= st.tribute.due) {
    st.pending = { k: 'tribute' };
    st.ev.push({ t: 'tribute-due' });
    if (!CM.canPayTribute(st) && CM.postsLeft(st) <= 0) { st.over = true; st.won = false; st.ev.push({ t: 'over', won: false }); }
    return;
  }
  for (const f of CM.PENDING_HOOKS || []) if (f(st)) return;
  // festival de la estación
  if ((st.day - 1) % CM.SEASON_LEN + 1 === CM.FESTIVAL_DAY) {
    st.pending = { k: 'event', e: 'fest' + CM.season(st) };
    st.ev.push({ t: 'event', e: st.pending.e });
    if (st.nextEvent <= st.day + 1) st.nextEvent = st.day + 2;
    return;
  }
  // evento
  if (st.day >= st.nextEvent) {
    const e = CM.rollEvent(st);
    st.pending = { k: 'event', e: e.k };
    st.nextEvent = st.day + CM.ri(st, 4, 7);
    st.ev.push({ t: 'event', e: e.k });
  }
};
CM.loseTribute = function (st) { st.over = true; st.won = false; st.pending = null; st.ev.push({ t: 'over', won: false }); };

CM.score = st => st.stats.tributes * 100 + st.stats.built * 10 + st.pop * 5 + st.stats.explored * 2 + Math.floor((st.res.food + st.res.gold + st.res.faith + st.res.prod) / 5);

CM.serialize = st => JSON.stringify(Object.assign({}, st, { ev: [] }));
CM.deserialize = s => { const st = JSON.parse(s); st.ev = []; return st; };
CM.EVENTS = EVENTS;
})();

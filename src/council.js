/* COMARCA — pedidos de los aldeanos y consejeros (cartas de sí o no) */
'use strict';
(function () {
const CM = (typeof window !== 'undefined' ? window : globalThis).CM;
CM.DAY_HOOKS = CM.DAY_HOOKS || []; CM.PENDING_HOOKS = CM.PENDING_HOOKS || [];
const isFestDay = st => (st.day - 1) % CM.SEASON_LEN + 1 === CM.FESTIVAL_DAY;
const cnt = (st, f) => st.tiles.filter(f).length;
const done = t => t.b && !t.b.left;

/* ================= pedidos ================= */
const NAMES = ['Marta, la panadera', 'Tobías, el pastor', 'Inés, la tejedora', 'Ramiro, el leñador', 'Clara, la partera', 'Fermín, el herrero', 'Lucía, la maestra', 'Bruno, el pescador', 'Olga, la curandera', 'Teo, el carpintero'];
CM.REQS = {
  farms3: { n: 'Tres granjas juntas', d: 'Quiero ver una granja con otras dos pegadas.', ok: st => true,
    prog: st => Math.min(3, Math.max(0, ...st.tiles.map((t, i) => t.b && t.b.id === 'farm' && !t.b.left ? 1 + CM.nb(st, i).filter(j => { const b = st.tiles[j].b; return b && b.id === 'farm' && !b.left; }).length : 0))), need: () => 3 },
  woodland: { n: 'Leñador en el bosque', d: 'Un leñador rodeado por al menos 4 bosques.', ok: st => true,
    prog: st => Math.min(4, Math.max(0, ...st.tiles.map((t, i) => t.b && t.b.id === 'wood' && !t.b.left ? CM.nb(st, i).filter(j => st.tiles[j].t === 'forest').length : 0))), need: () => 4 },
  houses: { n: 'Más viviendas', d: 'Somos muchos y estamos apretados.', ok: st => true,
    prog: st => cnt(st, t => done(t) && t.b.id === 'house'), need: (st, r) => r.base + 2 },
  homes2: { n: 'Viviendas dignas', d: 'Tener 2 viviendas mejoradas a casa o más.', ok: st => st.day > 10,
    prog: st => cnt(st, t => done(t) && t.b.id === 'house' && (t.b.lvl || 1) >= 2), need: () => 2 },
  pantry: { n: 'Despensa llena', d: 'Que no falte comida para el invierno.', ok: st => true,
    prog: st => Math.floor(st.res.food), need: (st, r) => r.base + 25 },
  explore: { n: 'Mapas nuevos', d: 'Explorá 6 casillas más allá de la niebla.', ok: st => true,
    prog: st => st.stats.explored, need: (st, r) => r.base + 6 },
  happy: { n: 'Pueblo alegre', d: 'Que el ánimo llegue a 70.', ok: st => true,
    prog: st => Math.round(st.mood ?? 60), need: () => 70 },
  faith: { n: 'Ofrendas', d: 'Juntá 25 de fe para la procesión.', ok: st => true,
    prog: st => Math.floor(st.res.faith), need: () => 25 },
  lakechapel: { n: 'Capilla junto al agua', d: 'Una capilla con agua al lado, para los bautismos.', ok: st => true,
    prog: st => cnt(st, (t, i) => false) || st.tiles.some((t, i) => done(t) && t.b.id === 'chapel' && CM.nb(st, i).some(j => st.tiles[j].t === 'water')) ? 1 : 0, need: () => 1 },
  bazaar: { n: 'Plaza de mercado', d: 'Un mercado con 3 casas alrededor.', ok: st => CM.has(st, 'trade'),
    prog: st => Math.min(3, Math.max(0, ...st.tiles.map((t, i) => done(t) && t.b.id === 'market' ? CM.nb(st, i).filter(j => { const b = st.tiles[j].b; return b && b.id === 'house' && !b.left; }).length : 0))), need: () => 3 },
  toolsN: { n: 'Herramientas nuevas', d: 'Juntá 5 herramientas en el almacén.', ok: st => CM.has(st, 'smith'),
    prog: st => Math.floor(st.res.tools || 0), need: () => 5 },
  bread: { n: 'Pan para todos', d: 'Juntá 10 de pan.', ok: st => CM.has(st, 'bake'),
    prog: st => Math.floor(st.res.bread || 0), need: () => 10 },
  nowolves: { n: 'Sin lobos', d: 'Que no quede ninguna manada a la vista.', ok: st => st.tiles.some(t => t.ex && t.f === 'wolves'),
    prog: st => st.tiles.some(t => t.ex && t.f === 'wolves') ? 0 : 1, need: () => 1 },
};
function reqReward(st) {
  const r = CM.rnd(st), lvl = 1 + Math.floor(st.day / 20);
  if (r < 0.3) return { gold: 10 + 4 * lvl };
  if (r < 0.5) return { prod: 10 + 4 * lvl };
  if (r < 0.65) return { tp: 2 };
  if (r < 0.8) return { faith: 8 + 3 * lvl };
  return { food: 12 + 4 * lvl, mood: 6 };
}
CM.newRequest = function (st) {
  st.reqs = st.reqs || [];
  const pool = Object.keys(CM.REQS).filter(k => CM.REQS[k].ok(st) && !st.reqs.some(r => r.k === k));
  if (!pool.length) return null;
  const k = CM.pick(st, pool), R = CM.REQS[k];
  const r = { k, who: CM.pick(st, NAMES), due: st.day + CM.ri(st, 9, 13), reward: reqReward(st) };
  r.base = R.prog(st);
  r.need = R.need(st, r);
  if (r.base >= r.need) { r.base = 0; r.need = R.need(st, r); }
  st.reqs.push(r);
  CM.log(st, `${r.who} te hace un pedido: ${R.n}.`, 'big');
  st.ev.push({ t: 'req-new' });
  return r;
};
CM.reqProgress = (st, r) => Math.min(r.need, CM.REQS[r.k].prog(st));
function giveReward(st, g) {
  for (const k in g) { if (k === 'tp') st.tp += g[k]; else if (k === 'mood') CM.moodBuff(st, g[k], 8, 'Pedido cumplido'); else st.res[k] += g[k]; }
}
CM.DAY_HOOKS.push(function reqs(st, day) {
  st.reqs = st.reqs || [];
  if (st.nextReq === undefined) st.nextReq = 4;
  st.reqs = st.reqs.filter(r => {
    if (CM.reqProgress(st, r) >= r.need) {
      giveReward(st, r.reward); st.stats.reqs = (st.stats.reqs || 0) + 1;
      if (st.rel) st.rel.people = Math.min(100, st.rel.people + 4);
      CM.log(st, `Cumpliste el pedido de ${r.who}: ${CM.REQS[r.k].n}. Recompensa: ${CM.fmtRes(Object.fromEntries(Object.entries(r.reward).filter(([k]) => k !== 'mood')))}${r.reward.mood ? ' y ánimo' : ''}.`, 'good');
      st.ev.push({ t: 'req-done', k: r.k });
      return false;
    }
    if (day + 1 > r.due) { CM.moodBuff(st, -4, 6, 'Pedido incumplido'); if (st.rel) st.rel.people = Math.max(0, st.rel.people - 4); CM.log(st, `No cumpliste el pedido de ${r.who}. El pueblo se desanima.`, 'bad'); return false; }
    return true;
  });
  if (day + 1 >= st.nextReq && st.reqs.length < 3) { CM.newRequest(st); st.nextReq = day + 1 + CM.ri(st, 5, 8); }
});

/* ================= consejeros ================= */
CM.ADVISORS = {
  bishop:  { n: 'Obispo Anselmo', role: 'La Iglesia', hat: '#e9e2f5', robe: '#6a3ea0', skin: '#e0a07a', beard: '#cfcbe0' },
  taxman:  { n: 'Recaudador Vidal', role: 'Enviado del Rey', hat: '#2b2335', robe: '#9c3430', skin: '#e0a07a', beard: null },
  farmer:  { n: 'Rosa', role: 'Voz del pueblo', hat: '#e0c06a', robe: '#4f9a3c', skin: '#b8775a', beard: null },
  trader:  { n: 'Baltasar', role: 'Mercader', hat: '#4b5ec6', robe: '#d49b2b', skin: '#8a5d3d', beard: '#3f2a20' },
  captain: { n: 'Capitana Irene', role: 'Guardia', hat: '#9894ae', robe: '#454b64', skin: '#e0a07a', beard: null },
  sage:    { n: 'Elvira', role: 'Sabia', hat: '#2f7354', robe: '#225545', skin: '#e0a07a', beard: '#ffffff' },
};
/* y/n: [texto del botón, efectos]. Efectos: recursos, rel (king/church/people), tp, mood, people */
CM.CARDS = [
  { w: 'bishop', t: 'Quiero una campana de bronce para la capilla. Que se oiga hasta el valle.', y: ['Comprarla', { gold: -10, church: 12, people: 3 }], n: ['No hay oro', { church: -10 }] },
  { w: 'bishop', t: 'Prohibamos abrir la taberna los domingos.', y: ['Prohibirlo', { church: 10, people: -8 }], n: ['Que abra', { church: -6, people: 5 }] },
  { w: 'taxman', t: 'Su Majestad pide un adelanto de 10 de oro. Lo recordará.', y: ['Pagar', { gold: -10, king: 12 }], n: ['Ahora no', { king: -12 }] },
  { w: 'taxman', t: 'Podría «olvidarme» de contar algunas casas… por 6 de oro.', y: ['Sobornarlo', { gold: -6, king: -10, tribute: -0.15 }], n: ['Rechazar', { king: 5 }] },
  { w: 'farmer', t: 'Los chicos necesitan una escuela. ¿Nos dan materiales?', y: ['Construirla', { prod: -8, tp: 1, people: 10 }], n: ['No es momento', { people: -8 }] },
  { w: 'farmer', t: '¡Que bajen los impuestos! Las familias no llegan a fin de mes.', y: ['Devolver oro', { gold: -8, people: 12, king: -6 }], n: ['Ni hablar', { people: -10 }] },
  { w: 'trader', t: 'Traigo especias del sur. Te cambio 18 de comida por 12 de oro.', y: ['Trato hecho', { gold: -12, food: 18 }], n: ['No gracias', {}] },
  { w: 'trader', t: 'Abramos una ruta comercial con el norte. Pongan la madera y yo los contactos.', y: ['Invertir', { prod: -10, route: 1, king: 4 }], n: ['Muy arriesgado', {}] },
  { w: 'captain', t: 'Los caminos no son seguros. Préstenme 2 hombres para patrullar.', y: ['Mandarlos', { pop: -2, king: 6, people: -3 }], n: ['Los necesitamos', { king: -4 }] },
  { w: 'sage', t: 'Puedo descifrar escritos antiguos si me alimentan mientras estudio.', y: ['Alimentarla', { food: -8, tp: 2, church: -4 }], n: ['Ahora no', {}] },
  { w: 'bishop', t: 'Un peregrino dice que vio un milagro en el lago.', y: ['Proclamarlo', { church: 10, faith: 8, king: -4 }], n: ['Desmentirlo', { church: -8, people: 2 }] },
  { w: 'farmer', t: 'Dos familias se pelean por un terreno. ¿Quién decide?', y: ['Repartir parejo', { people: 6, gold: -4 }], n: ['Que se arreglen', { people: -6 }] },
  { w: 'taxman', t: 'El príncipe pasará por la comarca. Espera un banquete digno.', y: ['Preparar banquete', { food: -15, gold: -5, king: 15, people: 4 }], n: ['Algo sencillo', { king: -12 }] },
  { w: 'trader', t: 'Los panaderos quieren el monopolio del pan. Pagarían bien.', y: ['Vender el permiso', { gold: 12, people: -8 }], n: ['Que haya competencia', { people: 3 }] },
  { w: 'bishop', t: 'La curandera usa hierbas paganas. Hay que quemarlas.', y: ['Quemarlas', { church: 8, people: -6 }], n: ['Dejarla trabajar', { church: -8, people: 4 }] },
  { w: 'sage', t: 'Construyamos un observatorio para estudiar las estrellas.', y: ['Construirlo', { prod: -12, tp: 3, church: -6 }], n: ['Es un capricho', { }] },
  { w: 'captain', t: 'Si entrenamos a la gente, la comarca estará más segura.', y: ['Entrenar', { gold: -6, king: 4, people: -2, guard: 1 }], n: ['No hace falta', {}] },
  { w: 'farmer', t: '¡Hay boda en la aldea! ¿Pagamos la fiesta?', y: ['Pagar la fiesta', { food: -6, people: 8, mood: 5 }], n: ['Que la paguen ellos', { people: -4 }] },
  { w: 'bishop', t: 'La capilla necesita un diezmo extra este mes.', y: ['Pagarlo', { gold: -8, church: 10 }], n: ['Ya damos suficiente', { church: -8, people: 3 }] },
  { w: 'taxman', t: 'El Rey necesita soldados para la frontera.', y: ['Mandar 3 jóvenes', { pop: -3, king: 14, people: -8 }], n: ['Pagar en oro', { gold: -12, king: 4 }] },
  { w: 'sage', t: 'Hay un pozo envenenado. Puedo purificarlo con fe y conocimiento.', y: ['Purificarlo', { faith: -6, people: 6, church: 4 }], n: ['Tapar el pozo', { food: -6 }] },
  { w: 'trader', t: 'Te presto 20 de oro. Me devolvés 30 en diez días.', y: ['Aceptar el préstamo', { gold: 20, loan: 30 }], n: ['No me endeudo', {}] },
];
const REL = { king: 'el Rey', church: 'la Iglesia', people: 'el pueblo' };
CM.REL_NAMES = REL;
function ensureRel(st) { if (!st.rel) st.rel = { king: 50, church: 50, people: 50 }; return st.rel; }
CM.cardOK = function (st, fx) {
  for (const k of ['food', 'gold', 'faith', 'prod']) if (fx[k] < 0 && st.res[k] < -fx[k]) return false;
  if (fx.pop && st.people < -fx.pop) return false;
  return true;
};
CM.applyCard = function (st, yes) {
  const p = st.pending; if (!p || p.k !== 'card') return false;
  const C = CM.CARDS[p.c], fx = (yes ? C.y : C.n)[1];
  if (!CM.cardOK(st, fx) && (yes || CM.cardOK(st, C.y[1]))) return false;
  const rel = ensureRel(st);
  for (const k in fx) {
    const v = fx[k];
    if (k in st.res) st.res[k] += v;
    else if (k in rel) rel[k] = Math.max(0, Math.min(100, rel[k] + v));
    else if (k === 'tp') st.tp += v;
    else if (k === 'mood') CM.moodBuff(st, v, 8, 'Fiesta');
    else if (k === 'pop') { st.people += v; st.pop += v; }
    else if (k === 'tribute') for (const r in st.tribute.amount) st.tribute.amount[r] = Math.max(1, Math.floor(st.tribute.amount[r] * (1 + v)));
    else if (k === 'route') st.route = (st.route || 0) + 1;
    else if (k === 'loan') st.loan = { amount: v, due: st.day + 10 };
    else if (k === 'guard') st.guardTrained = (st.guardTrained || 0) + 1;
  }
  ['food', 'gold', 'faith', 'prod'].forEach(k => { if (st.res[k] < 0) st.res[k] = 0; }); if (st.people < 0) { st.pop -= st.people; st.people = 0; }
  CM.log(st, `${CM.ADVISORS[C.w].n}: ${yes ? C.y[0] : C.n[0]}.`);
  st.pending = null;
  st.ev.push({ t: 'card-done' });
  relExtremes(st);
  return true;
};
function relExtremes(st) {
  const rel = ensureRel(st);
  if (rel.king <= 0) { for (const r in st.tribute.amount) st.tribute.amount[r] = Math.ceil(st.tribute.amount[r] * 1.4); rel.king = 25; CM.log(st, 'El Rey te considera un traidor: el próximo tributo sube un 40%.', 'bad'); }
  if (rel.king >= 100) { for (const r in st.tribute.amount) st.tribute.amount[r] = Math.max(1, Math.floor(st.tribute.amount[r] * 0.7)); rel.king = 75; CM.log(st, 'Sos el favorito del Rey: el próximo tributo baja un 30%.', 'good'); }
  if (rel.church <= 0) { st.res.faith = Math.max(0, st.res.faith - 20); CM.moodBuff(st, -10, 8, 'Excomunión'); rel.church = 25; CM.log(st, 'La Iglesia te excomulgó: −20 de fe y el pueblo está inquieto.', 'bad'); }
  if (rel.church >= 100) { st.res.faith += 20; rel.church = 75; CM.log(st, 'La Iglesia bendice la comarca: +20 de fe.', 'good'); }
  if (rel.people <= 0) { const n = Math.min(3, st.people); st.people -= n; st.pop -= n; CM.moodBuff(st, -10, 6, 'Revuelta'); rel.people = 25; CM.log(st, `¡Revuelta! ${n} habitantes se van y el pueblo está furioso.`, 'bad'); }
  if (rel.people >= 100) { CM.moodBuff(st, 12, 10, 'Ídolo del pueblo'); rel.people = 75; CM.log(st, 'El pueblo te adora: +12 de ánimo por 10 días.', 'good'); }
}
CM.DAY_HOOKS.push(function relDaily(st, day) {
  const rel = ensureRel(st);
  if (st.route) st.res.gold += st.route;
  // la Iglesia influye en la fe de las capillas
  const ch = st.tiles.filter(t => t.b && t.b.id === 'chapel' && !t.b.left).length;
  if (ch && rel.church >= 70) st.res.faith += ch; if (ch && rel.church <= 30) st.res.faith = Math.max(0, st.res.faith - ch);
  if (st.loan && day + 1 >= st.loan.due) {
    if (st.res.gold >= st.loan.amount) { st.res.gold -= st.loan.amount; CM.log(st, `Devolviste el préstamo de ${st.loan.amount} de oro.`); }
    else { st.res.gold = 0; rel.king = Math.max(0, rel.king - 10); CM.log(st, 'No pudiste devolver el préstamo: Baltasar se queja ante el Rey.', 'bad'); }
    st.loan = null;
  }
});
CM.PENDING_HOOKS.push(function cardHook(st) {
  ensureRel(st);
  if (st.nextCard === undefined) st.nextCard = 5;
  if (st.day < st.nextCard || isFestDay(st)) return false;
  st.cardsSeen = st.cardsSeen || [];
  let pool = CM.CARDS.map((c, n) => n).filter(n => !st.cardsSeen.includes(n));
  if (!pool.length) { st.cardsSeen = []; pool = CM.CARDS.map((c, n) => n); }
  const c = CM.pick(st, pool);
  st.cardsSeen.push(c);
  st.pending = { k: 'card', c };
  st.nextCard = st.day + CM.ri(st, 4, 7);
  st.ev.push({ t: 'card', c });
  return true;
});
})();

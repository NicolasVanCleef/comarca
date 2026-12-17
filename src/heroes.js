/* COMARCA — héroes, escuadrones, combate por turnos con cartas e invasiones */
'use strict';
(function () {
const CM = (typeof window !== 'undefined' ? window : globalThis).CM;
CM.DAY_HOOKS = CM.DAY_HOOKS || []; CM.PENDING_HOOKS = CM.PENDING_HOOKS || [];

/* ---------- datos ---------- */
CM.TECHS.war = { n: 'Milicia', d: 'Desbloquea el cuartel: reclutá héroes y armá escuadrones.' };
CM.BUILD.barracks = { n: 'Cuartel', cost: { gold: 12, prod: 14 }, days: 3, work: 1, y: {}, on: ['grass', 'sand', 'snow'], tech: 'war', d: 'Permite reclutar héroes (2 por cuartel, hasta 4) y entrenar milicianos.' };
CM.BUILD.wall = { n: 'Muralla', cost: { prod: 8 }, days: 1, work: 0, y: {}, on: ['grass', 'sand', 'snow'], tech: 'guard', d: 'En las invasiones, cada muralla le da +2 de escudo por ronda a tus héroes (hasta +8).' };
CM.BUILD.tower.d = 'Protege a sus vecinos de lobos y bandidos. En las invasiones dispara flechas a los saqueadores.';
CM.BUILD_ORDER.push('barracks', 'wall');

CM.CLASSES = {
  knight: { n: 'Caballero', hp: 32, atk: 5, def: 2, spd: 3, color: '#4b5ec6', skills: ['strike', 'shieldwall', 'taunt'], learn: ['cleave', 'rally', 'execute'] },
  archer: { n: 'Arquera', hp: 22, atk: 6, def: 0, spd: 6, color: '#3f8f40', skills: ['shot', 'volley', 'aimed'], learn: ['pin', 'firearrow', 'mark'] },
  cleric: { n: 'Clérigo', hp: 24, atk: 4, def: 1, spd: 4, color: '#e6cfa6', skills: ['smite', 'heal', 'bless'], learn: ['prayer', 'sanctuary', 'revive'] },
  rogue:  { n: 'Pícara', hp: 20, atk: 6, def: 0, spd: 7, color: '#5e3a96', skills: ['stab', 'smoke', 'backstab'], learn: ['flurry', 'evade', 'steal'] },
  mage:   { n: 'Hechicera', hp: 18, atk: 7, def: 0, spd: 5, color: '#c94b3b', skills: ['bolt', 'fireball', 'frost'], learn: ['chain', 'barrier', 'meteor'] },
};
CM.TRAITS = {
  brave: { n: 'Valiente', d: '+15% de vida máxima.' },
  swift: { n: 'Veloz', d: '+2 de velocidad: actúa antes.' },
  strong: { n: 'Fuerte', d: '+2 de ataque.' },
  tough: { n: 'Robusto', d: '+1 de defensa.' },
  lucky: { n: 'Afortunado', d: '20% de golpe crítico (×1,5).' },
  leader: { n: 'Líder nato', d: 'Su escuadrón pega +1 por miliciano.' },
  glutton: { n: 'Glotón', d: 'Come 2 de comida por día en vez de 1.' },
  pious: { n: 'Devoto', d: 'Se cura el doble en la aldea.' },
};
const HERO_NAMES = { m: ['Aldo', 'Ciro', 'Elías', 'Gael', 'Iván', 'Lars', 'Nuño', 'Pablo', 'Rocco', 'Tadeo', 'Bruno', 'Simón'], f: ['Berta', 'Dalia', 'Flor', 'Hilda', 'Jana', 'Mara', 'Olvido', 'Quima', 'Sela', 'Uma', 'Vera', 'Zoe'] };
const CLASS_N = { knight: ['Caballero', 'Caballera'], archer: ['Arquero', 'Arquera'], cleric: ['Sacerdote', 'Sacerdotisa'], rogue: ['Pícaro', 'Pícara'], mage: ['Hechicero', 'Hechicera'] };
CM.className = h => CLASS_N[h.cls][h.g === 'f' ? 1 : 0];

/* Habilidades: mult = multiplicador del ataque; cd = turnos de espera; tgt = enemy/ally/self/all/allies */
CM.SKILLS = {
  strike: { n: 'Tajo', cd: 0, tgt: 'enemy', mult: 1.2, d: 'Golpe de espada.' },
  shieldwall: { n: 'Muro de escudos', cd: 2, tgt: 'self', d: 'Gana 10 de escudo y protege: los aliados ganan 4.', fx: (b, me) => { addShield(me, 10); b.heroes.forEach(h => h !== me && h.hp > 0 && addShield(h, 4)); } },
  taunt: { n: 'Desafío', cd: 3, tgt: 'self', d: 'Los enemigos lo atacan a él por 2 turnos. Gana 6 de escudo.', fx: (b, me) => { me.st.taunt = 2; addShield(me, 6); } },
  cleave: { n: 'Barrido', cd: 3, tgt: 'all', mult: 0.8, d: 'Golpea a todos los enemigos.' },
  rally: { n: 'Arenga', cd: 3, tgt: 'allies', d: 'Todos los aliados ganan 5 de escudo y +2 de ataque por 2 turnos.', fx: (b, me) => b.heroes.forEach(h => { if (h.hp > 0) { addShield(h, 5); h.st.atkUp = Math.max(h.st.atkUp || 0, 2); h.st.atkUpT = 2; } }) },
  execute: { n: 'Golpe final', cd: 2, tgt: 'enemy', mult: 1.3, d: 'Doble de daño si el enemigo tiene menos de la mitad de vida.', pre: (b, me, t) => t.hp < t.max / 2 ? 2 : 1 },
  shot: { n: 'Disparo', cd: 0, tgt: 'enemy', mult: 1, d: 'Una flecha precisa.' },
  volley: { n: 'Lluvia de flechas', cd: 2, tgt: 'all', mult: 0.6, d: 'Flechas sobre todos los enemigos.' },
  aimed: { n: 'Tiro certero', cd: 3, tgt: 'enemy', mult: 2.2, d: 'Un tiro devastador.' },
  pin: { n: 'Flecha clavadora', cd: 3, tgt: 'enemy', mult: 0.8, d: 'Aturde al enemigo: pierde su próximo turno.', post: (b, me, t) => { t.st.stun = 1; } },
  firearrow: { n: 'Flechas de fuego', cd: 2, tgt: 'enemy', mult: 0.7, d: 'Lo prende fuego: 3 de daño por turno durante 3 turnos.', post: (b, me, t) => { t.st.burn = 3; t.st.burnN = 3; } },
  mark: { n: 'Marca del cazador', cd: 2, tgt: 'enemy', mult: 0.5, d: 'El objetivo recibe +50% de daño por 3 turnos.', post: (b, me, t) => { t.st.mark = 3; } },
  smite: { n: 'Castigo', cd: 0, tgt: 'enemy', mult: 1, d: 'Golpe sagrado.' },
  heal: { n: 'Sanar', cd: 1, tgt: 'ally', d: 'Cura 12 de vida a un aliado.', fx: (b, me, t) => healUnit(b, t, 12 + (me.lvl - 1) * 2) },
  bless: { n: 'Bendición', cd: 3, tgt: 'allies', d: 'Todos los aliados ganan +3 de ataque por 3 turnos.', fx: (b) => b.heroes.forEach(h => { if (h.hp > 0) { h.st.atkUp = Math.max(h.st.atkUp || 0, 3); h.st.atkUpT = 3; } }) },
  prayer: { n: 'Plegaria', cd: 3, tgt: 'allies', d: 'Cura 8 de vida a todos los aliados.', fx: (b, me) => b.heroes.forEach(h => h.hp > 0 && healUnit(b, h, 8 + (me.lvl - 1))) },
  sanctuary: { n: 'Santuario', cd: 2, tgt: 'allies', d: 'Todos los aliados ganan 7 de escudo.', fx: (b) => b.heroes.forEach(h => h.hp > 0 && addShield(h, 7)) },
  revive: { n: 'Resurrección', cd: 5, tgt: 'fallen', d: 'Levanta a un aliado caído con la mitad de su vida.', fx: (b, me, t) => { if (t && t.hp <= 0) { t.hp = Math.ceil(t.max / 2); t.st = {}; b.fx.push({ t: 'heal', u: t.uid, n: t.hp }); } } },
  stab: { n: 'Puñalada', cd: 0, tgt: 'enemy', mult: 1, d: 'Lo hace sangrar: 2 de daño por turno durante 2 turnos.', post: (b, me, t) => { t.st.bleed = Math.max(t.st.bleed || 0, 2); t.st.bleedN = 2; } },
  smoke: { n: 'Bomba de humo', cd: 3, tgt: 'allies', d: 'Todos los aliados esquivan el próximo ataque.', fx: (b) => b.heroes.forEach(h => { if (h.hp > 0) h.st.dodge = 1; }) },
  backstab: { n: 'Por la espalda', cd: 2, tgt: 'enemy', mult: 1.2, d: 'Doble de daño si el objetivo sangra o está aturdido.', pre: (b, me, t) => t.st.bleed || t.st.stun ? 2 : 1 },
  flurry: { n: 'Ráfaga', cd: 2, tgt: 'enemy', mult: 0.5, hits: 3, d: 'Tres golpes rápidos.' },
  evade: { n: 'Evasión', cd: 3, tgt: 'self', d: 'Esquiva los próximos 2 ataques y gana +3 de ataque por 2 turnos.', fx: (b, me) => { me.st.dodge = 2; me.st.atkUp = 3; me.st.atkUpT = 2; } },
  steal: { n: 'Robar', cd: 3, tgt: 'enemy', mult: 1, d: 'Además de herirlo, le saca oro.', post: (b, me) => { b.loot.gold = (b.loot.gold || 0) + 6; b.fx.push({ t: 'text', u: me.uid, s: '+6 oro' }); } },
  bolt: { n: 'Chispa', cd: 0, tgt: 'enemy', mult: 1, d: 'Un rayo pequeño.' },
  fireball: { n: 'Bola de fuego', cd: 3, tgt: 'all', mult: 0.8, d: 'Quema a todos los enemigos.' },
  frost: { n: 'Escarcha', cd: 3, tgt: 'enemy', mult: 0.7, d: 'Lo congela: pierde su próximo turno.', post: (b, me, t) => { t.st.stun = 1; } },
  chain: { n: 'Rayo en cadena', cd: 3, tgt: 'enemy', mult: 1.3, d: 'Golpea al objetivo y salta a los demás con la mitad de fuerza.', post: (b, me, t) => b.enemies.forEach(e => { if (e !== t && e.hp > 0) hit(b, me, e, 0.6); }) },
  barrier: { n: 'Barrera arcana', cd: 2, tgt: 'ally', d: 'Un aliado gana 12 de escudo.', fx: (b, me, t) => addShield(t, 12 + me.lvl) },
  meteor: { n: 'Meteoro', cd: 5, tgt: 'all', mult: 1.8, d: 'Una roca en llamas cae sobre todos.' },
};

CM.ENEMIES = {
  wolf: { n: 'Lobo', hp: 12, atk: 4, def: 0, spd: 6, moves: [['bite', 3], ['howl', 1]] },
  alpha: { n: 'Lobo alfa', hp: 24, atk: 6, def: 1, spd: 5, moves: [['bite', 2], ['maul', 1], ['howl', 1]] },
  bandit: { n: 'Bandido', hp: 16, atk: 5, def: 0, spd: 4, moves: [['slash', 3], ['guard', 1]] },
  archerB: { n: 'Arquero bandido', hp: 12, atk: 5, def: 0, spd: 6, moves: [['arrow', 3], ['aimshot', 1]] },
  chief: { n: 'Jefe bandido', hp: 32, atk: 7, def: 2, spd: 3, moves: [['slash', 2], ['cleaveE', 1], ['warcry', 1]] },
  raider: { n: 'Saqueador', hp: 18, atk: 5, def: 1, spd: 4, moves: [['slash', 3], ['guard', 1]] },
  berserk: { n: 'Berserker', hp: 26, atk: 7, def: 0, spd: 5, moves: [['maul', 2], ['rage', 1]] },
  shaman: { n: 'Chamán', hp: 14, atk: 4, def: 0, spd: 4, moves: [['hex', 2], ['mend', 2], ['bolt', 1]] },
  warlord: { n: 'Caudillo', hp: 44, atk: 8, def: 2, spd: 4, moves: [['slash', 2], ['cleaveE', 2], ['warcry', 1]] },
};
/* movimientos enemigos: k = tipo de intención para el ícono */
CM.EMOVES = {
  bite: { n: 'Mordisco', k: 'atk', mult: 1 },
  maul: { n: 'Zarpazo', k: 'atk', mult: 1.6 },
  howl: { n: 'Aullido', k: 'buff', fx: (b, e) => b.enemies.forEach(x => { if (x.hp > 0) { x.st.atkUp = 2; x.st.atkUpT = 2; } }) },
  slash: { n: 'Cuchillada', k: 'atk', mult: 1 },
  arrow: { n: 'Flecha', k: 'atk', mult: 1 },
  aimshot: { n: 'Tiro apuntado', k: 'atk', mult: 1.7 },
  guard: { n: 'Guardia', k: 'def', fx: (b, e) => addShield(e, 8) },
  cleaveE: { n: 'Hachazo', k: 'atkall', mult: 0.7 },
  warcry: { n: 'Grito de guerra', k: 'buff', fx: (b, e) => b.enemies.forEach(x => { if (x.hp > 0) { x.st.atkUp = 3; x.st.atkUpT = 2; addShield(x, 4); } }) },
  rage: { n: 'Furia', k: 'buff', fx: (b, e) => { e.st.atkUp = 5; e.st.atkUpT = 3; } },
  hex: { n: 'Maleficio', k: 'debuff', mult: 0.5, post: (b, e, t) => { t.st.mark = 2; } },
  mend: { n: 'Curación tribal', k: 'heal', fx: (b, e) => { const w = b.enemies.filter(x => x.hp > 0).sort((a, c) => a.hp / a.max - c.hp / c.max)[0]; if (w) healUnit(b, w, 10); } },
  bolt: { n: 'Rayo oscuro', k: 'atk', mult: 1.4 },
};

/* ---------- héroes ---------- */
const R = st => CM.rnd(st);
CM.makeHero = function (st) {
  const cls = CM.pick(st, Object.keys(CM.CLASSES)), C = CM.CLASSES[cls];
  const used = (st.heroes || []).map(h => h.name).concat((st.recruits || []).map(h => h.name));
  const g = R(st) < 0.5 ? 'm' : 'f';
  const names = HERO_NAMES[g].filter(n => !used.includes(n));
  const trait = CM.pick(st, Object.keys(CM.TRAITS));
  const h = { id: 'h' + Math.floor(R(st) * 1e9), name: CM.pick(st, names.length ? names : HERO_NAMES[g]), g, cls, trait, lvl: 1, xp: 0, skills: C.skills.slice(), militia: 0, look: Math.floor(R(st) * 6) };
  h.maxhp = Math.round(C.hp * (trait === 'brave' ? 1.15 : 1) + (trait === 'tough' ? 0 : 0));
  h.hp = h.maxhp;
  return h;
};
CM.heroStats = function (h) {
  const C = CM.CLASSES[h.cls];
  return {
    max: h.maxhp, atk: C.atk + (h.lvl - 1) + (h.trait === 'strong' ? 2 : 0), def: C.def + (h.trait === 'tough' ? 1 : 0) + Math.floor((h.lvl - 1) / 3),
    spd: C.spd + (h.trait === 'swift' ? 2 : 0),
  };
};
CM.heroCost = st => ({ gold: 15 + 5 * (st.heroes || []).length, food: 6 });
CM.militiaCost = st => CM.law(st, 'levy') ? { gold: 1 } : { gold: 2, tools: CM.has(st, 'smith') ? 1 : 0 };
CM.maxHeroes = st => Math.min(4, 2 * st.tiles.filter(t => t.b && t.b.id === 'barracks' && !t.b.left).length);
CM.xpNeed = h => 10 + (h.lvl - 1) * 8;
CM.refreshRecruits = function (st) { st.recruits = []; for (let k = 0; k < 3; k++) st.recruits.push(CM.makeHero(st)); st.recruitSeason = Math.floor((st.day - 1) / CM.SEASON_LEN); };
CM.recruit = function (st, idx) {
  st.heroes = st.heroes || [];
  if (st.heroes.length >= CM.maxHeroes(st)) return false;
  const c = CM.heroCost(st); if (!CM.afford(st, c)) return false;
  const h = st.recruits && st.recruits[idx]; if (!h) return false;
  CM.pay(st, c); st.heroes.push(h); st.recruits.splice(idx, 1);
  CM.log(st, `${h.name}, ${CM.className(h).toLowerCase()}, se une a la comarca.`, 'good');
  st.ev.push({ t: 'hero', id: h.id });
  return true;
};
CM.addMilitia = function (st, h, n) {
  if (n > 0) {
    if (h.militia >= 4 || st.people < 1) return false;
    const c = CM.militiaCost(st); if (!CM.afford(st, c)) return false;
    CM.pay(st, c); st.people -= 1; h.militia++;
  } else {
    if (h.militia <= 0) return false;
    h.militia--; st.people += 1;
  }
  return true;
};
CM.dismissHero = function (st, h) { st.people += h.militia; st.heroes = st.heroes.filter(x => x !== h); CM.log(st, `${h.name} dejó la comarca.`); };
CM.learnSkill = function (st, h, sk) {
  if (!h.choices || !h.choices.includes(sk)) return false;
  h.skills.push(sk); h.choices = null;
  return true;
};
function gainXP(st, h, n) {
  h.xp += n;
  while (h.xp >= CM.xpNeed(h)) {
    h.xp -= CM.xpNeed(h); h.lvl++; h.maxhp += 4; h.hp = Math.min(h.maxhp, h.hp + 4);
    const C = CM.CLASSES[h.cls], pool = C.learn.filter(s => !h.skills.includes(s));
    if (pool.length && !h.choices) { const a = CM.pick(st, pool); const rest = pool.filter(s => s !== a); h.choices = rest.length ? [a, CM.pick(st, rest)] : [a]; }
    CM.log(st, `${h.name} subió a nivel ${h.lvl}.`, 'good');
    st.ev.push({ t: 'levelup', id: h.id });
  }
}
CM.ready = (st, h) => !(h.wounded && h.wounded > st.day) && h.hp > 0;

/* ---------- motor de combate ---------- */
function addShield(u, n) { u.shield = (u.shield || 0) + n; }
function healUnit(b, u, n) { if (u.hp <= 0) return; const v = Math.min(n, u.max - u.hp); u.hp += v; b.fx.push({ t: 'heal', u: u.uid, n: v }); }
function hit(b, src, t, mult, extra = 1) {
  if (!t || t.hp <= 0) return 0;
  let n = Math.round(src.atk * mult) + (src.st.atkUp || 0);
  n = Math.round(n * extra);
  let crit = false;
  if (src.trait === 'lucky' && CM.rnd(b.st) < 0.2) { n = Math.round(n * 1.5); crit = true; }
  if (t.st.mark) n = Math.round(n * 1.5);
  n = Math.max(1, n - (t.def || 0));
  if (t.st.dodge) { t.st.dodge--; b.fx.push({ t: 'miss', u: t.uid }); return 0; }
  const sh = Math.min(t.shield || 0, n); t.shield = (t.shield || 0) - sh; n -= sh;
  t.hp = Math.max(0, t.hp - n);
  b.fx.push({ t: 'dmg', u: t.uid, n, sh, crit, src: src.uid });
  if (t.hp <= 0) b.fx.push({ t: 'down', u: t.uid });
  return n;
}
CM.battleStart = function (st, kind, heroIds, power) {
  const L = 1 + st.day / 70;
  const b = { st, kind, power: power || 1, round: 1, heroes: [], enemies: [], fx: [], loot: {}, over: false, won: false, uid: 0 };
  (st.heroes || []).filter(h => heroIds.includes(h.id)).forEach(h => {
    const s = CM.heroStats(h);
    b.heroes.push({ uid: ++b.uid, side: 'h', ref: h.id, name: h.name, cls: h.cls, trait: h.trait, lvl: h.lvl, look: h.look, max: s.max + h.militia * 3, hp: Math.min(h.hp, s.max) + h.militia * 3, atk: s.atk, def: s.def, spd: s.spd, militia: h.militia, shield: 0, st: {}, cd: {}, skills: h.skills.slice(), choice: null });
  });
  let list;
  if (kind === 'wolves') list = ['wolf', 'wolf'].concat(st.day > 22 ? ['wolf'] : [], st.day > 40 ? ['alpha'] : []);
  else if (kind === 'bandits') list = ['bandit', 'archerB'].concat(st.day > 25 ? ['bandit'] : [], st.day > 45 ? ['chief'] : []);
  else { const n = b.power; list = ['raider', 'raider'].concat(n >= 2 ? ['berserk'] : ['raider'], n >= 3 ? ['shaman'] : [], n >= 4 ? ['warlord'] : [], n >= 5 ? ['berserk'] : [], n >= 6 ? ['raider', 'shaman'] : []).slice(0, 5); }
  list.forEach(k => { const E = CM.ENEMIES[k]; const hp = Math.round(E.hp * L); b.enemies.push({ uid: ++b.uid, side: 'e', k, name: E.n, max: hp, hp, atk: Math.round(E.atk * (0.85 + L * 0.15)), def: E.def, spd: E.spd, shield: 0, st: {}, intent: null }); });
  b.walls = kind === 'invasion' ? Math.min(4, st.tiles.filter(t => t.b && t.b.id === 'wall' && !t.b.left).length) : 0;
  b.towers = kind === 'invasion' ? st.tiles.filter(t => t.b && t.b.id === 'tower' && !t.b.left).length : 0;
  planEnemies(b);
  return b;
};
function liveH(b) { return b.heroes.filter(h => h.hp > 0); }
function liveE(b) { return b.enemies.filter(e => e.hp > 0); }
function planEnemies(b) {
  b.enemies.forEach(e => {
    if (e.hp <= 0) { e.intent = null; return; }
    const E = CM.ENEMIES[e.k], tot = E.moves.reduce((a, m) => a + m[1], 0);
    let r = CM.rnd(b.st) * tot, mv = E.moves[0][0];
    for (const [m, w] of E.moves) { r -= w; if (r <= 0) { mv = m; break; } }
    const M = CM.EMOVES[mv];
    const hs = liveH(b), taunter = hs.find(h => h.st.taunt);
    const tgt = M.k === 'atk' || M.k === 'debuff' ? (taunter || CM.pick(b.st, hs)) : null;
    e.intent = { mv, tgt: tgt ? tgt.uid : null, n: M.mult ? Math.max(1, Math.round(e.atk * M.mult) + (e.st.atkUp || 0)) : 0 };
  });
}
CM.unit = (b, uid) => b.heroes.find(u => u.uid === uid) || b.enemies.find(u => u.uid === uid);
CM.skillAvail = (u, sk) => !(u.cd[sk] > 0);
CM.skillDmg = (u, sk) => { const S = CM.SKILLS[sk]; return S.mult ? Math.max(1, Math.round(u.atk * S.mult) + (u.st.atkUp || 0)) * (S.hits || 1) : 0; };
CM.setChoice = function (b, uid, sk, tgt) { const u = CM.unit(b, uid); if (!u || u.hp <= 0 || !CM.skillAvail(u, sk)) return false; u.choice = { sk, tgt }; return true; };
CM.allChosen = b => liveH(b).every(h => h.choice || h.st.stun);
/* orden del turno: por velocidad, desempate a favor de los héroes */
CM.turnOrder = b => liveH(b).concat(liveE(b)).sort((a, c) => (c.spd - a.spd) || (a.side === 'h' ? -1 : 1)).map(u => u.uid);
CM.act = function (b, uid) {
  b.fx = [];
  const u = CM.unit(b, uid); if (!u || u.hp <= 0 || b.over) return b.fx;
  if (u.st.stun) { u.st.stun = 0; b.fx.push({ t: 'text', u: uid, s: 'Aturdido' }); u.choice = null; return b.fx; }
  if (u.side === 'h') {
    const c = u.choice; if (!c) return b.fx;
    const S = CM.SKILLS[c.sk];
    let t = c.tgt ? CM.unit(b, c.tgt) : null;
    if (S.tgt === 'enemy' && (!t || t.hp <= 0)) t = liveE(b)[0];
    if (S.tgt === 'ally' && (!t || t.hp <= 0)) t = u;
    b.fx.push({ t: 'use', u: uid, s: S.n, tgt: t ? t.uid : null });
    if (S.tgt === 'all') liveE(b).forEach(e => hit(b, u, e, S.mult));
    else if (S.mult && t) { const ex = S.pre ? S.pre(b, u, t) : 1; for (let k = 0; k < (S.hits || 1); k++) hit(b, u, t, S.mult, ex); }
    if (S.fx) S.fx(b, u, t);
    if (S.post && t && (t.hp > 0 || c.sk === 'steal')) S.post(b, u, t);
    if (S.cd) u.cd[c.sk] = S.cd + 1;
    u.choice = null;
  } else {
    const it = u.intent; if (!it) return b.fx;
    const M = CM.EMOVES[it.mv];
    let t = it.tgt ? CM.unit(b, it.tgt) : null;
    if (t && t.hp <= 0) t = CM.pick(b.st, liveH(b));
    b.fx.push({ t: 'use', u: uid, s: M.n, tgt: t ? t.uid : null });
    if (M.k === 'atkall') liveH(b).forEach(h => hit(b, u, h, M.mult));
    else if (M.mult && t) hit(b, u, t, M.mult);
    if (M.fx) M.fx(b, u, t);
    if (M.post && t && t.hp > 0) M.post(b, u, t);
  }
  checkEnd(b);
  return b.fx;
};
function checkEnd(b) {
  if (!liveE(b).length) { b.over = true; b.won = true; }
  else if (!liveH(b).length) { b.over = true; b.won = false; }
}
/* fin de ronda: tropas, torres, estados */
CM.endRound = function (b) {
  b.fx = [];
  const st = b.st;
  // milicianos de cada escuadrón
  liveH(b).forEach(h => {
    if (!h.militia || b.over) return;
    const per = 1 + (h.trait === 'leader' ? 1 : 0) + (st.guardTrained ? 1 : 0);
    const t = CM.pick(st, liveE(b)); if (!t) return;
    b.fx.push({ t: 'use', u: h.uid, s: `Escuadrón (${h.militia})`, tgt: t.uid, squad: 1 });
    hit(b, { atk: 0, st: { atkUp: h.militia * per }, uid: h.uid }, t, 0);
  });
  // torres
  for (let k = 0; k < b.towers && !b.over; k++) { const t = CM.pick(st, liveE(b)); if (t) { b.fx.push({ t: 'text', u: t.uid, s: 'Flecha de la torre' }); hit(b, { atk: 5, st: {}, uid: 0 }, t, 1); } checkEnd(b); }
  // estados
  b.heroes.concat(b.enemies).forEach(u => {
    if (u.hp <= 0) return;
    if (u.st.bleed) { u.hp = Math.max(0, u.hp - u.st.bleed); b.fx.push({ t: 'dmg', u: u.uid, n: u.st.bleed, dot: 'bleed' }); if (--u.st.bleedN <= 0) u.st.bleed = 0; if (u.hp <= 0) b.fx.push({ t: 'down', u: u.uid }); }
    if (u.st.burn && u.hp > 0) { u.hp = Math.max(0, u.hp - u.st.burn); b.fx.push({ t: 'dmg', u: u.uid, n: u.st.burn, dot: 'burn' }); if (--u.st.burnN <= 0) u.st.burn = 0; if (u.hp <= 0) b.fx.push({ t: 'down', u: u.uid }); }
    if (u.st.mark) u.st.mark--;
    if (u.st.taunt) u.st.taunt--;
    if (u.st.atkUpT) { if (--u.st.atkUpT <= 0) u.st.atkUp = 0; }
    for (const k in u.cd || {}) if (u.cd[k] > 0) u.cd[k]--;
  });
  checkEnd(b);
  if (!b.over) {
    b.round++;
    // el escudo se gasta entre rondas (queda la mitad); las murallas dan escudo
    b.heroes.concat(b.enemies).forEach(u => { u.shield = Math.floor((u.shield || 0) / 2); });
    if (b.walls) liveH(b).forEach(h => addShield(h, 2 * b.walls));
    planEnemies(b);
  }
  return b.fx;
};
/* resultado sobre la partida */
CM.battleFinish = function (st, b, fled) {
  const res = { xp: 0, lost: 0, loot: {}, text: [] };
  const xp = b.won ? (b.kind === 'wolves' ? 8 : b.kind === 'bandits' ? 12 : 14 + 4 * b.power) : 3;
  b.heroes.forEach(u => {
    const h = (st.heroes || []).find(x => x.id === u.ref); if (!h) return;
    const s = CM.heroStats(h);
    if (u.hp <= 0) {
      h.hp = 1; h.wounded = st.day + 3;
      if (h.militia > 0) { h.militia--; st.pop--; res.lost++; }
      res.text.push(`${h.name} quedó herido y descansa 3 días.`);
    } else h.hp = Math.max(1, Math.min(s.max, u.hp - u.militia * 3));
    if (!fled) gainXP(st, h, u.hp > 0 ? xp : Math.ceil(xp / 2));
  });
  if (b.won) {
    const T = b.tile !== undefined ? st.tiles[b.tile] : null;
    if (b.kind === 'wolves') { res.loot = { food: 6 + Math.floor(st.day / 10) }; if (T) T.f = null; }
    if (b.kind === 'bandits') { res.loot = { gold: 14 + Math.floor(st.day / 4) }; if (T) T.f = null; }
    if (b.kind === 'invasion') { res.loot = { gold: 6 * b.power }; CM.moodBuff(st, 10, 8, 'Victoria'); if (st.rel) st.rel.king = Math.min(100, st.rel.king + 6); st.stats.invWon = (st.stats.invWon || 0) + 1; }
    for (const k in b.loot) res.loot[k] = (res.loot[k] || 0) + b.loot[k];
    for (const k in res.loot) st.res[k] += res.loot[k];
    CM.log(st, b.kind === 'invasion' ? '¡Rechazaste la invasión!' : 'Tus héroes ganaron el combate.', 'good');
  } else {
    if (b.kind === 'invasion') sack(st, b.power);
    else CM.log(st, fled ? 'Tus héroes se retiraron.' : 'Tus héroes fueron derrotados.', 'bad');
  }
  if (b.kind === 'invasion') { st.invPlan = null; st.pending = null; }
  st.ev.push({ t: 'battle-end', won: b.won });
  return res;
};
function sack(st, power) {
  const g = Math.floor(st.res.gold * 0.3), f = Math.floor(st.res.food * 0.3);
  st.res.gold -= g; st.res.food -= f;
  const bs = st.tiles.map((t, i) => i).filter(i => { const b = st.tiles[i].b; return b && !b.left && b.id !== 'camp'; });
  for (let k = 0; k < Math.min(bs.length, 1 + power); k++) { const i = bs.splice(Math.floor(CM.rnd(st) * bs.length), 1)[0]; st.tiles[i].b.dmg = st.day + 4; st.ev.push({ t: 'attack', i }); }
  CM.moodBuff(st, -10, 8, 'Saqueo');
  CM.log(st, `Los saqueadores se llevaron ${g} de oro y ${f} de comida, y dañaron ${Math.min(1 + power, bs.length + 1)} edificios.`, 'bad');
  st.invPlan = null; st.pending = null;
}
CM.invasionRansom = st => 15 + 10 * ((st.invPlan && st.invPlan.power) || 1);
CM.payRansom = function (st) { const c = CM.invasionRansom(st); if (st.res.gold < c) return false; st.res.gold -= c; if (st.rel) st.rel.people = Math.max(0, st.rel.people - 5); CM.log(st, `Pagaste ${c} de oro para que los saqueadores se fueran.`, 'bad'); st.invPlan = null; st.pending = null; return true; };
CM.letSack = function (st) { sack(st, st.invPlan ? st.invPlan.power : 1); };

/* ---------- ganchos diarios ---------- */
CM.DAY_HOOKS.push(function heroesDaily(st, day) {
  st.heroes = st.heroes || [];
  // comida y curación
  st.heroes.forEach(h => {
    st.res.food -= h.trait === 'glutton' ? 2 : 1;
    const s = CM.heroStats(h);
    const heal = Math.ceil(s.max * 0.2) * (h.trait === 'pious' ? 2 : 1) + (st.tiles.some(t => t.b && t.b.id === 'tavern' && !t.b.left) ? 2 : 0);
    h.hp = Math.min(s.max, h.hp + heal);
  });
  // nuevos candidatos cada estación
  const season = Math.floor(day / CM.SEASON_LEN);
  if (CM.maxHeroes(st) > 0 && (!st.recruits || st.recruitSeason !== season)) { st.recruits = []; for (let k = 0; k < 3; k++) st.recruits.push(CM.makeHero(st)); st.recruitSeason = season; }
  // invasiones: aviso 3 días antes. Una por invierno desde el primero; desde el segundo año, también en verano
  const yd = day % (CM.SEASON_LEN * 4), year = Math.floor(day / (CM.SEASON_LEN * 4));
  const warnDays = [CM.SEASON_LEN * 3 - 2].concat(year >= 1 ? [CM.SEASON_LEN * 1 + 1] : []);
  if (!st.invPlan && warnDays.includes(yd) && day > 15) {
    st.invCount = (st.invCount || 0) + 1;
    st.invPlan = { day: day + 1 + 3, power: st.invCount };
    CM.log(st, `¡Los vigías avistan saqueadores! Llegan en 3 días (día ${st.invPlan.day}).${CM.maxHeroes(st) ? '' : ' Un cuartel con héroes podría defender la comarca.'}`, 'bad');
    st.ev.push({ t: 'inv-warn' });
  }
});
CM.PENDING_HOOKS.unshift(function invasionHook(st) {
  if (st.invPlan && st.day >= st.invPlan.day) { st.pending = { k: 'invasion' }; st.ev.push({ t: 'invasion' }); return true; }
  return false;
});
CM.battleTile = function (st, i) { const T = st.tiles[i]; return T.f === 'wolves' ? 'wolves' : T.f === 'bandits' ? 'bandits' : null; };
})();

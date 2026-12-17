/* COMARCA — interfaz de héroes y pantalla de combate */
'use strict';
(function () {
const CM = window.CM, U = CM.UI, S = CM.Sound, C = CM.C;
const $ = s => document.querySelector(s);
const ico = U.ico;
const G = CM.G;

/* ================= sprites de combate (16×16, mirando a la derecha) ================= */
function human(D, o) {
  const k = C.k, skin = o.skin || C.skin[2], body = o.body, dark = o.dark || body, legs = o.legs || C.wood[1];
  const y0 = o.bob ? 1 : 0;
  if (o.cape) { D.rect(3, 6 + y0, 3, 8, k); D.rect(4, 7 + y0, 2, 6, o.cape); }
  // piernas
  D.rect(5, 11 + y0, 6, 5 - y0, k); D.rect(6, 11 + y0, 1, 4 - y0, legs); D.rect(9, 11 + y0, 1, 4 - y0, legs);
  // cuerpo
  D.rect(4, 6 + y0, 8, 6, k); D.rect(5, 7 + y0, 6, 4, body); D.rect(5, 7 + y0, 1, 4, 'rgba(255,255,255,0.25)'); D.rect(9, 7 + y0, 2, 4, dark);
  if (o.belt) D.rect(5, 10 + y0, 6, 1, o.belt);
  // cabeza
  D.rect(5, 1 + y0, 6, 6, k); D.rect(6, 2 + y0, 4, 4, skin); D.px(9, 3 + y0, k);
  if (o.head) o.head(D, y0);
  if (o.weapon) o.weapon(D, y0);
  if (o.off) o.off(D, y0);
}
const HERO_ART = {
  knight: (D, f) => human(D, { body: '#9894ae', dark: '#6d6a86', legs: '#454b64', bob: f, belt: C.gold[1],
    head: (D, y) => { D.rect(5, 1 + y, 6, 4, C.k); D.rect(6, 1 + y, 4, 3, '#c8c4d9'); D.rect(8, 3 + y, 2, 1, C.k); D.px(7, 0 + y, C.red[2]); },
    weapon: (D, y) => { D.rect(12, 2 + y, 1, 8, '#e2e8f6'); D.rect(11, 9 + y, 3, 1, C.gold[1]); D.px(12, 10 + y, C.wood[1]); },
    off: (D, y) => { D.rect(2, 6 + y, 5, 6, C.k); D.rect(3, 7 + y, 3, 4, C.blue[2]); D.px(4, 8 + y, C.gold[2]); } }),
  archer: (D, f) => human(D, { body: C.green[3], dark: C.green[2], bob: f, belt: C.wood[2],
    head: (D, y) => { D.rect(5, 1 + y, 5, 3, C.green[2]); D.rect(5, 1 + y, 1, 5, C.green[2]); },
    weapon: (D, y) => { for (let j = 0; j < 9; j++) D.px(12 + (j > 1 && j < 7 ? 1 : 0), 2 + j + y, C.wood[2]); D.rect(12, 3 + y, 1, 7, 'rgba(255,255,255,0.6)'); },
    off: (D, y) => { D.rect(3, 6 + y, 2, 5, C.wood[1]); D.px(3, 5 + y, '#ffffff'); D.px(4, 5 + y, '#ffffff'); } }),
  cleric: (D, f) => human(D, { body: '#f4f2fa', dark: '#b9b4c8', legs: '#b9b4c8', bob: f, belt: C.gold[2],
    head: (D, y) => { D.rect(5, 1 + y, 6, 2, C.gold[2]); D.px(5, 2 + y, C.gold[1]); },
    weapon: (D, y) => { D.rect(12, 1 + y, 1, 14, C.wood[2]); D.rect(11, 1 + y, 3, 3, C.k); D.px(12, 2 + y, C.gold[3]); },
    off: (D, y) => { D.rect(6, 8 + y, 3, 1, C.gold[2]); D.rect(7, 7 + y, 1, 3, C.gold[2]); } }),
  rogue: (D, f) => human(D, { body: C.purple[1], dark: C.purple[0], legs: '#2b2335', bob: f, cape: C.purple[0],
    head: (D, y) => { D.rect(5, 1 + y, 6, 3, C.purple[0]); D.rect(5, 1 + y, 1, 5, C.purple[0]); D.rect(8, 4 + y, 3, 1, C.purple[0]); },
    weapon: (D, y) => { D.rect(12, 7 + y, 3, 1, '#e2e8f6'); D.px(11, 7 + y, C.wood[1]); },
    off: (D, y) => { D.rect(2, 8 + y, 2, 1, '#e2e8f6'); } }),
  mage: (D, f) => human(D, { body: C.red[2], dark: C.red[1], legs: C.red[1], bob: f, belt: C.gold[2],
    head: (D, y) => { D.rect(4, 0 + y, 8, 2, C.k); D.rect(5, 0 + y, 6, 1, C.red[1]); D.rect(6, -3 + y, 4, 3, C.k); D.rect(7, -2 + y, 2, 2, C.red[2]); D.px(8, -4 + y, C.k); D.rect(6, 5 + y, 4, 2, '#e2e8f6'); },
    weapon: (D, y) => { D.rect(12, 2 + y, 1, 13, C.wood[1]); D.rect(11, 0 + y, 3, 3, C.k); D.px(12, 1 + y, f ? '#ffe08a' : '#a9dcf6'); } }),
};
const ENEMY_ART = {
  wolf: (D, f) => { D.map(0, 5 + f, ['.......k.k......', '......kgkgk.....', 'kk...kggggkk....', 'kgkkkgggEgggk...', '.kgggggggggggk..', '..kgggggggggk...', '..kgk.kgk.kgk...', '..kk..kk..kk....'].map(r => r.split('').reverse().join('')), { k: C.k, g: '#9894ae', E: '#e04a3a' }); },
  alpha: (D, f) => { D.map(0, 4 + f, ['.......k.k......', '......kwkwk.....', 'kk...kwwwwkk....', 'kgkkkwgwEgggk...', '.kgggggggggggk..', '.kgggggggggggk..', '..kgggggggggk...', '..kgk.kgk.kgk...', '..kk..kk..kk....'].map(r => r.split('').reverse().join('')), { k: C.k, g: '#4d4a62', w: '#e2e8f6', E: '#ff5a3a' }); },
  bandit: (D, f) => human(D, { body: C.wood[2], dark: C.wood[1], bob: f, belt: C.k,
    head: (D, y) => { D.rect(5, 1 + y, 6, 3, C.wood[0]); D.rect(6, 4 + y, 4, 2, C.red[2]); },
    weapon: (D, y) => { D.rect(12, 3 + y, 1, 7, '#c8c4d9'); D.rect(11, 9 + y, 3, 1, C.wood[0]); } }),
  archerB: (D, f) => human(D, { body: '#6b4630', dark: '#4e3326', bob: f,
    head: (D, y) => { D.rect(5, 1 + y, 6, 3, '#3f2a20'); D.rect(6, 4 + y, 4, 2, '#454b64'); },
    weapon: (D, y) => { for (let j = 0; j < 9; j++) D.px(12 + (j > 1 && j < 7 ? 1 : 0), 2 + j + y, C.wood[2]); } }),
  chief: (D, f) => human(D, { body: '#2b2335', dark: '#1b1424', bob: f, cape: C.red[1], belt: C.gold[2],
    head: (D, y) => { D.rect(4, 0 + y, 8, 2, C.k); D.rect(5, -1 + y, 6, 1, C.k); D.rect(6, 4 + y, 4, 2, C.wood[0]); },
    weapon: (D, y) => { D.rect(12, 1 + y, 1, 12, C.wood[1]); D.rect(12, 1 + y, 3, 4, '#c8c4d9'); D.rect(12, 1 + y, 3, 1, C.k); } }),
  raider: (D, f) => human(D, { body: '#8a5d3d', dark: '#6b4630', bob: f, belt: '#e2e8f6',
    head: (D, y) => { D.rect(5, 0 + y, 6, 3, '#9894ae'); D.px(4, 0 + y, '#fff8ea'); D.px(4, -1 + y, '#fff8ea'); D.px(11, 0 + y, '#fff8ea'); D.px(11, -1 + y, '#fff8ea'); D.rect(6, 5 + y, 4, 2, C.gold[1]); },
    weapon: (D, y) => { D.rect(12, 2 + y, 1, 10, C.wood[1]); D.rect(12, 2 + y, 3, 3, '#c8c4d9'); } }),
  berserk: (D, f) => human(D, { body: '#e0a07a', dark: '#b8775a', legs: '#6b4630', bob: f, belt: C.wood[0],
    head: (D, y) => { D.rect(5, 1 + y, 6, 2, C.red[1]); D.rect(6, 5 + y, 4, 2, C.red[1]); },
    weapon: (D, y) => { D.rect(12, 2 + y, 1, 10, C.wood[1]); D.rect(12, 2 + y, 3, 4, '#c8c4d9'); },
    off: (D, y) => { D.rect(2, 4 + y, 1, 8, C.wood[1]); D.rect(0, 4 + y, 3, 3, '#c8c4d9'); } }),
  shaman: (D, f) => human(D, { body: '#2f7354', dark: '#225545', bob: f, belt: C.gold[1],
    head: (D, y) => { D.rect(5, 1 + y, 6, 5, '#e2d2a8'); D.px(7, 3 + y, C.k); D.px(9, 3 + y, C.k); D.rect(7, 5 + y, 3, 1, C.red[2]); D.px(5, -1 + y, C.red[2]); D.px(7, -2 + y, C.gold[2]); D.px(9, -1 + y, C.blue[2]); },
    weapon: (D, y) => { D.rect(12, 0 + y, 1, 15, C.wood[2]); D.rect(11, 0 + y, 3, 2, '#fff8ea'); D.px(12, 2 + y, f ? '#c4a0ff' : '#8a5ad0'); } }),
  warlord: (D, f) => human(D, { body: '#454b64', dark: '#2f3346', bob: f, cape: C.red[0], belt: C.gold[2],
    head: (D, y) => { D.rect(4, -1 + y, 8, 4, '#6d6a86'); D.px(3, -1 + y, '#fff8ea'); D.px(3, -2 + y, '#fff8ea'); D.px(12, -1 + y, '#fff8ea'); D.px(12, -2 + y, '#fff8ea'); D.rect(6, 5 + y, 4, 2, '#4e3326'); },
    weapon: (D, y) => { D.rect(12, 0 + y, 1, 14, C.wood[0]); D.rect(11, 0 + y, 5, 5, '#c8c4d9'); D.rect(11, 0 + y, 5, 1, C.k); D.rect(11, 4 + y, 5, 1, C.k); } }),
};
const militiaArt = (D, f) => human(D, { body: C.wall[1], dark: C.wall[0], bob: f, head: (D, y) => { D.rect(5, 1 + y, 6, 2, '#9894ae'); }, weapon: (D, y) => { D.rect(12, -2 + y, 1, 14, C.wood[2]); D.px(12, -3 + y, '#e2e8f6'); } });
CM.heroSprite = (cls, f) => CM.sprite('hs:' + cls + f, () => CM.mk(16, 20, D => { D.ctx.translate(0, 4); HERO_ART[cls](D, f); }));
CM.enemySprite = (k, f) => CM.sprite('es:' + k + f, () => CM.mk(16, 20, D => { D.ctx.translate(16, 4); D.ctx.scale(-1, 1); ENEMY_ART[k](D, f); }));
CM.militiaSprite = f => CM.sprite('ms:' + f, () => CM.mk(16, 20, D => { D.ctx.translate(0, 4); militiaArt(D, f); }));
CM.heroURL = (cls, s = 3) => CM.sprite('hu:' + cls + s, () => { const c = document.createElement('canvas'); c.width = 16 * s; c.height = 20 * s; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(CM.heroSprite(cls, 0), 0, 0, 16 * s, 20 * s); return c.toDataURL(); });
const INT_ICON = { atk: 'sword', atkall: 'sword', def: 'shield', buff: 'up', heal: 'heart', debuff: 'skull' };
const MINI = {
  sword: ['......kk', '.....kIk', '....kIk.', 'k..kIk..', 'kkkIk...', '.kbk....', 'kbkk....', 'kk......'],
  shield: ['.kkkkkk.', 'kuuuuuUk', 'kuuyuuUk', 'kuyyyuUk', 'kuuyuuUk', '.kuuuUk.', '..kuUk..', '...kk...'],
  up: ['...kk...', '..kggk..', '.kggggk.', 'kkkggkkk', '...ggk..', '...ggk..', '...ggk..', '...kk...'],
  heart: ['.kk.kk..', 'krrkrrk.', 'krrrrRk.', 'krrrrRk.', '.krrRk..', '..kRk...', '...k....', '........'],
  skull: ['.kkkkk..', 'kmmmmmk.', 'kmkmkmk.', 'kmmmmmk.', '.kmkmk..', '.kkkkk..', '........', '........'],
};
const miniIcon = k => CM.sprite('mi:' + k, () => { const c = document.createElement('canvas'); c.width = c.height = 8; const x = c.getContext('2d'); MINI[k].forEach((r, j) => { for (let i = 0; i < 8; i++) { const ch = r[i]; if (ch !== '.') { x.fillStyle = CM.PAL[ch]; x.fillRect(i, j, 1, 1); } } }); return c; });

/* ================= panel de héroes ================= */
function heroCard(h, st) {
  const Cl = CM.CLASSES[h.cls], T = CM.TRAITS[h.trait], s = CM.heroStats(h);
  const wounded = h.wounded && h.wounded > st.day;
  return `<div class="hero">
    <div class="hero-top"><img src="${CM.heroURL(h.cls)}" alt=""><div class="hero-info"><b>${h.name}</b><small>${CM.className(h)} · nivel ${h.lvl}${wounded ? ' · <span class="neg">herido</span>' : ''}</small>
      <div class="bar sm"><div style="width:${h.hp / s.max * 100}%;background:#e04a3a"></div></div><small>Vida ${h.hp}/${s.max} · Ataque ${s.atk} · Defensa ${s.def} · Velocidad ${s.spd}</small>
      <div class="bar sm"><div style="width:${h.xp / CM.xpNeed(h) * 100}%;background:#7a8fe6"></div></div><small>Experiencia ${h.xp}/${CM.xpNeed(h)}</small></div></div>
    <div class="trait"><b>${T.n}:</b> ${T.d}</div>
    ${h.choices ? `<div class="learn"><b>¡Nueva habilidad!</b> Elegí una:<div class="skrow">${h.choices.map(k => `<button class="skill pick" data-learn="${h.id}:${k}">${skillHTML(k, null, h)}</button>`).join('')}</div></div>` : ''}
    <div class="skrow">${h.skills.map(k => `<div class="skill">${skillHTML(k, null, h)}</div>`).join('')}</div>
    <div class="squad"><span>Escuadrón: ${h.militia} miliciano${h.militia === 1 ? '' : 's'} <small>(+3 vida y +1 de daño por ronda cada uno)</small></span>
      <button class="pbtn sq" data-mil="${h.id}:-1" ${h.militia ? '' : 'disabled'}>−</button><button class="pbtn sq" data-mil="${h.id}:1" ${h.militia < 4 && st.people > 0 && CM.afford(st, CM.militiaCost(st)) ? '' : 'disabled'}>+</button></div>
  </div>`;
}
function skillHTML(k, u, h) {
  const S = CM.SKILLS[k];
  let dmg = '';
  if (S.mult) { const atk = u ? u.atk + (u.st.atkUp || 0) : CM.heroStats(h).atk; dmg = `<em>${Math.max(1, Math.round(atk * S.mult)) * (S.hits || 1)}${S.hits ? ` (${S.hits}×)` : ''} daño${S.tgt === 'all' ? ' a todos' : ''}</em>`; }
  return `<b>${S.n}</b>${S.cd ? `<span class="cdb">${S.cd}</span>` : ''}${dmg}<small>${S.d}</small>`;
}
function heroesModal() {
  const st = G.st, hs = st.heroes || [], max = CM.maxHeroes(st);
  S.play('open');
  const cost = CM.heroCost(st), mc = CM.militiaCost(st);
  U.openModal(`<h2>${ico('sword')}Héroes ${hs.length}/${max}</h2>
    <p class="why">Cada héroe lidera un escuadrón de hasta 4 milicianos (cada uno cuesta ${U.costHTML(mc).replace('<div class="yields">', '').replace('</div>', '')} y un habitante libre). Comen 1 de comida por día y se curan en la aldea. ${max ? '' : '<b>Construí un cuartel para reclutar.</b>'}</p>
    ${hs.map(h => heroCard(h, st)).join('') || ''}
    ${max && st.recruits && st.recruits.length ? `<div class="lbl">Reclutar · ${U.costHTML(cost).replace('<div class="yields">', '').replace('</div>', '')} · nuevos candidatos cada estación</div>
      ${st.recruits.map((h, n) => { const Cl = CM.CLASSES[h.cls]; return `<div class="recruit"><img src="${CM.heroURL(h.cls, 2)}" alt=""><div><b>${h.name}</b> · ${CM.className(h)}<small>${CM.TRAITS[h.trait].n}: ${CM.TRAITS[h.trait].d}</small><small>Habilidades: ${h.skills.map(k => CM.SKILLS[k].n).join(', ')}</small></div><button class="pbtn go" data-rec="${n}" ${hs.length < max && CM.afford(st, cost) ? '' : 'disabled'}>Reclutar</button></div>`; }).join('')}` : ''}
    <div class="mbtns"><button class="pbtn ghost" id="heClose">Cerrar</button></div>`);
  $('#heClose').onclick = U.closeModal;
  $('#modalBox').querySelectorAll('[data-rec]').forEach(b => b.onclick = () => { if (CM.recruit(st, +b.dataset.rec)) { S.play('done'); U.updateHUD(); U.save(); heroesModal(); } });
  $('#modalBox').querySelectorAll('[data-mil]').forEach(b => b.onclick = () => { const [id, n] = b.dataset.mil.split(':'); const h = hs.find(x => x.id === id); if (CM.addMilitia(st, h, +n)) { S.play('tap'); U.updateHUD(); U.save(); heroesModal(); } });
  $('#modalBox').querySelectorAll('[data-learn]').forEach(b => b.onclick = () => { const [id, k] = b.dataset.learn.split(':'); const h = hs.find(x => x.id === id); if (CM.learnSkill(st, h, k)) { S.play('tech'); U.save(); heroesModal(); } });
}
CM.heroesModal = heroesModal;

/* ================= elegir grupo ================= */
function partySelect(kind, tile, power, onCancel) {
  const st = G.st, ready = (st.heroes || []).filter(h => CM.ready(st, h));
  const sel = new Set(ready.slice().sort((a, b) => b.hp - a.hp).slice(0, 3).map(h => h.id));
  const draw = () => {
    U.openModal(`<h2>${ico('sword')}${kind === 'invasion' ? 'Defender la comarca' : kind === 'wolves' ? 'Cazar a los lobos' : 'Atacar a los bandidos'}</h2>
      <p class="why">Elegí hasta 3 héroes. Los heridos no pueden pelear.</p>
      ${(st.heroes || []).map(h => { const s = CM.heroStats(h), ok = CM.ready(st, h); return `<button class="fcard ${sel.has(h.id) ? 'sel' : ''}" data-ph="${h.id}" ${ok ? '' : 'disabled'}><img src="${CM.heroURL(h.cls, 2)}" alt="" style="width:32px;height:40px;image-rendering:pixelated"><span><b>${h.name}</b> · ${CM.className(h)} ${h.lvl}<small>Vida ${h.hp}/${s.max} · ${h.militia} milicianos${ok ? '' : ' · herido'}</small></span></button>`; }).join('')}
      <div class="mbtns"><button class="pbtn go big" id="psGo" ${sel.size ? '' : 'disabled'}>¡Al combate!</button><button class="pbtn ghost" id="psNo">Volver</button></div>`, kind === 'invasion');
    $('#modalBox').querySelectorAll('[data-ph]').forEach(b => b.onclick = () => { const id = b.dataset.ph; if (sel.has(id)) sel.delete(id); else if (sel.size < 3) sel.add(id); S.play('tap'); draw(); });
    $('#psNo').onclick = () => { U.closeModal(); if (onCancel) onCancel(); };
    $('#psGo').onclick = () => { U.closeModal(); startBattle(kind, [...sel], tile, power); };
  };
  draw();
}
CM.partySelect = partySelect;

/* ================= invasión ================= */
CM.PENDING_UI = CM.PENDING_UI || {};
CM.PENDING_UI.invasion = function (st) {
  const p = st.invPlan || { power: 1 }, ready = (st.heroes || []).filter(h => CM.ready(st, h)).length, ransom = CM.invasionRansom(st);
  S.play('bad');
  U.openModal(`<h2>${ico('sword')}¡Invasión!</h2>
    <p>Una banda de saqueadores (fuerza ${p.power}) llegó a las puertas de la comarca.</p>
    <p class="why">Si los vencés, ganás botín y ánimo. Si perdés o los dejás pasar, se llevan el 30% del oro y la comida y dañan edificios.</p>
    <div class="mbtns">
      <button class="pbtn go" id="ivFight" ${ready ? '' : 'disabled'}>Defender con héroes${ready ? '' : ' (no hay héroes listos)'}</button>
      <button class="pbtn gold" id="ivPay" ${st.res.gold >= ransom ? '' : 'disabled'}>Pagar ${ransom} de oro para que se vayan</button>
      <button class="pbtn red" id="ivLet">Dejar que saqueen</button>
    </div>`, true);
  $('#ivFight').onclick = () => { U.closeModal(); G.modal = { locked: true }; partySelect('invasion', undefined, p.power, () => CM.PENDING_UI.invasion(st)); };
  $('#ivPay').onclick = () => { CM.payRansom(st); U.closeModal(); U.flush(); U.updateHUD(); U.save(); };
  $('#ivLet').onclick = () => { CM.letSack(st); U.closeModal(); U.flush(); U.updateHUD(); U.save(); };
};

/* ================= pantalla de combate ================= */
let B = null, active = null, pendingSkill = null, anim = { fx: [], t: 0, actor: null, target: null, floats: [], shake: {} }, busy = false, raf = 0;
const VW = 128, VH = 112;
function layout() {
  const hs = B.heroes, es = B.enemies, pos = {};
  hs.forEach((u, n) => { pos[u.uid] = { x: 16 + (n % 2) * 14, y: 30 + n * 26 }; });
  es.forEach((u, n) => { pos[u.uid] = { x: 94 - (n % 2) * 16 + Math.floor(n / 3) * 4, y: 24 + (n % 3) * 26 + (n >= 3 ? 13 : 0) }; });
  return pos;
}
function startBattle(kind, ids, tile, power) {
  const st = G.st;
  B = CM.battleStart(st, kind, ids, power); B.tile = tile;
  active = null; pendingSkill = null; busy = false; anim = { fx: [], floats: [], shake: {}, lunge: {}, flash: {} };
  G.inBattle = true;
  let el = $('#combat');
  if (!el) { el = document.createElement('div'); el.id = 'combat'; document.body.appendChild(el); }
  el.innerHTML = `<div class="cb-top"><b id="cbRound"></b><span id="cbTitle">${kind === 'invasion' ? 'Invasión' : kind === 'wolves' ? 'Lobos' : 'Bandidos'}</span><button class="pbtn small ghost" id="cbFlee">Retirarse</button></div>
    <canvas id="cbScene" width="${VW * 4}" height="${VH * 4}"></canvas>
    <div id="cbMsg"></div>
    <div id="cbHeroes"></div><div id="cbCards"></div>
    <button class="pbtn go big" id="cbFight">¡A luchar!</button>`;
  el.classList.remove('hidden');
  S.play('bad');
  $('#cbScene').addEventListener('click', onSceneTap);
  $('#cbFight').onclick = fight;
  $('#cbFlee').onclick = () => U.confirmModal('¿Retirarse?', B.kind === 'invasion' ? 'Si se retiran, los saqueadores entran a la comarca.' : 'Tus héroes vuelven a la aldea sin botín.', () => finish(true));
  nextActive(); renderUI();
  cancelAnimationFrame(raf); raf = requestAnimationFrame(drawLoop);
}
function nextActive() {
  const order = B.heroes.filter(h => h.hp > 0 && !h.st.stun);
  active = (order.find(h => !h.choice) || null);
  pendingSkill = null;
}
function renderUI() {
  $('#cbRound').textContent = 'Ronda ' + B.round;
  $('#cbHeroes').innerHTML = B.heroes.map(h => `<button class="cbh ${active === h ? 'act' : ''} ${h.hp <= 0 ? 'down' : ''}" data-h="${h.uid}"><img src="${CM.heroURL(h.cls, 2)}" alt=""><span><b>${h.name}</b><div class="bar sm"><div style="width:${h.hp / h.max * 100}%;background:#e04a3a"></div></div><small>${h.hp}/${h.max}${h.shield ? ` · 🛡${h.shield}` : ''}${h.st.stun ? ' · aturdido' : ''}</small><em>${h.hp <= 0 ? 'Caído' : busy ? '…' : h.choice ? CM.SKILLS[h.choice.sk].n : h.st.stun ? 'Aturdido' : 'Elegí…'}</em></span></button>`).join('');
  $('#cbHeroes').querySelectorAll('[data-h]').forEach(b => b.onclick = () => {
    const u = CM.unit(B, +b.dataset.h);
    if (busy) return;
    if (pendingSkill && (CM.SKILLS[pendingSkill].tgt === 'ally' || CM.SKILLS[pendingSkill].tgt === 'fallen')) { chooseTarget(u); return; }
    if (u.hp > 0 && !u.st.stun) { active = u; u.choice = null; pendingSkill = null; S.play('tap'); renderUI(); }
  });
  const cards = $('#cbCards');
  if (active && !busy) {
    cards.innerHTML = active.skills.map(k => { const S = CM.SKILLS[k], avail = CM.skillAvail(active, k); return `<button class="skill card ${pendingSkill === k ? 'sel' : ''}" data-sk="${k}" ${avail ? '' : 'disabled'}>${skillHTML(k, active)}${avail ? '' : `<span class="wait">Listo en ${active.cd[k]}</span>`}</button>`; }).join('');
    cards.querySelectorAll('[data-sk]').forEach(b => b.onclick = () => pickSkill(b.dataset.sk));
  } else cards.innerHTML = busy ? '' : '<p class="why" style="text-align:center">Todos listos. ¡A luchar!</p>';
  $('#cbMsg').textContent = busy ? '' : pendingSkill ? (CM.SKILLS[pendingSkill].tgt === 'enemy' ? 'Tocá un enemigo' : CM.SKILLS[pendingSkill].tgt === 'fallen' ? 'Tocá a un aliado caído' : 'Tocá a un aliado (arriba o en la lista)') : active ? `Turno de ${active.name}: elegí una habilidad` : '';
  $('#cbFight').disabled = busy || !CM.allChosen(B);
  $('#cbFight').classList.toggle('hidden', busy);
  $('#cbFlee').disabled = busy;
}
function pickSkill(k) {
  const Sk = CM.SKILLS[k];
  S.play('tap');
  if (Sk.tgt === 'enemy' || Sk.tgt === 'ally' || Sk.tgt === 'fallen') {
    if (Sk.tgt === 'fallen' && !B.heroes.some(h => h.hp <= 0)) { CM.UI.toast('No hay aliados caídos.'); return; }
    pendingSkill = k; renderUI(); return;
  }
  CM.setChoice(B, active.uid, k, null); nextActive(); renderUI();
}
function chooseTarget(u) {
  const Sk = CM.SKILLS[pendingSkill];
  if (Sk.tgt === 'enemy' && (u.side !== 'e' || u.hp <= 0)) return;
  if (Sk.tgt === 'ally' && (u.side !== 'h' || u.hp <= 0)) return;
  if (Sk.tgt === 'fallen' && (u.side !== 'h' || u.hp > 0)) return;
  CM.setChoice(B, active.uid, pendingSkill, u.uid); S.play('tap'); nextActive(); renderUI();
}
function onSceneTap(ev) {
  if (busy || !pendingSkill) return;
  const r = ev.target.getBoundingClientRect(), vx = (ev.clientX - r.left) / r.width * VW, vy = (ev.clientY - r.top) / r.height * VH;
  const pos = layout();
  let best = null, bd = 1e9;
  B.heroes.concat(B.enemies).forEach(u => { const p = pos[u.uid]; const d = Math.hypot(vx - (p.x + 8), vy - (p.y + 10)); if (d < bd && d < 16) { bd = d; best = u; } });
  if (best) chooseTarget(best);
}
const wait = ms => new Promise(r => setTimeout(r, ms));
async function fight() {
  if (busy || !CM.allChosen(B)) return;
  busy = true; renderUI();
  for (const uid of CM.turnOrder(B)) {
    if (B.over) break;
    const u = CM.unit(B, uid); if (!u || u.hp <= 0) continue;
    const fx = CM.act(B, uid);
    await playFx(fx);
  }
  if (!B.over) { const fx = CM.endRound(B); await playFx(fx, true); }
  if (B.over) { await wait(400); finish(false); return; }
  busy = false; nextActive(); renderUI();
}
async function playFx(fx, quick) {
  if (!fx.length) return;
  const pos = layout();
  for (const f of fx) {
    const p = pos[f.u];
    if (f.t === 'use') {
      anim.label = { text: f.s, uid: f.u, t: 0 };
      if (!f.squad) anim.lunge[f.u] = 1;
      S.play(CM.unit(B, f.u).side === 'h' ? 'tap' : 'day');
      await wait(quick ? 220 : 380);
      anim.lunge[f.u] = 0;
    } else if (f.t === 'dmg') {
      anim.flash[f.u] = 1; anim.shake[f.u] = 6;
      anim.floats.push({ x: p.x + 8, y: p.y, s: (f.crit ? '¡' : '') + '-' + f.n + (f.crit ? '!' : ''), c: f.dot === 'burn' ? '#f2b544' : f.dot === 'bleed' ? '#ff6a6a' : '#ffffff', t: 0 });
      if (f.sh) anim.floats.push({ x: p.x + 8, y: p.y - 6, s: '🛡' + f.sh, c: '#a9dcf6', t: 0 });
      S.play('bad');
      await wait(quick ? 120 : 200);
      anim.flash[f.u] = 0;
    } else if (f.t === 'heal') { anim.floats.push({ x: p.x + 8, y: p.y, s: '+' + f.n, c: '#8fd16a', t: 0 }); S.play('coin'); await wait(150); }
    else if (f.t === 'miss') { anim.floats.push({ x: p.x + 8, y: p.y, s: 'Esquiva', c: '#d0d4ea', t: 0 }); await wait(150); }
    else if (f.t === 'text') { if (p) anim.floats.push({ x: p.x + 8, y: p.y - 4, s: f.s, c: '#f5d55a', t: 0 }); await wait(160); }
    else if (f.t === 'down') { await wait(120); }
    renderUI();
  }
  anim.label = null;
}
function drawLoop(t) {
  if (!B || !G.inBattle) return;
  const cv = $('#cbScene'); if (!cv) return;
  const x = cv.getContext('2d'); x.imageSmoothingEnabled = false;
  x.setTransform(4, 0, 0, 4, 0, 0);
  const st = G.st, winter = CM.isWinter(st), f = Math.floor(t / 450) % 2;
  // fondo
  const sky = x.createLinearGradient(0, 0, 0, 40); sky.addColorStop(0, winter ? '#9aa7c8' : '#7fc4ec'); sky.addColorStop(1, winter ? '#dfe7f6' : '#cdebf7');
  x.fillStyle = sky; x.fillRect(0, 0, VW, 40);
  x.fillStyle = winter ? '#c3cde6' : '#5f8f6a'; for (let i = 0; i < VW; i += 8) { const h = 6 + ((i * 7) % 5); x.fillRect(i, 34 - h, 8, h + 6); }
  const se = CM.season(st);
  for (let ty = 2; ty < 7; ty++) for (let tx = 0; tx < 8; tx++) CM.blit(x, CM.tileSprite('grass', tx * 3 + ty, winter, 0, se), tx * 16, ty * 16 + 4);
  for (let i = 0; i < 4; i++) CM.blit(x, CM.forestSprite(i, winter, i % 2, se), i * 34 - 4, 10);
  if (B.kind === 'invasion') { CM.blit(x, CM.buildSprite('house', 0, { se }), -4, 16); CM.blit(x, CM.buildSprite('tower', 0, { se }), -2, 84); }
  const pos = layout();
  const units = B.heroes.concat(B.enemies).slice().sort((a, b) => pos[a.uid].y - pos[b.uid].y);
  units.forEach(u => {
    const p = pos[u.uid]; let ox = 0;
    if (anim.lunge[u.uid]) ox = u.side === 'h' ? 6 : -6;
    if (anim.shake[u.uid]) { ox += (anim.shake[u.uid] % 2 ? 1 : -1); anim.shake[u.uid]--; }
    const X = Math.round(p.x + ox), Y = p.y;
    x.fillStyle = 'rgba(27,20,36,0.3)'; x.fillRect(X + 3, Y + 19, 10, 2);
    if (u.hp <= 0) { x.globalAlpha = 0.35; }
    if (u.side === 'h' && u.militia) for (let m = 0; m < u.militia; m++) x.drawImage(CM.militiaSprite((f + m) % 2), X - 6 - (m % 2) * 5, Y + 3 + Math.floor(m / 2) * 5 - 4);
    const spr = u.side === 'h' ? CM.heroSprite(u.cls, u.hp > 0 ? f : 0) : CM.enemySprite(u.k, u.hp > 0 ? f : 0);
    x.drawImage(spr, X, Y);
    if (anim.flash[u.uid]) { x.globalCompositeOperation = 'source-atop'; x.globalAlpha = 0.7; x.fillStyle = '#fff'; x.globalCompositeOperation = 'source-over'; x.globalAlpha = 0.55; x.drawImage(spr, X, Y); x.fillStyle = 'rgba(255,255,255,0.5)'; x.fillRect(X + 3, Y + 2, 10, 16); }
    x.globalAlpha = 1;
    if (u.hp > 0) {
      // barra de vida
      x.fillStyle = '#2b2335'; x.fillRect(X + 1, Y + 21, 14, 3);
      x.fillStyle = u.side === 'h' ? '#e04a3a' : '#e9775a'; x.fillRect(X + 2, Y + 22, Math.max(1, 12 * u.hp / u.max), 1);
      if (u.shield) { x.fillStyle = '#a9dcf6'; x.fillRect(X + 2, Y + 21, Math.min(12, u.shield), 1); }
      // intención enemiga
      if (u.side === 'e' && u.intent && !busy) {
        const M = CM.EMOVES[u.intent.mv];
        x.fillStyle = 'rgba(27,20,36,0.7)'; x.fillRect(X + 1, Y - 6, 15, 9);
        x.drawImage(miniIcon(INT_ICON[M.k] || 'sword'), X + 2, Y - 5);
        if (u.intent.n) { x.font = '7px "Pixelify Sans", monospace'; x.fillStyle = '#fff'; x.fillText(u.intent.n + (M.k === 'atkall' ? '*' : ''), X + 10, Y + 1.5); }
      }
      // estados
      let sx = X; const stt = [];
      if (u.st.stun) stt.push('#c4a0ff'); if (u.st.bleed) stt.push('#ff6a6a'); if (u.st.burn) stt.push('#f2b544'); if (u.st.mark) stt.push('#e04a3a'); if (u.st.atkUp) stt.push('#8fd16a'); if (u.st.dodge) stt.push('#d0d4ea'); if (u.st.taunt) stt.push('#f5d55a');
      stt.forEach(c => { x.fillStyle = '#2b2335'; x.fillRect(sx + 1, Y + 24, 3, 3); x.fillStyle = c; x.fillRect(sx + 2, Y + 25, 1, 1); sx += 3; });
    }
    // objetivo pendiente
    if (pendingSkill && !busy) {
      const Sk = CM.SKILLS[pendingSkill];
      const ok = (Sk.tgt === 'enemy' && u.side === 'e' && u.hp > 0) || (Sk.tgt === 'ally' && u.side === 'h' && u.hp > 0) || (Sk.tgt === 'fallen' && u.side === 'h' && u.hp <= 0);
      if (ok && f) { x.strokeStyle = '#f5d55a'; x.lineWidth = 1; x.strokeRect(X + 0.5, Y - 0.5, 15, 22); }
    }
    if (active === u && !busy) { x.fillStyle = '#f5d55a'; x.fillRect(X + 7, Y - 4 - f, 2, 2); x.fillRect(X + 6, Y - 5 - f, 4, 1); }
  });
  // etiqueta de acción
  if (anim.label) { const p = pos[anim.label.uid]; if (p) { x.font = '6px "Pixelify Sans", monospace'; const w = x.measureText(anim.label.text).width + 6; const lx = Math.max(1, Math.min(VW - w - 1, p.x + 8 - w / 2)); x.fillStyle = 'rgba(27,20,36,0.85)'; x.fillRect(lx, p.y - 13, w, 9); x.fillStyle = '#fff8ea'; x.fillText(anim.label.text, lx + 3, p.y - 6.5); } }
  // números flotantes
  anim.floats = anim.floats.filter(fl => { fl.t += 16; const a = 1 - fl.t / 900; if (a <= 0) return false; fl.y = Math.max(12 + fl.t / 60, fl.y); x.globalAlpha = a; x.font = 'bold 8px "Pixelify Sans", monospace'; x.textAlign = 'center'; x.fillStyle = '#2b2335'; x.fillText(fl.s, fl.x + 0.6, fl.y - fl.t / 60 + 0.6); x.fillStyle = fl.c; x.fillText(fl.s, fl.x, fl.y - fl.t / 60); x.textAlign = 'left'; x.globalAlpha = 1; return true; });
  raf = requestAnimationFrame(drawLoop);
}
function finish(fled) {
  const st = G.st, b = B;
  if (fled) { b.over = true; b.won = false; }
  const res = CM.battleFinish(st, b, fled);
  G.inBattle = false; cancelAnimationFrame(raf);
  $('#combat').classList.add('hidden');
  S.play(b.won ? 'win' : 'lose');
  U.openModal(`<h2>${ico('sword')}${b.won ? '¡Victoria!' : fled ? 'Retirada' : 'Derrota'}</h2>
    ${b.won && Object.keys(res.loot).length ? `<p>Botín:</p>${U.yieldsHTML(res.loot)}` : ''}
    ${res.text.map(t => `<p class="why">${t}</p>`).join('')}${res.lost ? `<p class="why">Murieron ${res.lost} milicianos.</p>` : ''}
    ${(st.heroes || []).some(h => h.choices) ? '<p><b>¡Un héroe subió de nivel!</b> Abrí el panel de héroes para elegir su habilidad nueva.</p>' : ''}
    <div class="mbtns"><button class="pbtn go" id="bfOk">Volver a la comarca</button></div>`, true);
  $('#bfOk').onclick = () => { U.closeModal(); U.flush(); U.updateHUD(); U.save(); if (G.sel >= 0) U.openSheet(); };
  B = null;
}
CM.HUI = { heroesModal, partySelect, startBattle, get B() { return B; }, get active() { return active; }, get pending() { return pendingSkill; }, get busy() { return busy; } };
})();

/* COMARCA — interfaz de héroes y pantalla de combate */
'use strict';
(function () {
const CM = window.CM, U = CM.UI, S = CM.Sound;
const $ = s => document.querySelector(s);
const ico = U.ico;
const G = CM.G;

const A = CM.Art;
const INT_ICON = { atk: 'sword', atkall: 'sword', def: 'shield', buff: 'up', heal: 'heart', debuff: 'skull' };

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
const VW = 320, VH = 280, CS = 3;
function layout() {
  const hs = B.heroes, es = B.enemies, pos = {};
  hs.forEach((u, n) => { pos[u.uid] = { x: 82 + (n % 2) * 30, y: 132 + n * 64 }; });
  es.forEach((u, n) => { pos[u.uid] = { x: 240 - (n % 2) * 36 + Math.floor(n / 3) * 34, y: 124 + (n % 3) * 64 + (n >= 3 ? 30 : 0) }; });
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
    <canvas id="cbScene" width="${VW * CS}" height="${VH * CS}"></canvas>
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
  B.heroes.concat(B.enemies).forEach(u => { const p = pos[u.uid]; const d = Math.hypot(vx - p.x, vy - (p.y - 22)); if (d < bd && d < 40) { bd = d; best = u; } });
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
      anim.floats.push({ x: p.x, y: p.y - 58, s: (f.crit ? '¡' : '') + '-' + f.n + (f.crit ? '!' : ''), c: f.dot === 'burn' ? '#f2b544' : f.dot === 'bleed' ? '#ff6a6a' : '#ffffff', t: 0 });
      if (f.sh) anim.floats.push({ x: p.x, y: p.y - 72, s: 'escudo −' + f.sh, c: '#a9dcf6', t: 0 });
      S.play('bad');
      await wait(quick ? 120 : 200);
      anim.flash[f.u] = 0;
    } else if (f.t === 'heal') { anim.floats.push({ x: p.x + 8, y: p.y, s: '+' + f.n, c: '#8fd16a', t: 0 }); S.play('coin'); await wait(150); }
    else if (f.t === 'miss') { anim.floats.push({ x: p.x, y: p.y - 58, s: 'Esquiva', c: '#d0d4ea', t: 0 }); await wait(150); }
    else if (f.t === 'text') { if (p) anim.floats.push({ x: p.x, y: p.y - 66, s: f.s, c: '#f5d55a', t: 0 }); await wait(160); }
    else if (f.t === 'down') { await wait(120); }
    renderUI();
  }
  anim.label = null;
}
function drawLoop(t) {
  if (!B || !G.inBattle) return;
  const cv = $('#cbScene'); if (!cv) return;
  const x = cv.getContext('2d');
  x.setTransform(CS, 0, 0, CS, 0, 0);
  const st = G.st, se = CM.season(st), P = A.SEASON[se];
  // cielo, colinas y suelo
  const sky = x.createLinearGradient(0, 0, 0, 90); sky.addColorStop(0, se === 3 ? '#a9b8d8' : '#8fd0f2'); sky.addColorStop(1, se === 3 ? '#e4ebf6' : '#d8f0fb');
  x.fillStyle = sky; x.fillRect(0, 0, VW, 90);
  x.fillStyle = se === 3 ? '#cfd8ea' : A.shade(P.dark, -0.1);
  x.beginPath(); x.moveTo(0, 74); for (let i = 0; i <= VW; i += 20) x.lineTo(i, 64 + Math.sin(i * 0.05) * 10 + Math.sin(i * 0.13) * 4); x.lineTo(VW, 90); x.lineTo(0, 90); x.closePath(); x.fill();
  const gr = x.createLinearGradient(0, 80, 0, VH); gr.addColorStop(0, se === 3 ? '#eef3fa' : P.grass2); gr.addColorStop(1, se === 3 ? '#d6deee' : P.dark);
  x.fillStyle = gr; x.fillRect(0, 80, VW, VH - 80);
  for (let k = 0; k < 40; k++) { const px = (k * 73.3) % VW, py = 90 + (k * 41.7) % (VH - 95); x.fillStyle = k % 2 ? (se === 3 ? '#ffffff' : P.tuft) : (se === 3 ? '#c9d4e8' : P.dark); x.beginPath(); x.moveTo(px - 2, py); x.lineTo(px, py - 4); x.lineTo(px + 2, py); x.fill(); }
  [[18, 92, 0.9], [52, 86, 0.75], [292, 90, 0.85], [262, 84, 0.7], [150, 82, 0.6]].forEach(([tx, ty, sc], k) => A.tree(x, tx, ty, sc, se, k, k % 2 === 1, 0));
  if (B.kind === 'invasion') { x.save(); x.translate(20, 150); x.scale(0.8, 0.8); A.building(x, 0, 0, 'tower', { se, t, lit: 0 }); x.restore(); x.save(); x.translate(26, 250); x.scale(0.7, 0.7); A.building(x, 0, 0, 'house', { se, t, lit: 0, lvl: 2 }); x.restore(); }
  const pos = layout();
  const units = B.heroes.concat(B.enemies).slice().sort((a, b) => pos[a.uid].y - pos[b.uid].y);
  units.forEach(u => {
    const p = pos[u.uid]; let ox = 0;
    if (anim.lunge[u.uid]) ox = u.side === 'h' ? 14 : -14;
    if (anim.shake[u.uid]) { ox += (anim.shake[u.uid] % 2 ? 2 : -2); anim.shake[u.uid]--; }
    const X = p.x + ox, Y = p.y;
    x.globalAlpha = u.hp <= 0 ? 0.35 : 1;
    if (u.side === 'h' && u.militia) for (let m = 0; m < u.militia; m++) { x.save(); x.translate(X - 26 - (m % 2) * 13, Y - 10 - Math.floor(m / 2) * 10); x.scale(1.05, 1.05); A.militia(x, 0, 0, u.hp > 0 ? t : 0, m); x.restore(); }
    x.save(); x.translate(X, Y); x.scale(1.5, 1.5);
    if (u.side === 'h') A.hero(x, 0, 0, u.cls, u.hp > 0 ? t : 0); else A.enemy(x, 0, 0, u.k, u.hp > 0 ? t : 0);
    x.restore();
    if (anim.flash[u.uid]) { x.globalAlpha = 0.5; x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(X, Y - 22, 15, 25, 0, 0, Math.PI * 2); x.fill(); }
    x.globalAlpha = 1;
    if (u.hp > 0) {
      x.fillStyle = 'rgba(27,20,36,0.85)'; x.fillRect(X - 17, Y + 5, 34, 6);
      x.fillStyle = u.side === 'h' ? '#e04a3a' : '#f08a5a'; x.fillRect(X - 16, Y + 6, Math.max(1, 32 * u.hp / u.max), 4);
      if (u.shield) { x.fillStyle = '#a9dcf6'; x.fillRect(X - 16, Y + 6, Math.min(32, u.shield * 2), 1.6); }
      if (u.side === 'e' && u.intent && !busy) {
        const M = CM.EMOVES[u.intent.mv];
        x.fillStyle = 'rgba(27,20,36,0.8)'; x.beginPath(); x.roundRect ? x.roundRect(X - 18, Y - 72, 36, 17, 5) : x.rect(X - 18, Y - 72, 36, 17); x.fill();
        x.drawImage(CM.icon(INT_ICON[M.k] || 'sword', 1), X - 16, Y - 70, 13, 13);
        if (u.intent.n) { x.font = `800 11px ${getComputedStyle(document.body).fontFamily}`; x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.fillText(u.intent.n + (M.k === 'atkall' ? '×todos' : ''), X - 1, Y - 63); x.textBaseline = 'alphabetic'; }
      }
      let sx = X - 16; const stt = [];
      if (u.st.stun) stt.push('#c4a0ff'); if (u.st.bleed) stt.push('#ff6a6a'); if (u.st.burn) stt.push('#f2b544'); if (u.st.mark) stt.push('#e04a3a'); if (u.st.atkUp) stt.push('#8fd16a'); if (u.st.dodge) stt.push('#d0d4ea'); if (u.st.taunt) stt.push('#f5d55a');
      stt.forEach(c => { x.fillStyle = '#2b2335'; x.beginPath(); x.arc(sx + 3, Y + 15, 3.4, 0, Math.PI * 2); x.fill(); x.fillStyle = c; x.beginPath(); x.arc(sx + 3, Y + 15, 2.2, 0, Math.PI * 2); x.fill(); sx += 8; });
    }
    if (pendingSkill && !busy) {
      const Sk = CM.SKILLS[pendingSkill];
      const ok = (Sk.tgt === 'enemy' && u.side === 'e' && u.hp > 0) || (Sk.tgt === 'ally' && u.side === 'h' && u.hp > 0) || (Sk.tgt === 'fallen' && u.side === 'h' && u.hp <= 0);
      if (ok) { x.strokeStyle = `rgba(245,213,90,${0.6 + Math.sin(t / 150) * 0.4})`; x.lineWidth = 2.4; x.beginPath(); x.ellipse(X, Y + 1, 16, 5, 0, 0, Math.PI * 2); x.stroke(); }
    }
    if (active === u && !busy) { const b2 = Math.sin(t / 200) * 2; x.fillStyle = '#f5d55a'; x.beginPath(); x.moveTo(X - 6, Y - 62 + b2); x.lineTo(X + 6, Y - 62 + b2); x.lineTo(X, Y - 55 + b2); x.closePath(); x.fill(); }
  });
  if (anim.label) { const p = pos[anim.label.uid]; if (p) { x.font = `800 12px ${getComputedStyle(document.body).fontFamily}`; const w = x.measureText(anim.label.text).width + 14; const lx = Math.max(2, Math.min(VW - w - 2, p.x - w / 2)); x.fillStyle = 'rgba(27,20,36,0.88)'; x.beginPath(); x.roundRect ? x.roundRect(lx, p.y - 96, w, 20, 6) : x.rect(lx, p.y - 96, w, 20); x.fill(); x.fillStyle = '#fff8ea'; x.textBaseline = 'middle'; x.fillText(anim.label.text, lx + 7, p.y - 86); x.textBaseline = 'alphabetic'; } }
  anim.floats = anim.floats.filter(fl => { fl.t += 16; const a = 1 - fl.t / 900; if (a <= 0) return false; x.globalAlpha = a; x.font = `900 16px ${getComputedStyle(document.body).fontFamily}`; x.textAlign = 'center'; x.lineWidth = 4; x.strokeStyle = '#2b2335'; const yy = Math.max(16, fl.y - fl.t / 25); x.strokeText(fl.s, fl.x, yy); x.fillStyle = fl.c; x.fillText(fl.s, fl.x, yy); x.textAlign = 'left'; x.globalAlpha = 1; return true; });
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

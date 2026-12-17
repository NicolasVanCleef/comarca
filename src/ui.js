/* COMARCA — interfaz */
'use strict';
(function () {
const CM = window.CM, R = CM.R, S = CM.Sound;
const $ = s => document.querySelector(s);
const G = CM.G = { st: null, demo: null, speed: 1, acc: 0, last: 0, sel: -1, selB: null, modal: null, frameT: 0, saveT: 0 };
const SAVE = 'comarca.save';
const RES4 = ['food', 'gold', 'faith', 'prod'];
const RES6 = CM.RES_KEYS;
const ico = (k, cls) => `<i style="background-image:url(${CM.iconURL(k, 3)})"${cls ? ` class="${cls}"` : ''}></i>`;
const fmtN = n => (n > 0 ? '+' : '') + n;
function yieldsHTML(y, opts = {}) {
  const parts = [];
  ['food', 'gold', 'faith', 'prod', 'bread', 'tools', 'people', 'tp', 'mood'].forEach(k => { const v = y[k]; if (v) parts.push(`<span>${ico(k)}${opts.plain ? v : fmtN(v)}</span>`); });
  return parts.length ? `<div class="yields">${parts.join('')}</div>` : (opts.empty || '');
}
function costHTML(c) {
  const parts = [];
  ['food', 'gold', 'faith', 'prod', 'bread', 'tools', 'people'].forEach(k => { if (c[k]) parts.push(`<span>${ico(k)}${c[k]}</span>`); });
  return parts.length ? `<div class="yields">${parts.join('')}</div>` : '<div class="yields"><span>Gratis</span></div>';
}
function save() { if (!G.st || G.st.over) return; try { localStorage.setItem(SAVE, CM.serialize(G.st)); } catch (e) { } }
function clearSave() { try { localStorage.removeItem(SAVE); } catch (e) { } }
function loadSave() { try { const s = localStorage.getItem(SAVE); return s ? CM.deserialize(s) : null; } catch (e) { return null; } }
function toast(text, kind) {
  const d = document.createElement('div'); d.className = 'toast ' + (kind || ''); d.textContent = text;
  const box = $('#toasts'); box.prepend(d);
  while (box.children.length > 2) box.lastChild.remove();
  setTimeout(() => d.remove(), 3700);
}

/* ---------- arranque ---------- */
function boot() {
  R.init($('#map'));
  $('#ver').textContent = CM.VERSION;
  makeDemo();
  drawLogo();
  ['food', 'gold', 'faith', 'prod', 'people', 'bread', 'tools'].forEach(k => { $(`.res[data-r="${k}"] i`).style.backgroundImage = `url(${CM.iconURL(k, 3)})`; });
  $('#bookIcon').style.backgroundImage = `url(${CM.iconURL('book', 3)})`;
  $('#heroIcon').style.backgroundImage = `url(${CM.iconURL('sword', 3)})`;
  $('#crownIcon').style.backgroundImage = `url(${CM.iconURL('crown', 3)})`;
  $('#tpIcon').style.backgroundImage = `url(${CM.iconURL('tp', 3)})`;
  bindMenu(); bindHUD(); bindInput();
  refreshMenu();
  requestAnimationFrame(loop);
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.ALI_EMBED) navigator.serviceWorker.register('sw.js').catch(() => { });
}

function makeDemo() {
  const st = CM.newGame({ seed: (Date.now() % 100000) + 7, mode: 'skirmish', size: 24 });
  st.tiles.forEach(t => t.ex = 1);
  const c = st.start, ids = ['house', 'farm', 'house', 'wood', 'chapel', 'farm', 'windmill', 'market', 'house', 'tavern', 'farm', 'granary'];
  const order = st.tiles.map((t, i) => i).sort((a, b) => dist(st, a, c) - dist(st, b, c));
  let k = 0;
  for (const i of order) {
    if (k >= ids.length) break;
    const T = st.tiles[i]; if (T.b || T.f) continue;
    if (CM.BUILD[ids[k]].on.includes(T.t)) { T.b = { id: ids[k], left: 0 }; k++; }
  }
  G.demo = st; R.center(st, c); R.fitZoom();
}
function dist(st, a, b) { const [ax, ay] = CM.xy(st, a), [bx, by] = CM.xy(st, b); return Math.max(Math.abs(ax - bx), Math.abs(ay - by)) + (Math.abs(ax - bx) + Math.abs(ay - by)) * 0.01; }
function drawLogo() {
  const c = $('#logoArt'); c.width = 192; c.height = 80;
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  for (let i = 0; i < 6; i++) x.drawImage(CM.tileSprite('grass', i * 3, false, 0, 0), i * 32, 48);
  const put = (img, X, Y) => x.drawImage(img, X, Y);
  put(CM.forestSprite(1, false, false, 0), -4, 18); put(CM.buildSprite('windmill', 0, { se: 0 }), 26, 14); put(CM.buildSprite('chapel', 0, { se: 0 }), 62, 8);
  put(CM.buildSprite('house', 0, { lvl: 2, se: 0 }), 98, 16); put(CM.buildSprite('house', 0, { se: 0 }), 128, 24); put(CM.forestSprite(3, false, true, 0), 160, 20); put(CM.featSprite('chickens', 0), 46, 30);
}
/* ---------- menú ---------- */
function refreshMenu() {
  const sv = loadSave();
  $('#mContinue').classList.toggle('hidden', !sv || sv.over);
  if (sv && !sv.over) $('#mContinue').textContent = `Continuar · día ${sv.day}`;
  $('#mSound').textContent = 'Sonido: ' + (S.on ? 'sí' : 'no');
}
function bindMenu() {
  const unlock = () => S.unlock();
  document.addEventListener('pointerdown', unlock, { once: false });
  $('#mContinue').onclick = () => { const sv = loadSave(); if (sv) startGame(sv); };
  $('#mCampaign').onclick = () => setupModal('campaign');
  $('#mSkirmish').onclick = () => setupModal('skirmish');
  $('#mHow').onclick = () => howModal();
  $('#mSound').onclick = () => { S.toggle(); refreshMenu(); };
}
function setupModal(mode) {
  S.play('open');
  const cfg = { mode, faction: 'corona', timeMode: 'real', size: 28, every: 10 };
  const draw = () => {
    const F = CM.FACTIONS;
    openModal(`
      <h2>${mode === 'campaign' ? 'Campaña' : 'Partida libre'}</h2>
      <p>${mode === 'campaign' ? `Pagá ${CM.CAMPAIGN_GOAL} tributos al Rey para ganarte el título de señor de la comarca.` : 'Sin final: ¿cuántos tributos aguantás? Ajustá el mapa y el ritmo del Rey.'}</p>
      <div class="lbl">Facción</div>
      ${Object.keys(F).map(k => `<button class="fcard ${cfg.faction === k ? 'sel' : ''}" data-f="${k}"><span class="flag" style="background:${F[k].color}"></span><span><b>${F[k].n}</b><small>${F[k].d}</small></span></button>`).join('')}
      <div class="lbl">Tiempo</div>
      <div class="seg"><button class="pbtn ${cfg.timeMode === 'real' ? 'on' : ''}" data-t="real">Tiempo real</button><button class="pbtn ${cfg.timeMode === 'turn' ? 'on' : ''}" data-t="turn">Por días</button></div>
      ${mode === 'skirmish' ? `
      <div class="lbl">Tamaño del mapa</div>
      <div class="seg">${[[20, 'Chico'], [28, 'Normal'], [36, 'Grande']].map(([v, n]) => `<button class="pbtn ${cfg.size === v ? 'on' : ''}" data-z="${v}">${n}</button>`).join('')}</div>
      <div class="lbl">El Rey pide tributo cada</div>
      <div class="seg">${[[8, '8 días'], [10, '10 días'], [14, '14 días']].map(([v, n]) => `<button class="pbtn ${cfg.every === v ? 'on' : ''}" data-e="${v}">${n}</button>`).join('')}</div>` : ''}
      <div class="mbtns"><button class="pbtn go big" id="goStart">Empezar</button><button class="pbtn ghost" id="goBack">Volver</button></div>`);
    $('#modalBox').querySelectorAll('[data-f]').forEach(b => b.onclick = () => { cfg.faction = b.dataset.f; S.play('tap'); draw(); });
    $('#modalBox').querySelectorAll('[data-t]').forEach(b => b.onclick = () => { cfg.timeMode = b.dataset.t; S.play('tap'); draw(); });
    $('#modalBox').querySelectorAll('[data-z]').forEach(b => b.onclick = () => { cfg.size = +b.dataset.z; S.play('tap'); draw(); });
    $('#modalBox').querySelectorAll('[data-e]').forEach(b => b.onclick = () => { cfg.every = +b.dataset.e; S.play('tap'); draw(); });
    $('#goBack').onclick = closeModal;
    $('#goStart').onclick = () => {
      closeModal();
      const st = CM.newGame(Object.assign({ seed: (Math.random() * 2 ** 31) >>> 0 }, cfg));
      startGame(st, true);
    };
  };
  draw();
}

function startGame(st, fresh) {
  G.st = st; G.sel = -1; G.selB = null; G.acc = 0;
  G.speed = st.timeMode === 'real' ? 1 : 0;
  $('#menu').classList.add('hidden'); $('#hud').classList.remove('hidden');
  $('#timeCtl').classList.toggle('hidden', st.timeMode !== 'real');
  $('#btnNextDay').classList.toggle('hidden', st.timeMode === 'real');
  R.center(st, st.start); R.fitZoom(); R.fx = [];
  closeSheet();
  updateHUD();
  if (fresh) {
    save();
    const F = CM.FACTIONS[st.faction];
    openModal(`<h2>${ico('crown')}Carta del Rey</h2>
      <p>Por la presente, concedo a ${F.n} estas tierras salvajes para que funden una comarca.</p>
      <p>A cambio, cada tanto enviaré a mis recaudadores. <b>Si no pagan el tributo, perderán estas tierras.</b></p>
      <p class="why">Tocá las casillas con niebla junto a tu aldea para explorarlas. Tocá una casilla libre para construir. Los edificios rinden más según lo que tengan alrededor.</p>
      <div class="mbtns"><button class="pbtn go big" id="okKing">A trabajar</button></div>`, true);
    $('#okKing').onclick = () => { closeModal(); S.play('crown'); };
  } else if (st.pending) showPending();
}
function toMenu() {
  save(); G.st = null; closeSheet(); closeModal();
  $('#hud').classList.add('hidden'); $('#menu').classList.remove('hidden');
  makeDemo(); refreshMenu();
}

/* ---------- HUD ---------- */
function bindHUD() {
  $('#btnMenu').onclick = () => pauseMenu();
  $('#btnTech').onclick = () => techModal();
  $('#btnTribute').onclick = () => tributeModal(false);
  $('#btnDay').onclick = () => dayModal();
  $('#btnBook').onclick = () => bookModal();
  $('#btnHeroes').onclick = () => CM.heroesModal();
  $('#btnMood').onclick = () => moodModal();
  $('#timeCtl').querySelectorAll('button').forEach(b => b.onclick = () => { G.speed = +b.dataset.s; S.play('tap'); updateHUD(); });
  $('#btnNextDay').onclick = () => { if (!G.st || G.modal || G.st.pending) return; nextDay(); };
}
let lastRes = {};
function updateHUD() {
  const st = G.st; if (!st) return;
  const d = CM.daily(st);
  const goods = { bread: CM.has(st, 'bake') || st.res.bread > 0, tools: CM.has(st, 'smith') || st.res.tools > 0 };
  let cols = 5;
  ['bread', 'tools'].forEach(k => { $(`.res[data-r="${k}"]`).classList.toggle('hidden', !goods[k]); if (goods[k]) cols++; });
  $('#topbar').style.setProperty('--cols', cols);
  RES6.forEach(k => {
    const el = $(`.res[data-r="${k}"]`);
    const v = Math.floor(st.res[k] || 0);
    el.querySelector('b').textContent = v;
    const sm = el.querySelector('small'); sm.textContent = d[k] ? fmtN(d[k]) : '·';
    sm.className = d[k] < 0 ? 'neg' : d[k] > 0 ? 'pos' : '';
    if (lastRes[k] !== undefined && lastRes[k] !== v) { el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }
    lastRes[k] = v;
  });
  const pe = $('.res[data-r="people"]');
  pe.querySelector('b').textContent = st.people;
  const sm = pe.querySelector('small'); sm.textContent = 'de ' + st.pop; sm.className = '';
  // día y clima
  $('#wIcon').style.backgroundImage = `url(${CM.iconURL(st.weather, 3)})`;
  $('#dayTxt').textContent = `Día ${st.day}`;
  $('#seasonTxt').textContent = CM.SEASONS[CM.season(st)].n;
  const ML = CM.moodLv(st);
  $('#moodIcon').style.backgroundImage = `url(${CM.iconURL(st.mood >= 45 ? 'mood' : 'moodbad', 3)})`;
  $('#moodTxt').textContent = Math.round(st.mood ?? 60); $('#moodTxt').style.color = ML.c; $('#moodLv').textContent = ML.n;
  $('#bookBadge').classList.toggle('hidden', !(st.day >= (st.lawReady || 1) && Object.keys(CM.LAWS).some(k => !CM.law(st, k) && !(CM.LAWS[k].ex && CM.law(st, CM.LAWS[k].ex)) && CM.afford(st, CM.LAWS[k].cost))));
  // tributo
  const T = st.tribute, left = T.due - st.day, ok = CM.canPayTribute(st);
  const tb = $('#btnTribute');
  tb.classList.toggle('warn', left <= 2 && !ok); tb.classList.toggle('ready', ok);
  $('#tribTxt').innerHTML = `${left <= 0 ? '¡Hoy!' : left === 1 ? '1 día' : left + ' días'}` + Object.entries(T.amount).map(([k, v]) => `<span class="need ${(k === 'people' ? st.people : st.res[k]) >= v ? 'ok' : 'no'}">${ico(k)}${v}</span>`).join('');
  // saber
  $('#tpBadge').textContent = st.tp;
  $('#btnHeroes').classList.toggle('hidden', !(CM.has(st, 'war') || (st.heroes || []).length));
  $('#heroBadge').classList.toggle('hidden', !(st.heroes || []).some(h => h.choices));
  $('#btnTech').classList.toggle('has', st.tp >= CM.techCost(st) && Object.keys(CM.TECHS).some(t => !st.techs[t]));
  $('#timeCtl').querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.s === G.speed));
}

/* ---------- entrada ---------- */
function bindInput() {
  const cv = $('#map');
  const pts = new Map(); let drag = null, pinch = null, moved = false;
  cv.addEventListener('pointerdown', e => {
    cv.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 1) { drag = { x: e.clientX, y: e.clientY, cx: R.cam.x, cy: R.cam.y }; moved = false; G.camT = null; }
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: R.cam.z }; moved = true; }
  });
  cv.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const st = G.st || G.demo;
    if (pinch && pts.size >= 2) {
      const [a, b] = [...pts.values()];
      const nz = Math.max(1.5, Math.min(7, pinch.z * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d));
      R.cam.z = nz; R.clamp(st); return;
    }
    if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 8) moved = true;
      if (moved) { R.cam.x = drag.cx - dx / R.cam.z; R.cam.y = drag.cy - dy / R.cam.z; R.clamp(st); }
    }
  });
  const up = e => {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId);
    if (pts.size < 2) pinch = null;
    if (pts.size === 0) {
      if (!moved && drag && G.st && !G.modal) tapTile(R.pick(G.st, e.clientX, e.clientY));
      drag = null;
    }
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); R.cam.z = Math.max(1.5, Math.min(7, R.cam.z * (e.deltaY < 0 ? 1.12 : 0.89))); }, { passive: false });
}
function tapTile(i) {
  if (i < 0) { closeSheet(); return; }
  S.play('tap');
  if (G.sel === i && !$('#sheet').classList.contains('hidden')) { closeSheet(); return; }
  G.sel = i; G.selB = null; R.sel = i; R.preview = null;
  openSheet();
  // centrar la casilla en la parte visible
  const [x, y] = CM.xy(G.st, i);
  const sheetH = $('#sheet').getBoundingClientRect().height;
  const visCenter = (R.h - sheetH) * 0.55;
  G.camT = { x: (x + 0.5) * 16, y: (y + 0.5) * 16 + (R.h / 2 - visCenter) / R.cam.z };
}

/* ---------- hoja de casilla ---------- */
const REASON = { ocupado: 'Ocupado', terreno: 'Terreno no apto', despejar: 'Despejá la casilla', agua: 'Junto al agua', tierra: 'Debe tocar tierra', animales: 'Sobre vacas o gallinas', gente: 'Falta gente libre', obras: 'Obras al máximo', recursos: 'Faltan recursos' };
function tilePic(i) {
  const st = G.st, T = st.tiles[i];
  const c = document.createElement('canvas'); c.width = 32; c.height = 44; const x = c.getContext('2d');
  const winter = CM.isWinter(st), se = CM.season(st);
  if (!T.ex) { x.fillStyle = '#a6abcc'; x.fillRect(0, 0, 32, 44); x.fillStyle = '#d6daee'; x.fillRect(5, 10, 14, 2); x.fillRect(13, 28, 12, 2); x.fillStyle = '#9397ba'; x.fillRect(5, 13, 14, 2); x.fillRect(13, 31, 12, 2); x.drawImage(CM.icon('explore', 1), 8, 14); return c.toDataURL(); }
  x.fillStyle = T.t === 'water' ? '#3a7fc4' : '#4f9a3c'; x.fillRect(0, 0, 32, 12);
  x.drawImage(CM.groundTile(st, i, 0, winter), 0, 12);
  const top = -4;
  if (T.t === 'mountain') x.drawImage(CM.mountainSprite(winter, T.v), 0, top);
  if (T.t === 'forest' && !T.b) x.drawImage(CM.forestSprite(T.v, winter, false, se), 0, top);
  if (T.b) x.drawImage(T.b.left ? CM.scaffold() : CM.buildSprite(T.b.id, 0, { se, lvl: T.b.lvl || 1, crop: T.b.id === 'farm' ? CM.farmLook(st, T) : '' }), 0, top);
  else if (T.f) x.drawImage(CM.featSprite(T.f, 0), 0, top);
  return c.toDataURL();
}
function previewDelta(i, id) {
  const st = G.st, T = st.tiles[i];
  const before = CM.daily(st), oldB = T.b, oldF = T.f;
  T.b = { id, left: 0, crop: id === 'farm' ? CM.defaultCrop(st) : undefined }; if (T.f === 'deer' || T.f === 'stump') T.f = null;
  const after = CM.daily(st), own = CM.yieldOf(st, i, true);
  T.b = oldB; T.f = oldF;
  const d = {}; RES4.forEach(k => { if (after[k] - before[k]) d[k] = after[k] - before[k]; });
  if (id === 'house') d.people = CM.houseCap(st, 1);
  return { d, own };
}
function openSheet() {
  const st = G.st, i = G.sel; if (!st || i < 0) return;
  const T = st.tiles[i], el = $('#sheet');
  let title, sub, body = '';
  if (!T.ex) {
    title = 'Tierra sin explorar'; sub = 'La niebla no deja ver qué hay.';
  } else if (T.b) {
    const B = CM.BUILD[T.b.id];
    title = T.b.id === 'house' && !T.b.left ? CM.HOUSE_LV[T.b.lvl || 1].n : B.n; sub = T.b.left ? `En obra: faltan ${T.b.left} día${T.b.left > 1 ? 's' : ''}` : CM.TERRAIN[T.t].n + (T.b.work ? ` · ${T.b.work} trabajador${T.b.work > 1 ? 'es' : ''}` : '');
    body += `<div class="sh-sec"><div class="why">${T.b.id === 'house' ? `Viven ${CM.houseCap(st, T.b.lvl || 1)} habitantes. Pagan impuestos y comen todos los días.` : B.d}</div></div>`;
    if (!T.b.left) {
      const { y, why } = CM.yieldOf(st, i, true);
      body += `<div class="sh-sec"><h3>Rinde por día</h3>${yieldsHTML(y, { empty: '<div class="why">No produce por sí mismo: potencia a sus vecinos.</div>' })}${why.length ? `<div class="why">${why.join('<br>')}</div>` : ''}</div>`;
      if (T.b.id === 'farm') body += cropHTML(T);
      if (T.b.id === 'house') body += upgradeHTML(i);
    }
    if (T.f && (T.f === 'wolves' || T.f === 'bandits')) body += `<div class="sh-sec"><div class="why">${CM.FEATURES[T.f].d}</div></div>`;
  } else {
    title = T.f ? CM.FEATURES[T.f].n : CM.TERRAIN[T.t].n;
    sub = T.f ? CM.TERRAIN[T.t].n : ({ grass: 'Buena tierra para construir.', forest: 'Se puede talar. Los leñadores vecinos rinden más.', mountain: 'Sólo admite minas.', water: 'Con Pesca podés poner un muelle.', sand: 'Tierra seca: no sirve para granjas.', snow: 'Tierra fría: no sirve para granjas.' })[T.t];
    if (T.f) body += `<div class="sh-sec"><div class="why">${CM.FEATURES[T.f].d}</div></div>`;
  }
  const acts = CM.tileActions(st, i);
  if (acts.length) {
    body += `<div class="sh-sec"><h3>Acciones</h3><div class="acts">` + acts.map(a => {
      let ok = !a.cost || CM.afford(st, a.cost);
      let note = a.d;
      if (a.k === 'explore') { if (st.explore.length >= CM.explorers(st)) { ok = false; note = 'Ya hay exploradores en camino.'; } else if (st.people < 1) { ok = false; note = 'No hay habitantes libres.'; } }
      return `<button class="pbtn ${a.k === 'demolish' ? 'red' : a.k === 'explore' ? 'go' : ''}" data-a="${a.k}" ${ok ? '' : 'disabled'}><span>${a.n}</span>${a.cost && Object.keys(a.cost).some(k => a.cost[k]) ? `<span class="yields" style="font-size:12px">Cuesta ${costHTML(a.cost).replace('<div class="yields">', '').replace('</div>', '')}</span>` : ''}${a.gain ? yieldsHTML(a.gain) : ''}<small>${note}</small></button>`;
    }).join('') + `</div></div>`;
  }
  if (T.ex && !T.b) {
    const ids = CM.BUILD_ORDER.filter(id => CM.BUILD[id].on.includes(T.t));
    if (ids.length) {
      body += `<div class="sh-sec"><h3>Construir · obras ${CM.building(st)}/${CM.builders(st)}</h3><div class="blist">` + ids.map(id => {
        const r = CM.canBuild(st, i, id), B = CM.BUILD[id];
        const locked = r === 'tech';
        const pv = locked ? null : previewDelta(i, id);
        return `<button class="bcard ${r === true ? '' : 'no'} ${G.selB === id ? 'sel' : ''}" data-b="${id}"><img src="${CM.spriteURL('b', id, 3)}" alt=""><span class="nm">${B.n}</span>${locked ? `<span class="why2">Requiere ${CM.TECHS[B.tech].n}</span>` : yieldsHTML(pv.d, { empty: '<div class="yields"><span>—</span></div>' })}${r !== true && !locked ? `<span class="why2">${REASON[r] || ''}</span>` : ''}</button>`;
      }).join('') + `</div>`;
      if (G.selB) {
        const id = G.selB, B = CM.BUILD[id], r = CM.canBuild(st, i, id), pv = r === 'tech' ? null : previewDelta(i, id);
        body += `<div class="confirm"><div class="info"><b>${B.n}.</b> ${B.d}</div>
          <div class="info" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">Costo ${costHTML(CM.costOf(st, id))} · ${CM.daysOf(st, id)} día${CM.daysOf(st, id) > 1 ? 's' : ''} · ${B.work ? `${ico('people')}${B.work} trabajador${B.work > 1 ? 'es' : ''}` : 'sin trabajadores'}</div>
          ${pv && pv.own.why.length ? `<div class="why">${pv.own.why.join(' · ')}</div>` : ''}
          <button class="pbtn go big" id="doBuild" ${r === true ? '' : 'disabled'}>${r === true ? 'Construir ' + B.n.toLowerCase() : (r === 'tech' ? 'Requiere ' + CM.TECHS[B.tech].n : REASON[r])}</button></div>`;
      }
      body += `</div>`;
    }
  }
  el.innerHTML = `<div class="sh-head"><img class="pic" src="${tilePic(i)}" alt=""><div><h2>${title}</h2><p>${sub || ''}</p></div><button class="pbtn sq x" id="shClose" aria-label="Cerrar">✕</button></div>${body}`;
  el.classList.remove('hidden');
  $('#shClose').onclick = closeSheet;
  el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
    const k = b.dataset.a;
    if (k === 'fight') { CM.partySelect(CM.battleTile(st, i), i); return; }
    if (k === 'demolish') { confirmModal('¿Demoler este edificio?', 'Los trabajadores vuelven a quedar libres, pero no recuperás recursos.', () => { CM.doAction(st, i, k); afterAction(); }); return; }
    if (CM.doAction(st, i, k)) { S.play(k === 'explore' ? 'open' : 'coin'); afterAction(); }
  });
  el.querySelectorAll('[data-crop]').forEach(b => b.onclick = () => { if (CM.setCrop(st, i, b.dataset.crop)) { S.play('coin'); afterAction(); } });
  el.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { G.selB = b.dataset.b; R.preview = CM.BUILD[G.selB].tech && !CM.has(st, CM.BUILD[G.selB].tech) ? null : G.selB; S.play('tap'); openSheet(); const cf = el.querySelector('.confirm'); if (cf) cf.scrollIntoView({ block: 'nearest' }); });
  const up = $('#doUp'); if (up) up.onclick = () => { if (CM.upgradeHouse(st, i)) { S.play('done'); afterAction(); } };
  const db = $('#doBuild');
  if (db) db.onclick = () => { if (CM.build(st, i, G.selB)) { S.play('build'); R.preview = null; G.selB = null; afterAction(); } };
}
function upgradeHTML(i) {
  const st = G.st, u = CM.upgradeInfo(st, i); if (!u) return '';
  if (u.max) return `<div class="sh-sec"><h3>Vivienda</h3><div class="why">Es una casona, el nivel más alto. Come pan todos los días.</div></div>`;
  const L = u.L;
  return `<div class="sh-sec"><h3>Mejorar a ${L.n.toLowerCase()}</h3>
    ${u.needs.map(n => `<div class="need"><span class="${n.ok ? 'ok' : 'no'}">${n.ok ? '✓' : '✗'}</span>${n.n}</div>`).join('')}
    <div class="need"><span class="${u.canPay ? 'ok' : 'no'}">${u.canPay ? '✓' : '✗'}</span>Costo ${costHTML(L.cost)}</div>
    <div class="why">Rinde ${yieldsHTML({ gold: L.gold, food: L.food, faith: L.faith || 0, bread: L.bread || 0 })} y suma ${L.add} habitantes.</div>
    <button class="pbtn go" id="doUp" style="width:100%;margin-top:6px" ${u.ok ? '' : 'disabled'}>Mejorar a ${L.n.toLowerCase()}</button></div>`;
}
const SE = ['P', 'V', 'O', 'I'];
function cropHTML(T) {
  const st = G.st, se = CM.season(st), cur = T.b.crop || 'wheat';
  return `<div class="sh-sec"><h3>Cultivo · ${CM.SEASONS[se].n.toLowerCase()}</h3><div class="crops">` + CM.CROP_ORDER.map(k => {
    const C = CM.CROPS[k], inS = C.s.includes(se), own = k === cur;
    const ok = own || (inS && st.res.gold >= C.seed);
    const eff = Object.keys(C.y).length ? yieldsHTML(C.y) : '<div class="yields"><span>base</span></div>';
    return `<button class="crop ${own ? 'sel' : ''} ${inS ? '' : 'off'}" data-crop="${k}" ${ok && !own ? '' : 'disabled'}><img src="${cropURL(k)}" alt=""><b>${C.n}</b>${eff}<span class="ss">${[0, 1, 2, 3].map(n => `<em class="${C.s.includes(n) ? 'on' : ''}${n === se ? ' now' : ''}">${SE[n]}</em>`).join('')}</span><small>${own ? 'Sembrado' : !inS ? 'Fuera de estación' : C.seed ? `${C.seed} de oro` : 'Gratis'}</small></button>`;
  }).join('') + `</div><div class="why">${CM.CROPS[cur].d} Al cambiar de estación, los cultivos fuera de temporada casi no rinden: volvé a sembrar.</div></div>`;
}
function cropURL(k) { return CM.sprite('cu3:' + k, () => { const c = document.createElement('canvas'); c.width = 32; c.height = 32; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(CM.farmSprite(k), 2, 18, 28, 26, 0, 0, 32, 30); return c.toDataURL(); }); }
function closeSheet() { $('#sheet').classList.add('hidden'); G.sel = -1; R.sel = -1; R.preview = null; G.selB = null; }
function afterAction() { flush(); updateHUD(); if (G.sel >= 0) openSheet(); save(); }

/* ---------- eventos del motor ---------- */
function flush() {
  const st = G.st; if (!st) return;
  const evs = st.ev; st.ev = [];
  let yieldShown = false;
  evs.forEach(e => {
    switch (e.t) {
      case 'gain': if (e.g.gold > 0) R.effect(st, 'coin', e.i); Object.entries(e.g).forEach(([k, v], n) => setTimeout(() => R.float(st, e.i, fmtN(v), v < 0 ? '#ff8a7a' : '#fffbe8', k), n * 180)); break;
      case 'done': R.float(st, e.i, '¡Listo!', '#f5d55a'); R.effect(st, 'done', e.i); S.play('done'); break;
      case 'revealed': if (e.f) R.float(st, e.i, CM.FEATURES[e.f].n, '#bfe6fb'); R.effect(st, 'reveal', e.i); S.play('reveal'); break;
      case 'attack': R.float(st, e.i, '¡Ataque!', '#ff8a7a'); R.effect(st, 'attack', e.i); S.play('bad'); break;
      case 'build': R.effect(st, 'build', e.i); break;
      case 'demolish': R.effect(st, 'demolish', e.i); break;
      case 'spawn': R.float(st, e.i, '¡Lobos!', '#ff8a7a'); break;
      case 'yield': if (!yieldShown) { yieldShown = true; floatYields(); } break;
      case 'tech': S.play('tech'); break;
      case 'levelup': S.play('tech'); break;
      case 'upgrade': R.float(st, e.i, '¡Mejorada!', '#f5d55a'); R.effect(st, 'upgrade', e.i); break;
      case 'law': S.play('tech'); break;
      case 'crop': R.float(st, e.i, CM.CROPS[e.crop].n, '#e9ffd0'); break;
      case 'season': if (e.withered) S.play('bad'); break;
      case 'tribute': S.play('crown'); break;
      case 'hunger': S.play('bad'); break;
      case 'log': if (e.kind) toast(e.text, e.kind); break;
      case 'over': setTimeout(() => gameOver(), 400); break;
    }
  });
  if (st.pending && !G.modal && !st.over && !G.inBattle) showPending();
}
function floatYields() {
  const st = G.st;
  st.tiles.forEach((t, i) => {
    if (!t.b || t.b.left) return;
    const y = CM.yieldOf(st, i);
    const ks = RES4.filter(k => y[k] > 0);
    if (!ks.length) return;
    const k = ks.sort((a, b) => y[b] - y[a])[0];
    R.float(st, i, '+' + y[k], '#fffbe8', k);
  });
}
function nextDay() {
  const st = G.st;
  CM.endDay(st);
  G.acc = 0;
  if (st.timeMode !== 'real') R.dayPulse();
  S.play('day');
  flush(); updateHUD();
  if (G.sel >= 0 && !$('#sheet').classList.contains('hidden')) openSheet();
  save();
}
function showPending() {
  const st = G.st;
  if (CM.PENDING_UI && CM.PENDING_UI[st.pending.k]) CM.PENDING_UI[st.pending.k](st);
  else if (st.pending.k === 'tribute') tributeModal(true);
  else if (st.pending.k === 'decree') decreeModal();
  else if (st.pending.k === 'event') eventModal();
}

/* ---------- modales ---------- */
function openModal(html, locked) { G.modal = { locked }; $('#modalBox').innerHTML = html; $('#modal').classList.remove('hidden'); $('#modal').onclick = e => { if (e.target.id === 'modal' && !locked) closeModal(); }; }
function closeModal() { G.modal = null; $('#modal').classList.add('hidden'); if (G.st && G.st.pending && !G.st.over) setTimeout(() => { if (!G.modal && !G.inBattle && G.st && G.st.pending) showPending(); }, 50); }
function confirmModal(t, d, fn) {
  openModal(`<h2>${t}</h2><p>${d}</p><div class="mbtns"><button class="pbtn red" id="cY">Sí</button><button class="pbtn ghost" id="cN">Cancelar</button></div>`);
  $('#cY').onclick = () => { closeModal(); fn(); }; $('#cN').onclick = closeModal;
}
function reqHTML(amount) {
  const st = G.st;
  return `<div class="req">${Object.entries(amount).map(([k, v]) => { const have = k === 'people' ? st.people : Math.floor(st.res[k]); return `<span class="${have >= v ? 'ok' : 'no'}">${ico(k)}${v}<small style="font-size:12px;font-weight:400">&nbsp;(${have})</small></span>`; }).join('')}</div>`;
}
function tributeModal(due) {
  const st = G.st, T = st.tribute, ok = CM.canPayTribute(st), pl = CM.postsLeft(st);
  S.play(due ? 'crown' : 'open');
  const left = T.due - st.day;
  const goal = st.goal ? `<p class="why">Tributos pagados: ${st.stats.tributes} de ${st.goal}.</p>` : `<p class="why">Tributos pagados: ${st.stats.tributes}.</p>`;
  if (due) {
    openModal(`<h2>${ico('crown')}Llegó el recaudador</h2>
      <p>El Rey exige su tributo n.º ${st.stats.tributes + 1}:</p>${reqHTML(T.amount)}${goal}${peopleHint(T)}
      ${!ok && pl <= 0 ? '<p><b>No te quedan prórrogas.</b> Si no podés pagar, el Rey te quita la comarca.</p>' : ''}
      <div class="mbtns">
        <button class="pbtn go" id="tPay" ${ok ? '' : 'disabled'}>Pagar el tributo</button>
        ${pl > 0 ? `<button class="pbtn" id="tPost">Pedir prórroga: 4 días, +20% (quedan ${pl})</button>` : ''}
        ${!ok && pl <= 0 ? '<button class="pbtn red" id="tLose">Entregar la comarca</button>' : ''}
      </div>`, true);
  } else {
    openModal(`<h2>${ico('crown')}Tributo del Rey</h2>
      <p>${left <= 0 ? 'Vence hoy.' : `Vence en ${left} día${left > 1 ? 's' : ''} (día ${T.due}).`} Podés pagarlo antes.</p>${reqHTML(T.amount)}${goal}${peopleHint(T)}
      <p class="why">Cada tributo pide más que el anterior. Si al vencer no podés pagar, podés pedir prórroga (hasta ${CM.MAX_POSTPONE} en toda la partida, y cada una sube el pedido un 20%).</p>
      <div class="mbtns"><button class="pbtn go" id="tPay" ${ok ? '' : 'disabled'}>Pagar ahora</button><button class="pbtn ghost" id="tClose">Cerrar</button></div>`);
    $('#tClose').onclick = closeModal;
  }
  const pay = $('#tPay'); if (pay) pay.onclick = () => { if (CM.payTribute(st)) { G.modal = null; $('#modal').classList.add('hidden'); updateHUD(); save(); if (!st.over) toast(`El Rey está conforme. Próximo tributo: día ${st.tribute.due}.`, 'good'); flush(); } };
  const post = $('#tPost'); if (post) post.onclick = () => { CM.postpone(st); closeModal(); flush(); updateHUD(); save(); };
  const lose = $('#tLose'); if (lose) lose.onclick = () => { CM.loseTribute(st); closeModal(); flush(); };
}
function peopleHint(T) { return T.amount.people && G.st.people < T.amount.people ? '<p class="why">El Rey se lleva habitantes <b>libres</b>. Construí casas o demolé un edificio para liberar trabajadores.</p>' : ''; }
function decreeModal() {
  const st = G.st, opts = st.pending.opts;
  S.play('crown');
  openModal(`<h2>${ico('crown')}Decreto del Rey</h2>
    <p>Satisfecho con tu tributo, el Rey firma un decreto en favor de la comarca. Elegí uno:</p>
    ${opts.map(k => { const D = CM.DECREES[k]; return `<button class="fcard decree" data-d="${k}"><span class="seal"></span><span><b>${D.n}</b><small>${D.d}</small>${D.con ? `<small class="con">${D.con}</small>` : ''}</span></button>`; }).join('')}`, true);
  $('#modalBox').querySelectorAll('[data-d]').forEach(b => b.onclick = () => { if (CM.chooseDecree(st, b.dataset.d)) { S.play('tech'); closeModal(); flush(); updateHUD(); if (G.sel >= 0) openSheet(); save(); } });
}
function eventModal() {
  const st = G.st, e = CM.EVENTS.find(x => x.k === st.pending.e), v = CM.eventView(st, e);
  S.play('open');
  openModal(`<h2>${e.fest ? ico('faith') : ''}${v.t}</h2>${e.fest ? `<p class="why">Festival de ${CM.SEASONS[CM.season(st)].n.toLowerCase()}</p>` : ''}<p>${v.d}</p><div class="mbtns">${v.chs.map((c, n) => `<button class="pbtn" data-c="${n}" ${c.ok ? '' : 'disabled'}><span>${c.n}</span>${c.cost ? costHTML(c.cost) : ''}</button>`).join('')}</div>`, true);
  $('#modalBox').querySelectorAll('[data-c]').forEach(b => b.onclick = () => { CM.chooseEvent(st, +b.dataset.c); closeModal(); flush(); updateHUD(); save(); });
}
function techModal() {
  const st = G.st, cost = CM.techCost(st);
  S.play('open');
  const draw = () => {
    openModal(`<h2>${ico('tp')}Saber · ${st.tp} punto${st.tp === 1 ? '' : 's'}</h2>
      <p class="why">Cada edificio terminado da 1 punto de saber. Cada tecnología cuesta un punto más que la anterior. Próxima: <b>${CM.techCost(st)}</b>.</p>
      <div class="tgrid">${Object.keys(CM.TECHS).map(k => { const T = CM.TECHS[k], own = st.techs[k]; return `<button class="tcard ${own ? 'owned' : ''}" data-t="${k}" ${own || st.tp < CM.techCost(st) ? 'disabled' : ''}><b>${T.n}${own ? ' ✓' : ''}</b>${T.d}</button>`; }).join('')}</div>
      <div class="mbtns"><button class="pbtn ghost" id="tcClose">Cerrar</button></div>`);
    $('#tcClose').onclick = closeModal;
    $('#modalBox').querySelectorAll('[data-t]').forEach(b => b.onclick = () => { if (CM.buyTech(st, b.dataset.t)) { flush(); updateHUD(); save(); draw(); if (G.sel >= 0) openSheet(); } });
  };
  void cost; draw();
}
function dayModal() {
  const st = G.st, W = CM.WEATHER[st.weather], s = CM.season(st);
  const inSeason = (st.day - 1) % CM.SEASON_LEN + 1;
  openModal(`<h2>${ico(st.weather)}Día ${st.day}</h2>
    <p><b>${CM.SEASONS[s].n}</b>, día ${inSeason} de ${CM.SEASON_LEN}. ${s === 3 ? (st.faction === 'norte' ? 'Tus granjas resisten el frío.' : 'En invierno las granjas rinden la mitad.') : s === 2 ? 'Se acerca el invierno: juntá comida.' : ''}</p>
    <p><b>${W.n}:</b> ${W.d}</p>
    <p class="why">Cada estación tiene su festival el día ${CM.FESTIVAL_DAY}.${CM.withered(st) ? ` <b>${CM.withered(st)} granja${CM.withered(st) > 1 ? 's' : ''} con el cultivo fuera de estación.</b>` : ''}</p>
    ${Object.keys(st.decrees || {}).length ? `<div class="lbl">Decretos vigentes</div><div class="why">${Object.keys(st.decrees).map(k => `<b>${CM.DECREES[k].n}${st.decrees[k] > 1 ? ' ×' + st.decrees[k] : ''}:</b> ${CM.DECREES[k].d}${CM.DECREES[k].con ? ' ' + CM.DECREES[k].con : ''}`).join('<br>')}</div>` : ''}
    <div class="stats"><span>Edificios</span><b>${st.stats.built}</b><span>Casillas exploradas</span><b>${st.stats.explored}</b><span>Tributos pagados</span><b>${st.stats.tributes}</b><span>Prórrogas usadas</span><b>${st.posts || 0} de ${CM.MAX_POSTPONE + (st.extraPosts || 0)}</b><span>Puntaje</span><b>${CM.score(st)}</b></div>
    <div class="mbtns"><button class="pbtn ghost" id="dClose">Cerrar</button></div>`);
  $('#dClose').onclick = closeModal;
}
const BOOK_TABS = [['laws', 'Leyes'], ['log', 'Registro']];
CM.BOOK_TABS = BOOK_TABS; CM.BOOK = {};
function bookModal(tab) {
  const st = G.st; tab = tab || G.bookTab || 'laws'; G.bookTab = tab;
  S.play('open');
  let body = '';
  if (tab === 'laws') {
    const wait = Math.max(0, (st.lawReady || 1) - st.day);
    body = `<p class="why">Las leyes son permanentes y cambian el ánimo del pueblo. Algunas se excluyen entre sí. ${wait ? `<b>Podés firmar otra ley en ${wait} día${wait > 1 ? 's' : ''}.</b>` : 'Podés firmar una ley ahora.'}</p>` +
      Object.keys(CM.LAWS).map(k => { const L = CM.LAWS[k], signed = CM.law(st, k), blocked = L.ex && CM.law(st, L.ex); const ok = !signed && !blocked && !wait && CM.afford(st, L.cost);
        return `<button class="law ${signed ? 'signed' : ''} ${blocked ? 'blocked' : ''}" data-law="${k}" ${ok ? '' : 'disabled'}><span class="md ${L.mood > 0 ? 'pos' : 'neg'}">${fmtN(L.mood)} ánimo</span><b>${L.n}${signed ? ' ✓' : ''}</b><br>${L.d}${blocked ? `<br><small>Incompatible con ${CM.LAWS[L.ex].n}.</small>` : ''}${!signed && !blocked ? `<div class="yields">Firmar: ${costHTML(L.cost).replace('<div class="yields">', '').replace('</div>', '')}</div>` : ''}</button>`; }).join('');
  } else if (tab === 'log') {
    body = `<div class="log">${st.log.map(l => `<div class="${l.kind}"><span class="d">Día ${l.d}</span>${l.text}</div>`).join('') || '<div>Nada todavía.</div>'}</div>`;
  } else if (CM.BOOK[tab]) body = CM.BOOK[tab](st);
  openModal(`<h2>${ico('book')}Libro de la comarca</h2><div class="tabs">${BOOK_TABS.map(([k, n]) => `<button class="pbtn ${k === tab ? 'on' : ''}" data-tab="${k}">${n}</button>`).join('')}</div>${body}<div class="mbtns"><button class="pbtn ghost" id="bkClose">Cerrar</button></div>`);
  $('#bkClose').onclick = closeModal;
  $('#modalBox').querySelectorAll('[data-tab]').forEach(b => b.onclick = () => bookModal(b.dataset.tab));
  $('#modalBox').querySelectorAll('[data-law]').forEach(b => b.onclick = () => { const k = b.dataset.law; confirmModal(`¿Firmar ${CM.LAWS[k].n}?`, 'Las leyes no se pueden derogar.', () => { if (CM.signLaw(st, k)) { flush(); updateHUD(); save(); bookModal('laws'); } }); });
  if (CM.BOOK_BIND && CM.BOOK_BIND[tab]) CM.BOOK_BIND[tab](st);
}
CM.UI = { bookModal, openModal, closeModal, toast, updateHUD, flush, save, ico, yieldsHTML, costHTML, confirmModal, openSheet: () => openSheet() };
function moodModal() {
  const st = G.st, T = CM.moodTarget(st), L = CM.moodLv(st);
  openModal(`<h2>${ico('mood')}Ánimo: ${L.n}</h2>
    <div class="bar"><div style="width:${st.mood}%;background:${L.c}"></div></div>
    <p>Ánimo actual <b>${Math.round(st.mood)}</b>, tiende a <b>${T.v}</b> (cambia hasta 4 por día).</p>
    <p class="why">Furioso (menos de 25): −25% de producción y la gente se va. Descontento (25 a 44): −10%. Tranquilo (45 a 74): normal. Alegre (75 o más): +15%.</p>
    <div class="mrow"><span>Base</span><b>50</b></div>
    ${T.why.map(([n, t]) => `<div class="mrow"><span>${t}</span><b class="${n > 0 ? 'pos' : 'neg'}">${fmtN(n)}</b></div>`).join('')}
    <div class="mbtns"><button class="pbtn ghost" id="mdClose">Cerrar</button></div>`);
  $('#mdClose').onclick = closeModal;
}
function pauseMenu() {
  openModal(`<h2>Pausa</h2>
    <div class="mbtns"><button class="pbtn go" id="pRes">Seguir jugando</button><button class="pbtn" id="pHow">Cómo jugar</button><button class="pbtn" id="pSnd">Sonido: ${S.on ? 'sí' : 'no'}</button><button class="pbtn ghost" id="pMenu">Guardar y salir al menú</button><button class="pbtn red" id="pNew">Abandonar partida</button></div>`);
  $('#pRes').onclick = closeModal;
  $('#pHow').onclick = () => howModal();
  $('#pSnd').onclick = () => { S.toggle(); pauseMenu(); };
  $('#pMenu').onclick = () => toMenu();
  $('#pNew').onclick = () => confirmModal('¿Abandonar la partida?', 'Se borra la partida guardada.', () => { clearSave(); G.st.over = true; toMenu(); });
}
function howModal() {
  openModal(`<h2>Cómo jugar</h2><div class="how">
    <h3>El objetivo</h3><p>El Rey te dio unas tierras salvajes y cada tanto manda a cobrar un tributo cada vez más grande. Si llega el día y no podés pagarlo, podés pedir una prórroga (como mucho ${CM.MAX_POSTPONE} en la partida). Sin prórrogas, perdés la comarca. En campaña ganás al pagar ${CM.CAMPAIGN_GOAL} tributos.</p>
    <h3>Recursos</h3><ul><li>${ico('food')} <b>Comida:</b> la consumen las casas. Si se acaba, se va gente.</li><li>${ico('gold')} <b>Oro</b> y ${ico('prod')} <b>producción:</b> para construir y pagar.</li><li>${ico('faith')} <b>Fe:</b> la piden el Rey y algunos eventos.</li><li>${ico('people')} <b>Habitantes:</b> los libres pueden trabajar en edificios o explorar. Las casas suman habitantes.</li></ul>
    <h3>Explorar</h3><p>La niebla tapa todo: no sabés si hay pradera, bosque, montaña o agua hasta explorar. Tocá una casilla con niebla junto a lo explorado (la niebla más clara) y mandá a alguien: tarda unos días y puede encontrar cofres, ruinas, viajeros, aldeas, vetas… o lobos y bandidos.</p>
    <h3>Construir</h3><p>Tocá una casilla libre y elegí un edificio. La lista muestra cuánto cambiaría tu producción diaria con él. <b>Los vecinos importan:</b> las 8 casillas alrededor suben o bajan el rendimiento. Probá granjas junto a molinos, leñadores junto a bosques, mercados entre casas. Los edificios ocupan trabajadores mientras existan.</p>
    <h3>Cultivos</h3><p>Cada granja tiene un cultivo. Algunos rinden todo el año y otros sólo en una estación, pero mucho más. Cuando cambia la estación, los cultivos fuera de temporada casi no rinden: tocá la granja y sembrá otro. Los nabos aguantan el invierno.</p>
    <h3>Festivales</h3><p>El día ${CM.FESTIVAL_DAY} de cada estación hay un festival: Flores, Sol, Cosecha y Luces. Elegís cómo celebrarlo.</p>
    <h3>Decretos del Rey</h3><p>Cada vez que pagás un tributo, el Rey te deja elegir uno de tres decretos con ventajas permanentes. Algunos tienen su contra.</p>
    <h3>Ánimo</h3><p>El pueblo puede estar furioso, descontento, tranquilo o alegre, y eso cambia cuánto produce todo. Suben el ánimo las capillas, las tabernas, las viviendas dignas, el pan y las fiestas; lo bajan el hambre, el invierno y algunas leyes.</p>
    <h3>Viviendas</h3><p>Las cabañas pueden mejorar a casa (con capilla y mercado cerca) y a casona (con taberna cerca y pan en el almacén). Cada nivel suma gente y oro.</p>
    <h3>Cadenas de producción</h3><p>La panadería, junto a un molino, convierte comida en pan. La herrería, cerca de una mina, convierte oro y producción en herramientas. El aserradero potencia a los leñadores vecinos.</p>
    <h3>Libro de leyes</h3><p>Desde el libro firmás leyes permanentes, cada una con su efecto y su costo de ánimo. Después de firmar una, tenés que esperar ${CM.LAW_COOLDOWN} días para la siguiente.</p>
    <h3>Pedidos y consejo</h3><p>Los aldeanos piden cosas (tres granjas juntas, más casas, despensa llena…) y premian si cumplís a tiempo. Los consejeros traen decisiones de sí o no que mueven tus recursos y tu relación con el Rey, la Iglesia y el pueblo.</p>
    <h3>Héroes y combate</h3><p>Con la tecnología Milicia construís un cuartel y reclutás héroes: caballero, arquera, clérigo, pícara o hechicera, cada uno con un rasgo. Cada héroe lidera un escuadrón de hasta 4 milicianos. En combate, cada turno elegís una habilidad (una carta) para cada héroe; las más fuertes necesitan turnos de espera. Los enemigos muestran qué van a hacer. Al subir de nivel, el héroe aprende una habilidad nueva a elección.</p>
    <h3>Invasiones</h3><p>Cada invierno (y desde el segundo año, también en verano) llegan saqueadores, con 3 días de aviso. Podés defender con tus héroes, pagar un rescate o dejar que saqueen. Las torres disparan y las murallas dan escudo.</p>
    <h3>Saber</h3><p>Cada edificio terminado da un punto de saber para aprender tecnologías nuevas: más edificios y mejoras.</p>
    <h3>Estaciones y clima</h3><p>Cada estación dura ${CM.SEASON_LEN} días. En invierno, con sequía o nevadas las granjas rinden menos. Las tormentas frenan a los exploradores.</p>
    <h3>Tiempo</h3><p>En tiempo real cada día dura unos segundos y podés pausar o acelerar. En el modo por días avanzás cuando tocás "Siguiente día".</p>
    </div><div class="mbtns"><button class="pbtn ghost" id="hClose">Cerrar</button></div>`);
  $('#hClose').onclick = () => { closeModal(); if (G.st) pauseMenu(); };
}
function gameOver() {
  const st = G.st; if (!st) return;
  clearSave();
  S.play(st.won ? 'win' : 'lose');
  openModal(`<h2>${ico('crown')}${st.won ? '¡Señor de la comarca!' : 'El Rey reclama sus tierras'}</h2>
    <p>${st.won ? `Pagaste los ${st.goal} tributos. El Rey te nombra señor de estas tierras y tu aldea entra en las crónicas del reino.` : 'No pudiste pagar el tributo. Los recaudadores toman la aldea en nombre de la Corona.'}</p>
    <div class="stats"><span>Días</span><b>${st.day}</b><span>Habitantes</span><b>${st.pop}</b><span>Edificios</span><b>${st.stats.built}</b><span>Exploradas</span><b>${st.stats.explored}</b><span>Tributos</span><b>${st.stats.tributes}</b><span>Puntaje</span><b>${CM.score(st)}</b></div>
    <div class="mbtns"><button class="pbtn go" id="gMenu">Volver al menú</button>${st.won && st.mode === 'campaign' ? '<button class="pbtn" id="gMore">Seguir construyendo</button>' : ''}</div>`, true);
  $('#gMenu').onclick = () => { closeModal(); G.st = null; $('#hud').classList.add('hidden'); $('#menu').classList.remove('hidden'); closeSheet(); makeDemo(); refreshMenu(); };
  const more = $('#gMore'); if (more) more.onclick = () => { st.over = false; st.goal = 0; st.mode = 'skirmish'; st.tribute = { n: st.stats.tributes, due: st.day + st.every, amount: Object.fromEntries(Object.entries(CM.TRIBUTES[st.stats.tributes % CM.TRIBUTES.length]).map(([k, v]) => [k, Math.ceil(v * 1.6)])), post: 0 }; closeModal(); updateHUD(); save(); };
}

/* ---------- bucle ---------- */
function loop(t) {
  const dt = Math.min(100, t - (G.last || t)); G.last = t;
  G.frameT += dt; if (G.frameT > 520) { G.frameT = 0; R.frame ^= 1; }
  G.swayT = (G.swayT || 0) + dt; if (G.swayT > 950) { G.swayT = 0; R.sway ^= 1; }
  const st = G.st;
  if (st) {
    const running = st.timeMode === 'real' && G.speed > 0 && !G.modal && !st.pending && !st.over && !G.inBattle;
    if (running) {
      G.acc += dt * G.speed;
      if (G.acc >= CM.DAY_MS) nextDay();
    }
    R.dayP = st.timeMode === 'real' ? Math.min(1, G.acc / CM.DAY_MS) : 0;
    $('#dayBar div').style.width = (R.dayP * 100).toFixed(1) + '%';
    if (G.camT) { R.cam.x += (G.camT.x - R.cam.x) * 0.18; R.cam.y += (G.camT.y - R.cam.y) * 0.18; if (Math.abs(G.camT.x - R.cam.x) + Math.abs(G.camT.y - R.cam.y) < 0.3) G.camT = null; }
    R.draw(st, dt);
  } else if (G.demo) {
    R.dayP = 0.4;
    R.cam.x += dt * 0.004; if (R.cam.x > G.demo.W * 16 - 60) R.cam.x = 60;
    R.draw(G.demo, dt);
  }
  requestAnimationFrame(loop);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
window.addEventListener('pagehide', save);
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

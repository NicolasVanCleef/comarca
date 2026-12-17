/* COMARCA — interfaz de pedidos y consejeros */
'use strict';
(function () {
const CM = window.CM, U = CM.UI, S = CM.Sound;
const $ = s => document.querySelector(s);
const ico = U.ico;
const RELC = { king: '#d49b2b', church: '#8a5ad0', people: '#4f9a3c' };
const fmtN = n => (n > 0 ? '+' : '') + n;

CM.portrait = function (w, scale = 4) {
  return CM.sprite('por:' + w + scale, () => {
    const A = CM.ADVISORS[w], c = document.createElement('canvas'); c.width = c.height = 24 * scale;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    const k = CM.mk(24, 24, D => {
      D.rect(0, 0, 24, 24, '#3a2f4d'); D.disc(12, 12, 10, '#4a3d63');
      // hombros y túnica
      D.rect(3, 19, 18, 5, '#2b2335'); D.rect(4, 20, 16, 4, A.robe); D.rect(4, 20, 3, 4, 'rgba(255,255,255,0.18)');
      D.rect(9, 18, 6, 2, '#2b2335'); D.rect(10, 18, 4, 2, A.skin);
      // cabeza
      D.rect(7, 7, 10, 12, '#2b2335'); D.rect(8, 8, 8, 10, A.skin); D.rect(8, 8, 2, 10, 'rgba(255,255,255,0.18)');
      D.px(10, 12, '#2b2335'); D.px(13, 12, '#2b2335'); D.px(10, 11, 'rgba(0,0,0,0.25)'); D.px(13, 11, 'rgba(0,0,0,0.25)');
      D.rect(11, 15, 2, 1, '#9c3430');
      if (A.beard) { D.rect(8, 15, 8, 4, A.beard); D.rect(11, 15, 2, 1, '#9c3430'); D.rect(9, 19, 6, 1, A.beard); }
      // sombrero o capucha según el personaje
      if (w === 'bishop') { D.rect(9, 1, 6, 7, '#2b2335'); D.rect(10, 2, 4, 6, A.hat); D.rect(11, 3, 2, 4, '#d49b2b'); }
      else if (w === 'taxman') { D.rect(5, 6, 14, 2, '#2b2335'); D.rect(8, 2, 8, 5, '#2b2335'); D.rect(9, 3, 6, 3, '#454b64'); D.rect(8, 5, 8, 1, '#d49b2b'); }
      else if (w === 'farmer') { D.rect(6, 5, 12, 4, '#2b2335'); D.rect(7, 6, 10, 2, A.hat); D.rect(7, 9, 2, 5, '#6b4630'); D.rect(15, 9, 2, 5, '#6b4630'); }
      else if (w === 'trader') { D.rect(7, 4, 10, 5, '#2b2335'); D.rect(8, 5, 8, 3, A.hat); D.px(12, 4, '#e9775a'); D.px(12, 3, '#e9775a'); }
      else if (w === 'captain') { D.rect(7, 4, 10, 6, '#2b2335'); D.rect(8, 5, 8, 4, A.hat); D.rect(8, 5, 8, 1, '#c8c4d9'); D.rect(11, 9, 2, 3, A.hat); }
      else if (w === 'sage') { D.rect(6, 5, 12, 14, '#2b2335'); D.rect(7, 6, 10, 3, A.hat); D.rect(7, 6, 2, 12, A.hat); D.rect(15, 6, 2, 12, A.hat); }
    });
    x.drawImage(k, 0, 0, 24 * scale, 24 * scale);
    return c.toDataURL();
  });
};
function fxHTML(fx) {
  const parts = [];
  ['food', 'gold', 'faith', 'prod'].forEach(k => { if (fx[k]) parts.push(`<span>${ico(k)}${fmtN(fx[k])}</span>`); });
  if (fx.pop) parts.push(`<span>${ico('people')}${fmtN(fx.pop)}</span>`);
  if (fx.tp) parts.push(`<span>${ico('tp')}${fmtN(fx.tp)}</span>`);
  ['king', 'church', 'people'].forEach(k => { if (fx[k]) parts.push(`<span class="rel"><b class="arw ${fx[k] > 0 ? 'up' : 'dn'}">${fx[k] > 0 ? '▲' : '▼'}</b> ${CM.REL_NAMES[k]}</span>`); });
  if (fx.tribute) parts.push('<span>tributo −15%</span>');
  if (fx.route) parts.push('<span>+1 oro por día</span>');
  if (fx.loan) parts.push(`<span>devolver ${fx.loan} en 10 días</span>`);
  if (fx.mood) parts.push(`<span>${ico('mood')}fiesta</span>`);
  if (fx.guard) parts.push('<span>guardia entrenada</span>');
  return parts.length ? `<div class="yields cardfx">${parts.join('')}</div>` : '<div class="yields cardfx"><span>sin cambios</span></div>';
}
CM.PENDING_UI = CM.PENDING_UI || {};
CM.PENDING_UI.card = function (st) {
  const C = CM.CARDS[st.pending.c], A = CM.ADVISORS[C.w];
  const okY = CM.cardOK(st, C.y[1]), okN = CM.cardOK(st, C.n[1]) || !okY;
  S.play('open');
  U.openModal(`<div class="advisor"><img src="${CM.portrait(C.w)}" alt=""><div><b>${A.n}</b><small>${A.role}</small></div></div>
    <p class="quote">«${C.t}»</p>
    <div class="mbtns cardbtns">
      <button class="pbtn go" id="cdY" ${okY ? '' : 'disabled'}><b>${C.y[0]}</b>${fxHTML(C.y[1])}</button>
      <button class="pbtn red" id="cdN" ${okN ? '' : 'disabled'}><b>${C.n[0]}</b>${fxHTML(C.n[1])}</button>
    </div>`, true);
  const go = yes => { if (CM.applyCard(st, yes)) { S.play(yes ? 'coin' : 'tap'); U.closeModal(); U.flush(); U.updateHUD(); U.save(); } };
  $('#cdY').onclick = () => go(true); $('#cdN').onclick = () => go(false);
};
/* pestañas del libro */
CM.BOOK_TABS.splice(1, 0, ['reqs', 'Pedidos'], ['council', 'Consejo']);
CM.BOOK.reqs = function (st) {
  const rs = st.reqs || [];
  if (!rs.length) return `<p class="why">Los aldeanos todavía no pidieron nada. Cada tanto alguien trae un pedido con recompensa; si no lo cumplís a tiempo, el pueblo se desanima.</p>`;
  return `<p class="why">Cumplí los pedidos antes de que venzan para ganar la recompensa y el aprecio del pueblo.</p>` + rs.map(r => {
    const R = CM.REQS[r.k], have = CM.reqProgress(st, r), span = Math.max(1, r.need - (r.k === 'explore' || r.k === 'houses' || r.k === 'pantry' ? r.base : 0));
    const prog = r.k === 'explore' || r.k === 'houses' || r.k === 'pantry' ? Math.max(0, have - r.base) : have;
    const left = r.due - st.day;
    return `<div class="law req"><span class="md ${left <= 2 ? 'neg' : ''}">${left} día${left === 1 ? '' : 's'}</span><b>${R.n}</b><br><small>${r.who}: «${R.d}»</small>
      <div class="bar"><div style="width:${Math.min(100, prog / span * 100)}%;background:#8fd16a"></div></div>
      <div class="yields">${Math.min(prog, span)} de ${span} · Premio: ${U.yieldsHTML(r.reward).replace('<div class="yields">', '').replace('</div>', '')}</div></div>`;
  }).join('');
};
CM.BOOK.council = function (st) {
  const rel = st.rel || { king: 50, church: 50, people: 50 };
  const row = (k, d) => `<div class="mrow"><span><b style="color:${RELC[k]}">${k === 'king' ? 'El Rey' : k === 'church' ? 'La Iglesia' : 'El pueblo'}</b></span><b>${rel[k]}</b></div><div class="bar"><div style="width:${rel[k]}%;background:${RELC[k]}"></div></div><p class="why" style="margin-top:-4px">${d}</p>`;
  return `<p class="why">Tus consejeros traen pedidos con dos salidas. Cada decisión mueve tu relación con tres poderes. Si una llega a 0 o a 100, pasa algo grande.</p>
    ${row('king', 'Con buena relación, los tributos son más bajos; con mala, más altos.')}
    ${row('church', 'Arriba de 70, cada capilla da +1 de fe extra por día; debajo de 30, −1.')}
    ${row('people', 'Suma o resta ánimo al pueblo.')}
    ${st.route ? `<p class="why">Ruta comercial: +${st.route} de oro por día.</p>` : ''}${st.loan ? `<p class="why"><b>Préstamo:</b> devolver ${st.loan.amount} de oro el día ${st.loan.due}.</p>` : ''}
    <div class="advisors">${Object.keys(CM.ADVISORS).map(w => `<div><img src="${CM.portrait(w, 2)}" alt=""><small>${CM.ADVISORS[w].n}</small></div>`).join('')}</div>`;
};
})();

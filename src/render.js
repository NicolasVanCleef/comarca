/* COMARCA — mapa isométrico con vida: día y noche, humo, pájaros, nubes, partículas y efectos */
'use strict';
(function () {
const CM = window.CM, A = CM.Art;
const R = CM.R = { cv: null, x: null, cam: { x: 0, y: 0, z: 0.8 }, dpr: 1, frame: 0, sway: 0, fx: [], sel: -1, preview: null, parts: [], birds: [], clouds: [], time: 0, night: 0, pulse: 0 };
const TW = A.TW, TH = A.TH, LH = A.LH;
R.ZMIN = 0.32; R.ZMAX = 2.6;

R.init = function (cv) { R.cv = cv; R.x = cv.getContext('2d'); R.resize(); window.addEventListener('resize', R.resize); };
R.resize = function () { const r = R.cv.getBoundingClientRect(); R.dpr = Math.min(window.devicePixelRatio || 1, 3); R.cv.width = Math.round(r.width * R.dpr); R.cv.height = Math.round(r.height * R.dpr); R.w = r.width; R.h = r.height; };
/* centro de la casilla (base, sin elevación) */
R.tileXY = (st, i) => { const [tx, ty] = CM.xy(st, i); return [(tx - ty) * TW / 2, (tx + ty) * TH / 2]; };
R.topY = (st, i) => { const [x, y] = R.tileXY(st, i); return [x, A.groundTop(x, y, st.tiles[i])]; };
R.center = function (st, i) { const [x, y] = R.tileXY(st, i); R.cam.x = x; R.cam.y = y; };
R.fitZoom = function () { R.cam.z = Math.max(0.55, Math.min(1.5, R.w / (TW * 4.4))); };
R.toWorld = (sx, sy) => [(sx - R.w / 2) / R.cam.z + R.cam.x, (sy - R.h / 2) / R.cam.z + R.cam.y];
R.pick = function (st, sx, sy) {
  const [wx, wy] = R.toWorld(sx, sy);
  for (const off of [LH, -2]) {
    const a = wx / (TW / 2), b = (wy + off) / (TH / 2);
    const tx = Math.floor((a + b) / 2 + 0.5), ty = Math.floor((b - a) / 2 + 0.5);
    if (tx < 0 || ty < 0 || tx >= st.W || ty >= st.H) continue;
    const i = ty * st.W + tx, T = st.tiles[i];
    if (off === LH ? (T.t !== 'water' || !T.ex) : (T.t === 'water' && T.ex)) return i;
  }
  const a = wx / (TW / 2), b = (wy + LH) / (TH / 2);
  const tx = Math.floor((a + b) / 2 + 0.5), ty = Math.floor((b - a) / 2 + 0.5);
  if (tx < 0 || ty < 0 || tx >= st.W || ty >= st.H) return -1;
  return ty * st.W + tx;
};
R.clamp = function (st) {
  R.cam.x = Math.max(-st.H * TW / 2, Math.min(st.W * TW / 2, R.cam.x));
  R.cam.y = Math.max(-TH, Math.min((st.W + st.H) * TH / 2, R.cam.y));
};
R.float = function (st, i, text, color, icon) { const [x, y] = R.topY(st, i); R.fx.push({ x, y: y - 22, text, color, icon, t: 0 }); };

/* ---------- efectos y partículas ---------- */
const rand = (a, b) => a + Math.random() * (b - a);
function puff(x, y, n, col, opts = {}) { for (let k = 0; k < n; k++) R.parts.push({ k: 'puff', x: x + rand(-18, 18), y: y + rand(-6, 8), vx: rand(-0.02, 0.02), vy: rand(-0.04, -0.01), r: rand(3, 6), life: rand(600, 1100), t: 0, col, grow: opts.grow ?? 0.006 }); }
function sparkle(x, y, n, col) { for (let k = 0; k < n; k++) R.parts.push({ k: 'spark', x: x + rand(-20, 20), y: y + rand(-30, 4), vx: 0, vy: rand(-0.03, -0.01), life: rand(500, 900), t: 0, col: col || '#fff2a8' }); }
R.effect = function (st, kind, i) {
  if (i === undefined || i < 0) return;
  const [cx, cy] = R.topY(st, i);
  if (kind === 'build') puff(cx, cy + 4, 12, 'rgba(214,190,150,0.85)');
  else if (kind === 'done') { puff(cx, cy + 4, 8, 'rgba(240,230,210,0.85)'); sparkle(cx, cy - 10, 16); }
  else if (kind === 'demolish') puff(cx, cy, 18, 'rgba(160,140,120,0.9)');
  else if (kind === 'reveal') { for (let k = 0; k < 16; k++) R.parts.push({ k: 'puff', x: cx + rand(-30, 30), y: cy + rand(-14, 10), vx: rand(-0.06, 0.06), vy: rand(-0.04, 0.01), r: rand(6, 11), life: rand(500, 900), t: 0, col: 'rgba(214,220,240,0.9)', grow: 0.01 }); sparkle(cx, cy - 6, 8, '#ffffff'); }
  else if (kind === 'attack') puff(cx, cy, 8, 'rgba(90,70,80,0.8)');
  else if (kind === 'coin') sparkle(cx, cy - 8, 10, '#f5d55a');
  else if (kind === 'upgrade') { sparkle(cx, cy - 16, 22, '#fff2a8'); puff(cx, cy + 4, 6, 'rgba(240,230,210,0.8)'); }
};
R.dayPulse = function () { R.pulse = 1; };
function darkness(st) {
  if (st.timeMode === 'real') { const t = R.dayP || 0; if (t > 0.74) return Math.min(1, (t - 0.74) / 0.12); if (t < 0.1) return Math.max(0, 1 - t / 0.1); return 0; }
  return Math.max(0, Math.sin(Math.min(1, R.pulse) * Math.PI)) * 0.9;
}
const WALKERS = { house: 1, market: 2, tavern: 2, farm: 1, chapel: 1, bakery: 1, camp: 1, wood: 1, smithy: 1, barracks: 2, library: 1, sawmill: 1, stable: 1 };
function drawWalker(x, X, Y, i, id, k) {
  const t = R.time / 1000, sp = 0.18 + ((i + k) % 3) * 0.05, ph = ((i + k * 5) * 1.7) % 10;
  const u = ((t * sp + ph) % 2), pos = u < 1 ? u : 2 - u;
  const px = X - 26 + pos * 22 + k * 22, py = Y + 9 + pos * 11 - k * 11;
  A.person(x, px, py, i + k * 3, R.time, 1);
}

R.draw = function (st, dt) {
  R.time += dt;
  if (R.pulse > 0) R.pulse = Math.max(0, R.pulse - dt / 1400);
  const x = R.x, z = R.cam.z, dpr = R.dpr;
  x.setTransform(1, 0, 0, 1, 0, 0);
  const bg = x.createLinearGradient(0, 0, 0, R.cv.height); bg.addColorStop(0, '#3a96cc'); bg.addColorStop(1, '#2f84bc');
  x.fillStyle = bg; x.fillRect(0, 0, R.cv.width, R.cv.height);
  x.imageSmoothingEnabled = true;
  const s = z * dpr;
  x.setTransform(s, 0, 0, s, (R.w / 2 - R.cam.x * z) * dpr, (R.h / 2 - R.cam.y * z) * dpr);
  const se = CM.season(st), winter = se === 3, t = R.time;
  const [wx0, wy0] = R.toWorld(0, 0), [wx1, wy1] = R.toWorld(R.w, R.h);
  const inView = (cx, cy) => cx > wx0 - TW && cx < wx1 + TW && cy > wy0 - TH && cy < wy1 + TH * 2.2;
  const dark = darkness(st), lit = dark > 0.25;
  // olas del mar abierto
  x.strokeStyle = 'rgba(255,255,255,0.16)'; x.lineWidth = 1.6; x.lineCap = 'round';
  for (let k = 0; k < 40; k++) { const px = wx0 + ((k * 137.5 + t * 0.006) % (wx1 - wx0 + 200)) - 100, py = wy0 + ((k * 97.3) % (wy1 - wy0 + 100)); x.globalAlpha = 0.5 + 0.5 * Math.sin(t / 900 + k); x.beginPath(); x.moveTo(px, py); x.lineTo(px + 10, py); x.stroke(); }
  x.globalAlpha = 1;
  const lights = [], smokes = [];
  const sway = Math.sin(t / 900) > 0 ? 1 : 0;
  const W = st.W, Hh = st.H;
  for (let sum = 0; sum <= W + Hh - 2; sum++) {
    for (let tx = Math.max(0, sum - Hh + 1); tx <= Math.min(W - 1, sum); tx++) {
      const ty = sum - tx, i = ty * W + tx, T = st.tiles[i];
      const cx = (tx - ty) * TW / 2, cy = (tx + ty) * TH / 2;
      if (!inView(cx, cy)) continue;
      if (!T.ex) {
        const near = CM.nb(st, i, false).some(j => st.tiles[j].ex);
        A.fog(x, cx, cy, T.v, near, t);
        const ex = st.explore.find(e => e.i === i);
        if (ex) {
          const iy = cy - LH - 14;
          x.drawImage(CM.icon('explore', 1), cx - 9, iy - 9, 18, 18);
          const tot = CM.exploreDays(st), left = Math.max(0, ex.done - st.day), p = Math.min(1, 1 - left / tot + (R.dayP || 0) / tot);
          x.fillStyle = '#2b2335'; x.fillRect(cx - 14, iy + 11, 28, 5); x.fillStyle = '#8fd16a'; x.fillRect(cx - 13, iy + 12, 26 * p, 3);
        }
        continue;
      }
      const nb = T.t === 'water' ? { n: land(st, tx, ty - 1), e: land(st, tx + 1, ty), s: land(st, tx, ty + 1), w: land(st, tx - 1, ty) } : null;
      A.ground(x, cx, cy, T, st, se, t, nb);
      const ty0 = A.groundTop(cx, cy, T);
      if (R.sel === i || (R.sel >= 0 && st.tiles[R.sel].ex && CM.nb(st, R.sel).includes(i))) A.prim.diamond(x, cx, ty0, TW / 2 - 2, TH / 2 - 1, R.sel === i ? 'rgba(255,248,220,0.28)' : 'rgba(255,255,255,0.12)');
      const o = { se, t, lit: lit ? 1 : 0 };
      if (T.t === 'mountain') A.mountain(x, cx, ty0, T.v, se);
      if (T.t === 'forest' && !T.b) A.forest(x, cx, ty0, T.v, se, T.v % 5 === 0 || ty + tx < (W + Hh) * 0.3, sway);
      if (T.b) {
        if (T.b.left > 0) {
          A.building(x, cx, ty0, 'scaffold', o);
          const B = CM.BUILD[T.b.id], p = 1 - T.b.left / (T.b.days || B.days);
          x.fillStyle = '#2b2335'; x.fillRect(cx - 16, ty0 + 12, 32, 5); x.fillStyle = '#f5d55a'; x.fillRect(cx - 15, ty0 + 13, 30 * p, 3);
          if (Math.random() < dt / 700) puff(cx + rand(-10, 10), ty0 + 6, 1, 'rgba(214,190,150,0.7)');
        } else {
          const lvl = T.b.lvl || 1, id = T.b.id;
          o.lvl = lvl; o.crop = id === 'farm' ? CM.farmLook(st, T) : '';
          A.building(x, cx, ty0, id, o);
          const dmg = T.b.dmg && T.b.dmg >= st.day;
          if (dmg) { A.prim.diamond(x, cx, ty0, TW / 2, TH / 2, 'rgba(40,20,30,0.3)'); x.drawImage(CM.icon('storm', 1), cx - 10, ty0 - 34, 20, 20); if (Math.random() < dt / 400) puff(cx, ty0 - 6, 1, 'rgba(70,60,70,0.7)'); }
          else {
            for (let k = 0; k < (WALKERS[id] || 0); k++) drawWalker(x, cx, ty0, i, id, k);
            const key = id === 'house' ? 'house' + lvl : id;
            (CM.ISO_SMOKE[key] || []).forEach(([dx, dy]) => smokes.push([cx + dx, ty0 + dy]));
            (CM.ISO_LIGHTS[key] || []).forEach(([dx, dy]) => lights.push([cx + dx, ty0 + dy, id]));
          }
        }
      }
      if (T.f && T.f !== 'stump' && !(T.b && T.b.id === 'stable')) {
        o.ter = T.t;
        if (!T.b || T.f === 'wolves' || T.f === 'bandits') A.feature(x, cx, ty0, T.f, o);
        if (T.f === 'bandits') lights.push([cx + 12, ty0 + 4, 'camp']);
        if (T.f === 'village') lights.push([cx + 2, ty0 + 8, 'camp']);
      } else if (T.f === 'stump' && !T.b) A.feature(x, cx, ty0, 'stump', o);
      if (R.sel === i) {
        const pulse = 2 + Math.sin(t / 220) * 1.5;
        x.setLineDash([10, 6]); x.lineDashOffset = -t / 60;
        A.prim.diamond(x, cx, ty0, TW / 2 - pulse, TH / 2 - pulse / 2, null, '#fff8dc', 2.2);
        x.setLineDash([]);
        if (R.preview) { x.globalAlpha = 0.78; A.building(x, cx, ty0, R.preview, { se, t, lit: 0, lvl: 1, crop: 'wheat' }); x.globalAlpha = 1; }
      }
    }
  }
  smokes.forEach(([sx, sy]) => { if (Math.random() < dt / 320) R.parts.push({ k: 'smoke', x: sx + rand(-1, 1), y: sy, vx: rand(0.004, 0.012), vy: rand(-0.025, -0.016), r: rand(1.6, 2.4), life: rand(1600, 2400), t: 0, col: 'rgba(236,236,244,0.75)', grow: 0.0028 }); });
  R.parts = R.parts.filter(p => {
    p.t += dt; if (p.t >= p.life) return false;
    p.x += p.vx * dt; p.y += p.vy * dt;
    const a = 1 - p.t / p.life;
    x.globalAlpha = a * (p.k === 'smoke' ? 0.7 : 0.9);
    if (p.k === 'spark') { x.fillStyle = p.col; const sz = (Math.floor(p.t / 120) % 2) ? 2.6 : 1.4; x.fillRect(p.x - sz / 2, p.y - sz / 2, sz, sz); }
    else { x.fillStyle = p.col; x.beginPath(); x.arc(p.x, p.y, p.r + p.t * (p.grow || 0), 0, Math.PI * 2); x.fill(); }
    x.globalAlpha = 1; return true;
  });
  if (R.parts.length > 400) R.parts.splice(0, R.parts.length - 400);
  if (!R.clouds.length) for (let k = 0; k < 4; k++) R.clouds.push({ x: rand(-st.H * TW / 2, st.W * TW / 2), y: rand(0, (st.W + st.H) * TH / 2), r: rand(90, 150), v: rand(0.006, 0.012) });
  R.clouds.forEach(cl => {
    cl.x += cl.v * dt; if (cl.x - cl.r > st.W * TW / 2 + 100) { cl.x = -st.H * TW / 2 - cl.r; cl.y = rand(0, (st.W + st.H) * TH / 2); }
    const g = x.createRadialGradient(cl.x, cl.y, 4, cl.x, cl.y, cl.r); g.addColorStop(0, 'rgba(27,20,50,0.12)'); g.addColorStop(1, 'rgba(27,20,50,0)');
    x.fillStyle = g; x.fillRect(cl.x - cl.r, cl.y - cl.r * 0.55, cl.r * 2, cl.r * 1.1);
  });
  if (!winter && dark < 0.3 && st.weather !== 'storm' && Math.random() < dt / 8000 && R.birds.length < 6) {
    const dir = Math.random() < 0.5 ? 1 : -1, by = rand(wy0 + 40, wy1 - 80), bx = dir > 0 ? wx0 - 30 : wx1 + 30;
    for (let k = 0; k < 3; k++) R.birds.push({ x: bx - dir * k * 16, y: by + (k % 2) * 10 + k * 3, dir, ph: Math.random() * 10 });
  }
  R.birds = R.birds.filter(b => {
    b.x += b.dir * dt * 0.07; b.y += Math.sin(t / 300 + b.ph) * 0.05;
    x.fillStyle = 'rgba(27,20,36,0.12)'; x.beginPath(); x.ellipse(b.x + 14, b.y + 46, 4, 1.5, 0, 0, Math.PI * 2); x.fill();
    A.bird(x, b.x, b.y, Math.floor(t / 160 + b.ph) % 2, 1.6);
    return b.x > wx0 - 80 && b.x < wx1 + 80;
  });
  x.setTransform(1, 0, 0, 1, 0, 0);
  seasonParticles(x, st, se, dark, dt);
  R.night = dark;
  const wT = () => x.setTransform(s, 0, 0, s, (R.w / 2 - R.cam.x * z) * dpr, (R.h / 2 - R.cam.y * z) * dpr);
  if (dark > 0.01) {
    x.fillStyle = `rgba(16,20,58,${0.56 * dark})`; x.fillRect(0, 0, R.cv.width, R.cv.height);
    wT(); x.globalCompositeOperation = 'lighter';
    lights.forEach(([lx, ly, id]) => {
      const big = id === 'lighthouse' ? 70 : id === 'camp' ? 30 : 22, flick = 0.85 + Math.sin(t / 120 + lx) * 0.08;
      const g = x.createRadialGradient(lx, ly, 1, lx, ly, big); g.addColorStop(0, `rgba(255,200,110,${0.55 * dark * flick})`); g.addColorStop(1, 'rgba(255,170,80,0)');
      x.fillStyle = g; x.fillRect(lx - big, ly - big, big * 2, big * 2);
      if (id === 'lighthouse') { const a = t / 1200; x.fillStyle = `rgba(255,236,160,${0.18 * dark})`; x.beginPath(); x.moveTo(lx, ly); x.lineTo(lx + Math.cos(a) * 260, ly + Math.sin(a) * 110 - 30); x.lineTo(lx + Math.cos(a + 0.18) * 260, ly + Math.sin(a + 0.18) * 110 + 30); x.closePath(); x.fill(); }
    });
    x.globalCompositeOperation = 'source-over'; x.setTransform(1, 0, 0, 1, 0, 0);
  } else if (st.timeMode === 'real' && R.dayP > 0.62 && R.dayP <= 0.74) { x.fillStyle = `rgba(255,140,60,${(R.dayP - 0.62) / 0.12 * 0.1})`; x.fillRect(0, 0, R.cv.width, R.cv.height); }
  if (st.weather === 'rain' || st.weather === 'storm') { x.fillStyle = st.weather === 'storm' ? 'rgba(30,30,70,0.22)' : 'rgba(40,60,110,0.12)'; x.fillRect(0, 0, R.cv.width, R.cv.height); weatherParticles(x, st.weather, dt); if (st.weather === 'storm' && Math.random() < dt / 7000) R.flash = 1; }
  else if (st.weather === 'snow') { x.fillStyle = 'rgba(220,230,255,0.08)'; x.fillRect(0, 0, R.cv.width, R.cv.height); weatherParticles(x, 'snow', dt); }
  else if (st.weather === 'drought') { x.fillStyle = 'rgba(240,160,60,0.10)'; x.fillRect(0, 0, R.cv.width, R.cv.height); }
  if (R.flash) { x.fillStyle = `rgba(255,255,255,${R.flash * 0.5})`; x.fillRect(0, 0, R.cv.width, R.cv.height); R.flash = Math.max(0, R.flash - dt / 250); }
  // textos flotantes
  wT();
  const fs = Math.max(11, 14 / Math.max(0.6, z));
  if (!R.font) R.font = getComputedStyle(document.body).fontFamily;
  R.fx = R.fx.filter(f => {
    f.t += dt; const a = Math.min(1, 2.2 - f.t / 700); if (a <= 0) return false;
    x.globalAlpha = Math.max(0, a);
    const yy = f.y - f.t / 30;
    x.font = `800 ${fs}px ${R.font}`; x.textAlign = 'center'; x.textBaseline = 'middle';
    const tw = x.measureText(f.text).width, iw = f.icon ? fs * 1.2 : 0, lx = f.x - (tw + iw) / 2;
    if (f.icon) x.drawImage(CM.icon(f.icon, 1), lx, yy - iw / 2, iw, iw);
    x.lineWidth = fs * 0.28; x.strokeStyle = 'rgba(27,20,36,0.85)'; x.strokeText(f.text, lx + iw + tw / 2 + 2, yy);
    x.fillStyle = f.color || '#fffbe8'; x.fillText(f.text, lx + iw + tw / 2 + 2, yy);
    x.globalAlpha = 1; return true;
  });
  x.textAlign = 'left'; x.textBaseline = 'alphabetic';
};
function land(st, tx, ty) { if (tx < 0 || ty < 0 || tx >= st.W || ty >= st.H) return false; const T = st.tiles[ty * st.W + tx]; return T.t !== 'water'; }

const sp = [];
function seasonParticles(x, st, se, dark, dt) {
  const W = R.cv.width, Hh = R.cv.height, d = R.dpr;
  const kind = dark > 0.5 && se === 1 ? 'firefly' : se === 0 ? 'petal' : se === 2 ? 'leaf' : se === 3 && st.weather !== 'snow' ? 'flake' : null;
  if (!kind) { sp.length = 0; return; }
  const want = kind === 'firefly' ? 18 : kind === 'flake' ? 26 : 12;
  while (sp.length < want) sp.push({ x: Math.random(), y: Math.random(), s: 0.5 + Math.random(), ph: Math.random() * 10 });
  if (sp.length > want) sp.length = want;
  sp.forEach(p => {
    if (kind === 'firefly') { p.x += Math.sin(R.time / 900 + p.ph) * 0.0002 * dt / 16; p.y += Math.cos(R.time / 1100 + p.ph) * 0.0002 * dt / 16; const a = 0.5 + 0.5 * Math.sin(R.time / 300 + p.ph * 3); x.fillStyle = `rgba(230,255,140,${a * dark})`; x.beginPath(); x.arc(p.x * W, p.y * Hh, 2 * d, 0, Math.PI * 2); x.fill(); }
    else {
      p.y += dt * 0.00003 * p.s; p.x += Math.sin(R.time / 700 + p.ph) * 0.0003;
      x.fillStyle = kind === 'petal' ? (p.ph > 5 ? '#ffd0e0' : '#f29ab8') : kind === 'leaf' ? (p.ph > 5 ? '#e08a2c' : '#bf5a22') : 'rgba(255,255,255,0.85)';
      x.save(); x.translate(p.x * W, p.y * Hh); x.rotate(R.time / 600 + p.ph); x.beginPath(); x.ellipse(0, 0, (kind === 'flake' ? 2 : 3.4) * d, (kind === 'flake' ? 2 : 1.8) * d, 0, 0, Math.PI * 2); x.fill(); x.restore();
    }
    if (p.y > 1) { p.y = -0.02; p.x = Math.random(); } if (p.x < -0.02) p.x = 1; if (p.x > 1.02) p.x = 0; if (p.y < -0.05) p.y = 1;
  });
}
const parts = [];
function weatherParticles(x, kind, dt) {
  const n = kind === 'snow' ? 80 : 100;
  while (parts.length < n) parts.push({ x: Math.random(), y: Math.random(), s: 0.5 + Math.random() });
  const W = R.cv.width, Hh = R.cv.height, d = R.dpr;
  x.fillStyle = kind === 'snow' ? 'rgba(255,255,255,0.9)' : 'rgba(190,220,255,0.55)';
  parts.forEach(p => {
    if (kind === 'snow') { p.y += dt * 0.00005 * p.s; p.x += Math.sin((p.y + p.s) * 20) * 0.0004; x.beginPath(); x.arc(p.x * W, p.y * Hh, 1.6 * d, 0, Math.PI * 2); x.fill(); }
    else { p.y += dt * 0.0011 * p.s; p.x -= dt * 0.0002; x.fillRect(p.x * W, p.y * Hh, 1 * d, 8 * d); }
    if (p.y > 1) { p.y = 0; p.x = Math.random(); } if (p.x < 0) p.x = 1;
  });
}
/* imagen de una casilla suelta (tarjetas, ficha, galería): draw(ctx) dibuja con (0,0) en el centro de la tapa */
R.tileImage = function (opts, draw) {
  const w = 120, h = opts.h || 120, sc = opts.scale || 2;
  const c = document.createElement('canvas'); c.width = w * sc; c.height = h * sc;
  const x = c.getContext('2d'); x.scale(sc, sc); x.translate(w / 2, h - 40);
  const T = { t: opts.t || 'grass', v: opts.v ?? 3, ex: 1 };
  A.ground(x, 0, A.LH, T, null, opts.se ?? 1, opts.time || 0, opts.nb || null);
  const top = A.groundTop(0, A.LH, T);
  x.translate(0, top);
  draw(x);
  return c;
};
const cardCache = new Map();
CM.cardURL = (key, fn) => { if (!cardCache.has(key)) cardCache.set(key, fn().toDataURL()); return cardCache.get(key); };
CM.spriteURL = (kind, id) => CM.cardURL(kind + ':' + id, () => R.tileImage({ t: id === 'dock' || id === 'fish' ? 'water' : 'grass', v: 3, se: 1 }, x => {
  const o = { se: 1, t: 0, lit: 0, lvl: 1, crop: 'wheat' };
  if (id === 'mine' || id === 'ore') A.mountain(x, 0, 0, 1, 1);
  if (kind === 'b') A.building(x, 0, 0, id, o); else A.feature(x, 0, 0, id, o);
}));
})();

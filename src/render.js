/* COMARCA — dibujo del mapa con vida: día y noche, humo, pájaros, nubes, partículas y efectos */
'use strict';
(function () {
const CM = window.CM;
const R = CM.R = { cv: null, x: null, cam: { x: 0, y: 0, z: 4 }, dpr: 1, frame: 0, sway: 0, fx: [], sel: -1, hover: -1, preview: null, parts: [], birds: [], clouds: [], time: 0, night: 0, pulse: 0 };
const TS = 16, A = 0.5; // A: unidades de mundo por píxel de arte

R.init = function (cv) { R.cv = cv; R.x = cv.getContext('2d'); R.resize(); window.addEventListener('resize', R.resize); };
R.resize = function () {
  const r = R.cv.getBoundingClientRect();
  R.dpr = Math.min(window.devicePixelRatio || 1, 3);
  R.cv.width = Math.round(r.width * R.dpr); R.cv.height = Math.round(r.height * R.dpr);
  R.w = r.width; R.h = r.height;
};
R.center = function (st, i) { const [x, y] = CM.xy(st, i); R.cam.x = (x + 0.5) * TS; R.cam.y = (y + 0.5) * TS; };
R.fitZoom = function () { const z = Math.min(R.w, R.h) / (TS * 6.2); R.cam.z = Math.max(2, Math.min(6, Math.round(z * 2) / 2)); };
R.toWorld = (sx, sy) => [(sx - R.w / 2) / R.cam.z + R.cam.x, (sy - R.h / 2) / R.cam.z + R.cam.y];
R.pick = function (st, sx, sy) { const [wx, wy] = R.toWorld(sx, sy); const x = Math.floor(wx / TS), y = Math.floor(wy / TS); if (x < 0 || y < 0 || x >= st.W || y >= st.H) return -1; return y * st.W + x; };
R.clamp = function (st) {
  const pad = TS * 2;
  R.cam.x = Math.max(-pad + R.w / 2 / R.cam.z * 0.2, Math.min(st.W * TS + pad - R.w / 2 / R.cam.z * 0.2, R.cam.x));
  R.cam.y = Math.max(-pad, Math.min(st.H * TS + pad, R.cam.y));
};
R.float = function (st, i, text, color, icon) { const [x, y] = CM.xy(st, i); R.fx.push({ x: (x + 0.5) * TS, y: y * TS + 4, text, color, icon, t: 0 }); };

/* ---------- efectos y partículas ---------- */
const rand = (a, b) => a + Math.random() * (b - a);
function puff(x, y, n, col, opts = {}) {
  for (let k = 0; k < n; k++) R.parts.push({ k: 'puff', x: x + rand(-5, 5), y: y + rand(-2, 3), vx: rand(-0.012, 0.012), vy: rand(-0.02, -0.004), r: rand(1.2, 2.6), life: rand(600, 1100), t: 0, col, grow: opts.grow ?? 0.002 });
}
function sparkle(x, y, n, col) { for (let k = 0; k < n; k++) R.parts.push({ k: 'spark', x: x + rand(-7, 7), y: y + rand(-10, 4), vx: 0, vy: rand(-0.012, -0.004), life: rand(500, 900), t: 0, col: col || '#fff2a8' }); }
R.effect = function (st, kind, i) {
  if (i === undefined || i < 0) return;
  const [tx, ty] = CM.xy(st, i), cx = (tx + 0.5) * TS, cy = (ty + 0.8) * TS;
  if (kind === 'build') { puff(cx, cy, 10, 'rgba(214,190,150,0.85)'); }
  else if (kind === 'done') { puff(cx, cy, 8, 'rgba(240,230,210,0.85)'); sparkle(cx, cy - 6, 14); }
  else if (kind === 'demolish') { puff(cx, cy, 16, 'rgba(160,140,120,0.9)'); }
  else if (kind === 'reveal') { for (let k = 0; k < 14; k++) R.parts.push({ k: 'puff', x: cx + rand(-8, 8), y: cy - 4 + rand(-8, 6), vx: rand(-0.03, 0.03), vy: rand(-0.02, 0.01), r: rand(2.5, 4.5), life: rand(500, 900), t: 0, col: 'rgba(200,206,232,0.9)', grow: 0.004 }); sparkle(cx, cy - 4, 6, '#ffffff'); }
  else if (kind === 'attack') { puff(cx, cy, 6, 'rgba(90,70,80,0.8)'); }
  else if (kind === 'coin') { sparkle(cx, cy - 4, 8, '#f5d55a'); }
  else if (kind === 'upgrade') { sparkle(cx, cy - 8, 18, '#fff2a8'); puff(cx, cy, 6, 'rgba(240,230,210,0.8)'); }
};
R.dayPulse = function () { R.pulse = 1; };

/* ---------- niebla a 32 px ---------- */
function cloud(D, frame, v, near, below) {
  const base = near ? '#a6abcc' : '#7d82a6', mid = near ? '#b8bdda' : '#8c91b4', hi = near ? '#d6daee' : '#a3a8c8', lo = near ? '#9397ba' : '#6b7095';
  D.rect(0, 0, 32, 32, base);
  D.dither(0, 0, 32, 32, 'rgba(255,255,255,0.05)', v % 2);
  const puffs = [[5 + frame, 6, 6], [20 - frame, 12, 7], [8, 22, 6], [24 + frame, 26, 5]];
  puffs.forEach(([X, Y, r], n) => { const dx = (v >> n) & 1 ? 2 : 0; D.ell(X + dx, Y + 1, r + 1, Math.ceil(r * 0.6), lo); D.ell(X + dx, Y, r, Math.ceil(r * 0.55), mid); D.ell(X + dx - 1, Y - 1, Math.max(1, r - 2), Math.ceil(r * 0.35), hi); });
  if (below) for (let xx = 0; xx < 32; xx++) { const b = 2 + Math.round(Math.sin((xx + v * 3 + frame) * 0.6) * 1.5); D.rect(xx, 32, 1, b, base); D.rect(xx, 32 + b, 1, 1, 'rgba(27,20,36,0.22)'); }
}
const cloudCache = {};
function cloudSprite(frame, v, near, below) { const k = frame + ':' + (v % 8) + ':' + (near ? 1 : 0) + (below ? 1 : 0); if (!cloudCache[k]) cloudCache[k] = CM.mk(32, 38, D => cloud(D, frame, v % 8, near, below)); return cloudCache[k]; }

const WALKERS = { house: 1, market: 2, tavern: 2, farm: 1, chapel: 1, bakery: 1, camp: 1, wood: 1, smithy: 1, barracks: 2, library: 1, sawmill: 1, stable: 1, dock: 1 };
function drawWalker(x, X, Y, i, T, k) {
  const t = R.time / 1000;
  const sp = 0.35 + ((i + k) % 3) * 0.1, ph = ((i + k * 5) * 1.7) % 10;
  const u = ((t * sp + ph) % 2); const pos = u < 1 ? u : 2 - u;
  const wx = X + 1 + pos * 11, wy = Y + (T.b.id === 'farm' ? 9 + k * 4 : 16 + k * 0.5);
  const img = CM.villager(i + k * 3, Math.floor(t * 5 + i) % 2);
  x.save(); if (u >= 1) { x.translate(wx + 3, 0); x.scale(-1, 1); x.translate(-(wx + 3), 0); }
  x.drawImage(img, wx, wy - 5.5, 3, 5.5); x.restore();
}

/* hora del día: 0..1 dentro del día. Noche al final y al comienzo */
function darkness(st) {
  if (st.timeMode === 'real') {
    const t = R.dayP || 0;
    if (t > 0.74) return Math.min(1, (t - 0.74) / 0.12);
    if (t < 0.1) return Math.max(0, 1 - t / 0.1);
    return 0;
  }
  return Math.max(0, Math.sin(Math.min(1, R.pulse) * Math.PI)) * 0.9;
}

R.draw = function (st, dt) {
  R.time += dt;
  if (R.pulse > 0) R.pulse = Math.max(0, R.pulse - dt / 1400);
  const x = R.x, z = R.cam.z, dpr = R.dpr;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.fillStyle = '#2a64a8'; x.fillRect(0, 0, R.cv.width, R.cv.height);
  x.imageSmoothingEnabled = false;
  const s = z * dpr;
  const ox = Math.round((R.w / 2 - R.cam.x * z) * dpr), oy = Math.round((R.h / 2 - R.cam.y * z) * dpr);
  x.setTransform(s, 0, 0, s, ox, oy);
  const se = CM.season(st), winter = se === 3;
  const [wx0, wy0] = R.toWorld(0, 0), [wx1, wy1] = R.toWorld(R.w, R.h);
  const tx0 = Math.floor(wx0 / TS) - 1, ty0 = Math.floor(wy0 / TS) - 1, tx1 = Math.ceil(wx1 / TS) + 1, ty1 = Math.ceil(wy1 / TS) + 2;
  // mar alrededor del mapa
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
    if (tx >= 0 && ty >= 0 && tx < st.W && ty < st.H) continue;
    CM.blit(x, CM.tileSprite('water', (tx * 7 + ty * 13) & 63, false, R.frame), tx * TS, ty * TS);
  }
  // capa 1: suelo
  for (let ty = Math.max(0, ty0); ty <= Math.min(st.H - 1, ty1); ty++) for (let tx = Math.max(0, tx0); tx <= Math.min(st.W - 1, tx1); tx++) {
    const i = ty * st.W + tx, T = st.tiles[i];
    if (!T.ex) continue;
    CM.blit(x, CM.groundTile(st, i, R.frame, winter), tx * TS, ty * TS);
  }
  // capa 2: objetos y niebla fila por fila
  const lights = [], smokes = [];
  for (let ty = Math.max(0, ty0); ty <= Math.min(st.H - 1, ty1); ty++) for (let tx = Math.max(0, tx0); tx <= Math.min(st.W - 1, tx1); tx++) {
    const i = ty * st.W + tx, T = st.tiles[i];
    const X = tx * TS, Y = ty * TS;
    if (!T.ex) {
      const below = ty + 1 < st.H && st.tiles[i + st.W].ex;
      const near = CM.nb(st, i, false).some(j => st.tiles[j].ex);
      CM.blit(x, cloudSprite(R.frame, T.v, near, below), X, Y);
      const ex = st.explore.find(e => e.i === i);
      if (ex) {
        x.drawImage(CM.icon('explore', 1), X + 4, Y + 2, 8, 8);
        const tot = CM.exploreDays(st), left = Math.max(0, ex.done - st.day);
        x.fillStyle = '#2b2335'; x.fillRect(X + 2, Y + 12, 12, 2);
        x.fillStyle = '#8fd16a'; x.fillRect(X + 2.5, Y + 12.5, Math.max(1, Math.min(11, 11 * (1 - left / tot) + 11 / tot * (R.dayP || 0))), 1);
      }
      continue;
    }
    if (T.t === 'mountain') CM.blit(x, CM.mountainSprite(winter, T.v), X, Y - 8);
    if (T.t === 'forest' && !T.b) CM.blit(x, CM.forestSprite(T.v, winter, T.v % 5 === 0 || ty < st.H * 0.3, se, R.sway), X, Y - 8);
    if (T.b) {
      if (T.b.left > 0) {
        CM.blit(x, CM.scaffold(), X, Y - 8);
        const B = CM.BUILD[T.b.id], p = 1 - T.b.left / (T.b.days || B.days);
        x.fillStyle = '#2b2335'; x.fillRect(X + 2, Y + 14, 12, 2);
        x.fillStyle = '#f5d55a'; x.fillRect(X + 2.5, Y + 14.5, Math.max(1, 11 * p), 1);
        if (Math.random() < dt / 900) puff(X + 8 + rand(-4, 4), Y + 13, 1, 'rgba(214,190,150,0.7)');
      } else {
        const lvl = T.b.lvl || 1, id = T.b.id;
        CM.blit(x, CM.buildSprite(id, R.frame, { se, lvl, crop: id === 'farm' ? CM.farmLook(st, T) : '' }), X, Y - 8);
        const dmg = T.b.dmg && T.b.dmg >= st.day;
        if (dmg) { x.fillStyle = 'rgba(40,20,30,0.35)'; x.fillRect(X, Y - 4, TS, TS + 4); x.drawImage(CM.icon('storm', 1), X + 4, Y - 3, 8, 8); if (Math.random() < dt / 500) puff(X + 8, Y + 2, 1, 'rgba(70,60,70,0.7)'); }
        else {
          const w = WALKERS[id] || 0;
          for (let k = 0; k < w; k++) drawWalker(x, X, Y, i, T, k);
          const key = id === 'house' ? 'house' + lvl : id;
          (CM.SMOKE[key] || []).forEach(([ax, ay]) => smokes.push([X + ax * A, Y - 8 + ay * A]));
          (CM.LIGHTS[key] || []).forEach(([ax, ay]) => lights.push([X + ax * A, Y - 8 + ay * A, id]));
        }
      }
    }
    if (T.f && T.f !== 'stump' && !(T.b && T.b.id === 'stable')) {
      if (!T.b || T.f === 'wolves' || T.f === 'bandits') CM.blit(x, CM.featSprite(T.f, R.frame), X, Y - 8);
      if (T.f === 'bandits') lights.push([X + 12, Y + 12.5, 'camp']);
      if (T.f === 'village') lights.push([X + 13, Y + 3, 'camp']);
    } else if (T.f === 'stump' && !T.b) CM.blit(x, CM.featSprite('stump', 0), X, Y - 8);
  }
  // humo de chimeneas
  smokes.forEach(([sx, sy]) => { if (Math.random() < dt / 380) R.parts.push({ k: 'smoke', x: sx + rand(-0.5, 0.5), y: sy, vx: rand(0.002, 0.008), vy: rand(-0.012, -0.007), r: rand(0.5, 0.8), life: rand(1500, 2200), t: 0, col: 'rgba(236,236,244,0.7)', grow: 0.0007 }); });
  // selección
  if (R.sel >= 0) {
    const [sx, sy] = CM.xy(st, R.sel), X = sx * TS, Y = sy * TS;
    if (st.tiles[R.sel].ex) { x.fillStyle = 'rgba(255,255,255,0.12)'; CM.nb(st, R.sel).forEach(j => { const [a, b] = CM.xy(st, j); x.fillRect(a * TS, b * TS, TS, TS); }); }
    const p = R.frame ? 0 : 0.5;
    const c = (a, b, w, h) => { x.fillStyle = '#2b2335'; x.fillRect(X + a + 0.5, Y + b + 0.5, w, h); x.fillStyle = '#fffbe8'; x.fillRect(X + a, Y + b, w, h); };
    c(-p, -p, 4, 1); c(-p, -p, 1, 4); c(12 + p, -p, 4, 1); c(15 + p, -p, 1, 4);
    c(-p, 15 + p, 4, 1); c(-p, 12 + p, 1, 4); c(12 + p, 15 + p, 4, 1); c(15 + p, 12 + p, 1, 4);
    if (R.preview) { x.globalAlpha = 0.8; CM.blit(x, CM.buildSprite(R.preview, 0, { se }), X, Y - 8); x.globalAlpha = 1; }
  }
  // partículas en el mundo
  R.parts = R.parts.filter(p => {
    p.t += dt; if (p.t >= p.life) return false;
    p.x += p.vx * dt; p.y += p.vy * dt;
    const a = 1 - p.t / p.life;
    if (p.k === 'spark') { x.fillStyle = p.col; x.globalAlpha = a; const sz = (Math.floor(p.t / 120) % 2) ? 1 : 0.5; x.fillRect(p.x, p.y, sz, sz); x.globalAlpha = 1; return true; }
    const r = Math.max(0.5, Math.round((p.r + p.t * (p.grow || 0)) * 2) / 2);
    const px = Math.round(p.x * 2) / 2, py = Math.round(p.y * 2) / 2;
    x.globalAlpha = a * (p.k === 'smoke' ? 0.7 : 0.9); x.fillStyle = p.col;
    x.fillRect(px - r, py - r * 0.5, r * 2, r); x.fillRect(px - r * 0.5, py - r, r, r * 2);
    x.globalAlpha = 1;
    return true;
  });
  if (R.parts.length > 400) R.parts.splice(0, R.parts.length - 400);
  // sombras de nubes que pasan
  if (!R.clouds.length) for (let k = 0; k < 4; k++) R.clouds.push({ x: rand(0, st.W * TS), y: rand(0, st.H * TS), r: rand(28, 48), v: rand(0.002, 0.004) });
  R.clouds.forEach(cl => {
    cl.x += cl.v * dt; if (cl.x - cl.r > st.W * TS + 40) { cl.x = -cl.r - 20; cl.y = rand(0, st.H * TS); }
    const g = x.createRadialGradient(cl.x, cl.y, 2, cl.x, cl.y, cl.r);
    g.addColorStop(0, 'rgba(27,20,50,0.13)'); g.addColorStop(1, 'rgba(27,20,50,0)');
    x.fillStyle = g; x.fillRect(cl.x - cl.r, cl.y - cl.r * 0.6, cl.r * 2, cl.r * 1.2);
  });
  // pájaros
  const dark = darkness(st);
  if (!winter && dark < 0.3 && st.weather !== 'storm' && Math.random() < dt / 9000 && R.birds.length < 6) {
    const dir = Math.random() < 0.5 ? 1 : -1, by = rand(wy0 + 10, wy1 - 30), bx = dir > 0 ? wx0 - 10 : wx1 + 10;
    for (let k = 0; k < 3; k++) R.birds.push({ x: bx - dir * k * 6, y: by + (k % 2) * 4 + k, dir, ph: Math.random() * 10 });
  }
  R.birds = R.birds.filter(b => {
    b.x += b.dir * dt * 0.025; b.y += Math.sin((R.time / 300) + b.ph) * 0.02;
    const f = Math.floor(R.time / 180 + b.ph) % 2;
    x.fillStyle = 'rgba(27,20,36,0.15)'; x.fillRect(b.x + 6, b.y + 14, 3, 1);
    x.drawImage(CM.bird(f), b.x, b.y, 3.5, 2);
    return b.x > wx0 - 30 && b.x < wx1 + 30;
  });
  // partículas de estación (en pantalla)
  x.setTransform(1, 0, 0, 1, 0, 0);
  seasonParticles(x, st, se, dark, dt);
  // noche y luces
  R.night = dark;
  if (dark > 0.01) {
    x.fillStyle = `rgba(16,20,58,${0.58 * dark})`; x.fillRect(0, 0, R.cv.width, R.cv.height);
    x.setTransform(s, 0, 0, s, ox, oy);
    x.globalCompositeOperation = 'lighter';
    lights.forEach(([lx, ly, id]) => {
      const big = id === 'lighthouse' ? 22 : id === 'camp' ? 10 : 7;
      const flick = 0.85 + Math.sin(R.time / 120 + lx) * 0.08;
      const g = x.createRadialGradient(lx, ly, 0.5, lx, ly, big);
      g.addColorStop(0, `rgba(255,200,110,${0.55 * dark * flick})`); g.addColorStop(1, 'rgba(255,170,80,0)');
      x.fillStyle = g; x.fillRect(lx - big, ly - big, big * 2, big * 2);
      x.fillStyle = `rgba(255,230,150,${0.8 * dark})`; x.fillRect(lx - 0.8, ly - 0.8, 1.6, 1.6);
    });
    x.globalCompositeOperation = 'source-over';
    x.setTransform(1, 0, 0, 1, 0, 0);
  } else if (st.timeMode === 'real' && R.dayP > 0.62 && R.dayP <= 0.74) {
    x.fillStyle = `rgba(255,140,60,${(R.dayP - 0.62) / 0.12 * 0.1})`; x.fillRect(0, 0, R.cv.width, R.cv.height);
  }
  // clima
  if (st.weather === 'rain' || st.weather === 'storm') { x.fillStyle = st.weather === 'storm' ? 'rgba(30,30,70,0.22)' : 'rgba(40,60,110,0.12)'; x.fillRect(0, 0, R.cv.width, R.cv.height); weatherParticles(x, st.weather, dt); if (st.weather === 'storm' && Math.random() < dt / 7000) R.flash = 1; }
  else if (st.weather === 'snow') { x.fillStyle = 'rgba(220,230,255,0.08)'; x.fillRect(0, 0, R.cv.width, R.cv.height); weatherParticles(x, 'snow', dt); }
  else if (st.weather === 'drought') { x.fillStyle = 'rgba(240,160,60,0.10)'; x.fillRect(0, 0, R.cv.width, R.cv.height); }
  if (R.flash) { x.fillStyle = `rgba(255,255,255,${R.flash * 0.5})`; x.fillRect(0, 0, R.cv.width, R.cv.height); R.flash = Math.max(0, R.flash - dt / 250); }
  // textos flotantes
  x.setTransform(s, 0, 0, s, ox, oy);
  R.fx = R.fx.filter(f => {
    f.t += dt;
    const a = Math.min(1, 2.2 - f.t / 700);
    if (a <= 0) return false;
    x.globalAlpha = Math.max(0, a);
    const yy = f.y - f.t / 90;
    x.font = 'bold 6px "Pixelify Sans", monospace'; x.textAlign = 'center';
    const tw = x.measureText(f.text).width + (f.icon ? 7 : 0);
    const lx = f.x - tw / 2;
    if (f.icon) x.drawImage(CM.icon(f.icon, 1), Math.round(lx) - 1, Math.round(yy - 6), 6, 6);
    x.fillStyle = '#2b2335'; x.fillText(f.text, lx + tw / 2 + (f.icon ? 3.5 : 0) + 0.5, yy + 0.5);
    x.fillStyle = f.color || '#fffbe8'; x.fillText(f.text, lx + tw / 2 + (f.icon ? 3.5 : 0), yy);
    x.globalAlpha = 1;
    return true;
  });
  x.textAlign = 'left';
};

const sp = [];
function seasonParticles(x, st, se, dark, dt) {
  const W = R.cv.width, Hh = R.cv.height, d = R.dpr;
  const kind = dark > 0.5 && se === 1 ? 'firefly' : se === 0 ? 'petal' : se === 2 ? 'leaf' : se === 3 && st.weather !== 'snow' ? 'flake' : null;
  if (!kind) { sp.length = 0; return; }
  const want = kind === 'firefly' ? 18 : kind === 'flake' ? 26 : 12;
  while (sp.length < want) sp.push({ x: Math.random(), y: Math.random(), s: 0.5 + Math.random(), ph: Math.random() * 10 });
  if (sp.length > want) sp.length = want;
  sp.forEach(p => {
    if (kind === 'firefly') { p.x += Math.sin(R.time / 900 + p.ph) * 0.0002 * dt / 16; p.y += Math.cos(R.time / 1100 + p.ph) * 0.0002 * dt / 16; const a = 0.5 + 0.5 * Math.sin(R.time / 300 + p.ph * 3); x.fillStyle = `rgba(230,255,140,${a * dark})`; x.fillRect(p.x * W, p.y * Hh, 2 * d, 2 * d); }
    else {
      p.y += dt * 0.00003 * p.s; p.x += Math.sin(R.time / 700 + p.ph) * 0.0003;
      const col = kind === 'petal' ? (p.ph > 5 ? '#ffd0e0' : '#f29ab8') : kind === 'leaf' ? (p.ph > 5 ? '#e08a2c' : '#bf5a22') : 'rgba(255,255,255,0.85)';
      x.fillStyle = col; const sz = kind === 'flake' ? 2 : 3;
      x.fillRect(p.x * W, p.y * Hh, sz * d, (kind === 'leaf' ? 2 : sz) * d);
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
    if (kind === 'snow') { p.y += dt * 0.00005 * p.s; p.x += Math.sin((p.y + p.s) * 20) * 0.0004; x.fillRect(p.x * W, p.y * Hh, 2 * d, 2 * d); }
    else { p.y += dt * 0.0011 * p.s; p.x -= dt * 0.0002; x.fillRect(p.x * W, p.y * Hh, 1 * d, 7 * d); }
    if (p.y > 1) { p.y = 0; p.x = Math.random(); } if (p.x < 0) p.x = 1;
  });
}
R.thumb = function (st, scale) {
  const c = document.createElement('canvas'); c.width = st.W * scale; c.height = st.H * scale;
  const x = c.getContext('2d');
  const col = { grass: '#5aa53a', forest: '#2f7a3a', mountain: '#77738c', water: '#3c86c7', sand: '#f2cf7e', snow: '#f2f4ff' };
  st.tiles.forEach((t, i) => { const [a, b] = CM.xy(st, i); x.fillStyle = t.ex ? (t.b ? '#d9553f' : col[t.t]) : '#cdd6ec'; x.fillRect(a * scale, b * scale, scale, scale); });
  return c;
};
})();

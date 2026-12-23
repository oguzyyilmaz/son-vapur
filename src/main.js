import * as M from './world.js';
import { PEOPLE, POS, SHARDS, STEPS, TALK, ENDINGS } from './story.js';
import { initAudio, setMuted, muted, nightSound, sfx } from './audio.js';

const $ = id => document.getElementById(id), cv = $('game'), c = cv.getContext('2d'), dark = document.createElement('canvas'), dc = dark.getContext('2d');
const KEY = 'son-vapur-1', LAMP_R = 125, RAISE_R = 165;
const G = { mode: 'title', step: 0, x: POS.start[0], y: POS.start[1], hp: 3, cans: 0, gas: 100, got: 0, shards: [], t: 0, night: 0, clock: 0, foes: [], loot: [], inv: 0, dir: 1, walk: 0, beam: 0, spawn: 0, lootT: 0, said: false };
const keys = {}, stick = { id: null, x: 0, y: 0, dx: 0, dy: 0 }; let raised = false, vw, vh, zoom, dpr, action = null, queue = [], after = null;
M.plant([...Object.values(POS), ...SHARDS.map(s => [s.x, s.y])]); M.paintGround();
const step = () => STEPS[G.step], isNight = () => !!(step().night || step().final);
const dist = (a, b, x, y) => Math.hypot(a - x, b - y);

/* ---- kayıt ---- */
const snap = () => ({ step: G.step, cans: G.cans });
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(snap())); } catch {} };
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
const hot = window.claude?.hot; hot?.snapshot?.(() => G.mode === 'title' ? {} : snap());

/* ---- diyalog ---- */
function talk(lines, done) { G.mode = 'talk'; queue = [...lines]; after = done; raised = false; $('hud').hidden = true; next(); }
function next() {
  const q = queue.shift();
  if (!q) { $('talk').hidden = true; G.mode = 'play'; $('hud').hidden = false; const f = after; after = null; f?.(); hud(); return; }
  sfx.talk(); $('talk').hidden = false; const p = PEOPLE[q[0]]; $('who').textContent = p.name; $('line').textContent = q[1];
  const f = $('face').getContext('2d'); f.clearRect(0, 0, 192, 192); f.save(); f.translate(96, 330); f.scale(5.6, 5.6); M.drawPerson(f, 0, 0, p); f.restore();
  $('opts').replaceChildren(btn('Devam', next));
}
function btn(t, fn) { const b = document.createElement('button'); b.textContent = t; b.onclick = e => { e.stopPropagation(); fn(); }; return b; }

/* ---- akış ---- */
function enter(i) {
  G.step = i; G.got = 0; G.clock = 0; G.foes = []; const s = step(); save();
  if (s.id === 'lens') G.shards = []; if (s.id === 'lamps') G.got = M.LAMPS.filter(l => l.fuel > 0).length;
  if (isNight()) { G.hp = 3; G.gas = 100; G.spawn = 2; G.lootT = 5; nightSound(true); sfx.horn(); } else nightSound(false);
  if (!i || STEPS[i - 1].night) { refill(); G.hp = 3; M.LAMPS.forEach(l => l.fuel = 0); }
  hud();
}
const advance = () => enter(G.step + 1);
const refill = () => { G.loot = M.CANS.map(([x, y]) => ({ x, y })); };
function begin(st) {
  initAudio(); Object.assign(G, { cans: 0, hp: 3, gas: 100, beam: 0, loot: [], shards: [], x: POS.start[0], y: POS.start[1] }); M.LAMPS.forEach(l => l.fuel = 0);
  $('title').hidden = $('end').hidden = true; $('hud').hidden = false; G.mode = 'play';
  if (st) { G.cans = st.cans | 0; refill(); if (st.step) [G.x, G.y] = [900, 930]; enter(Math.min(Math.max(0, st.step | 0), STEPS.length - 1)); if (isNight()) G.cans = Math.max(3, G.cans); if (step().id === 'lamps') G.cans = Math.max(2, G.cans); if (step().final) [G.x, G.y] = POS.tower; }
  else { enter(0); sfx.horn(); }
}
function die() { G.mode = 'dead'; raised = false; nightSound(false); panel('Sis seni aldı', ['Üşüdün, sesler uzaklaştı. Gözünü açtığında hava yine kararmak üzereydi. Ada kimseyi kolay bırakmıyor.'], 'Geceyi yeniden dene', () => begin({ step: G.step, cans: Math.max(4, G.cans) })); }
function panel(t, ps, b, fn) { $('hud').hidden = true; $('endTitle').textContent = t; $('endText').replaceChildren(...ps.map(x => { const p = document.createElement('p'); p.textContent = x; return p; })); $('again').textContent = b; $('again').onclick = fn; $('end').hidden = false; $('again').focus(); }
function choose() {
  G.beam = 1; nightSound(false); sfx.horn();
  talk(TALK.choice, () => {
    G.mode = 'choice'; $('hud').hidden = true; $('talk').hidden = false; $('who').textContent = 'Defne'; $('line').textContent = 'Işığı nereye çevireceksin?';
    $('opts').replaceChildren(btn('Vapurun yoluna', () => finish('ferry')), btn('Açık denize, Diplilere', () => finish('home')));
  });
}
function finish(k) { $('talk').hidden = true; G.mode = 'ending'; G.ending = k; G.endT = 0; sfx.dawn(); if (k === 'home') while (G.foes.length < 14) G.foes.push(foe()); }
function finalPanel() { G.mode = 'done'; try { localStorage.removeItem(KEY); } catch {} const e = ENDINGS[G.ending]; panel(e.title, e.text, 'Baştan oyna', () => begin()); }

function actions() {
  const s = step().id, a = [], add = (p, label, fn) => a.push({ x: p[0], y: p[1], label, fn });
  if (s === 'rifat') add(POS.rifat, 'Konuş', () => talk(TALK.rifat, advance));
  if (s === 'nermin') add(POS.nermin, 'Konuş', () => talk(TALK.nermin, () => { advance(); if (G.cans >= 3) oilDone(); }));
  if (s === 'dusk1') add(POS.nermin, 'Akşamı karşıla', () => talk(TALK.dusk1, advance));
  if (s === 'salih') add(POS.salih, 'Konuş', () => talk(TALK.salih, advance));
  if (s === 'lens') SHARDS.forEach((h, i) => { if (!G.shards.includes(i)) add([h.x, h.y], 'Parçayı al', () => { sfx.pick(); G.shards.push(i); G.got++; talk([['defne', h.text]], () => { if (G.got >= 3) talk(TALK.lensDone, advance); }); }); });
  if (s === 'radio') add(POS.radio, 'Telsizi aç', openRadio);
  if (s === 'dusk2') add(POS.nermin, 'Anlat', () => talk(TALK.dusk2, advance));
  if (s === 'confront') add(POS.rifat, 'Yüzleş', () => talk(TALK.confront, advance));
  if (s === 'tower') add(POS.tower, 'Merceği tak', () => talk(TALK.tower, () => { G.cans = Math.max(3, G.cans); advance(); }));
  if (G.step >= 3 && G.cans > 0) M.LAMPS.forEach(l => { if (l.fuel <= (isNight() ? 35 : 0)) add([l.x, l.y], 'Lambayı yak (1 gaz)', () => { l.fuel = 100; G.cans--; sfx.lamp(); if (s === 'lamps' && ++G.got >= 2) talk(TALK.lampsDone, advance); hud(); }); });
  return a;
}
const oilDone = () => talk(TALK.oilDone, advance);
function targets() {
  const s = step(); if (s.at) return [POS[s.at]];
  if (s.id === 'oil') return G.loot.map(o => [o.x, o.y]);
  if (s.id === 'lamps') return M.LAMPS.filter(l => l.fuel <= 0).map(l => [l.x, l.y]);
  if (s.id === 'lens') return SHARDS.filter((_, i) => !G.shards.includes(i)).map(h => [h.x, h.y]);
  return [];
}

/* ---- telsiz ---- */
const signal = () => { const v = +$('dial').value; $('freq').textContent = v.toFixed(2).replace('.', ',') + ' MHz'; $('signal').style.setProperty('--s', Math.max(4, 100 - Math.abs(v - 19.4) * 22) + '%'); return Math.abs(v - 19.4) < .05; };
function openRadio() { G.mode = 'radio'; $('hud').hidden = true; $('radio').hidden = false; $('radioText').textContent = 'Yalnızca cızırtı var. Doğru frekansı bul. Adadaki saatler belki bir şey anlatıyordur.'; signal(); }
$('dial').oninput = signal;
$('listen').onclick = () => { if (signal()) { $('radio').hidden = true; talk(TALK.radio, advance); } else { sfx.talk(); $('radioText').textContent = 'Cızırtı. Bu değil. Okulun duvarındaki saat kaçta durmuştu?'; } };
$('leave').onclick = () => { $('radio').hidden = true; $('hud').hidden = false; G.mode = 'play'; };

/* ---- güncelleme ---- */
function foe() { let p, n = 0; do p = M.shore(Math.random() * 6.283, .93); while (n++ < 40 && (dist(...p, G.x, G.y) < 300 || dist(...p, G.x, G.y) > 850)); return { x: p[0], y: p[1], k: Math.random(), fear: 0 }; }
function update(dt) {
  G.t += dt; const nightNow = G.mode !== 'title' && isNight() && G.mode !== 'done' && !(G.mode === 'ending' && G.endT > 3);
  G.night += ((nightNow ? 1 : /^dusk|^tower/.test(step().id) ? .35 : 0) - G.night) * Math.min(1, dt * 1.3);
  if (G.mode === 'ending') {
    G.endT += dt; if (G.ending === 'home') for (const e of G.foes) { const d = dist(e.x, e.y, 912, 1400) || 1; if (d > 30) { e.x += (912 - e.x) / d * 150 * dt; e.y += (1400 - e.y) / d * 150 * dt; } }
    if (G.endT > 6) finalPanel(); return;
  }
  if (G.mode !== 'play') return;
  let mx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + stick.dx, my = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0) + stick.dy;
  const m = Math.hypot(mx, my), burn = isNight() && (raised || keys.Space) && (G.gas > 0 || G.cans > 0); G.burn = burn;
  if (m > .15) { const v = (burn ? 105 : 158) * Math.min(1, m) * dt / m; const nx = G.x + mx * v, ny = G.y + my * v; if (M.walkable(nx, ny)) { G.x = nx; G.y = ny; } else if (M.walkable(nx, G.y)) G.x = nx; else if (M.walkable(G.x, ny)) G.y = ny; G.walk += dt * 12; if (Math.abs(mx) > .1) G.dir = Math.sign(mx); } else G.walk = 0;
  for (let i = G.loot.length; i--;) if (dist(G.loot[i].x, G.loot[i].y, G.x, G.y) < 32) { G.loot.splice(i, 1); G.cans++; sfx.pick(); if (step().id === 'oil' && G.cans >= 3) { oilDone(); return; } }
  if (isNight()) night(dt, burn); if (G.mode !== 'play') return;
  let best = 74; action = null; for (const a of actions()) { const d = dist(a.x, a.y, G.x, G.y); if (d < best) { best = d; action = a; } }
  hud();
}
function night(dt, burn) {
  const s = step(); G.inv -= dt;
  if (burn) { G.gas -= 17 * dt; if (G.gas <= 0 && G.cans > 0) { G.cans--; G.gas = 100; } G.gas = Math.max(0, G.gas); }
  if ((G.spawn -= dt) < 0 && G.foes.length < s.max) { G.foes.push(foe()); G.spawn = s.final ? 2.2 : 3.5; }
  if ((G.lootT -= dt) < 0) { G.lootT = 8; const free = M.CANS.filter(p => !G.loot.some(o => o.x === p[0] && o.y === p[1]) && dist(...p, G.x, G.y) > 120); if (free.length) { const near = free.sort((a, b) => dist(...a, G.x, G.y) - dist(...b, G.x, G.y))[Math.floor(Math.random() * Math.min(3, free.length))]; G.loot.push({ x: near[0], y: near[1] }); } }
  for (const l of M.LAMPS) if (l.fuel > 0) { const n = G.foes.filter(e => dist(e.x, e.y, l.x, l.y) < LAMP_R + 45).length; l.fuel = Math.max(0, l.fuel - dt * (1.5 + n * 2.4)); }
  for (const e of G.foes) {
    e.fear -= dt; let dx = G.x - e.x, dy = G.y - e.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    if (burn && d < RAISE_R) e.fear = 1.1;
    const wob = Math.sin(G.t * 1.1 + e.k * 9) * .45; let v = s.speed * (.85 + e.k * .3), ux = dx - dy * wob, uy = dy + dx * wob; if (e.fear > 0) { ux = -dx; uy = -dy; v *= 1.35; }
    e.x += ux * v * dt; e.y += uy * v * dt;
    for (const l of M.LAMPS) if (l.fuel > 0) { const q = dist(e.x, e.y, l.x, l.y) || 1; if (q < LAMP_R) { e.x = l.x + (e.x - l.x) / q * LAMP_R; e.y = l.y + (e.y - l.y) / q * LAMP_R; } }
    for (const o of G.foes) if (o !== e) { const q = dist(e.x, e.y, o.x, o.y); if (q < 34 && q > 0) { e.x += (e.x - o.x) / q * 30 * dt; e.y += (e.y - o.y) / q * 30 * dt; } }
    if (d < 24 && G.inv <= 0) { G.hp--; G.inv = 2; G.foes.forEach(o => { if (dist(o.x, o.y, G.x, G.y) < 200) o.fear = 1.6; }); sfx.hit(); if (G.hp <= 0) { die(); return; } }
  }
  if (s.night) { G.clock += dt; if (G.clock >= s.night) { sfx.dawn(); advance(); } }
  else { if (dist(G.x, G.y, ...POS.tower) < 130) G.clock += dt; if (G.clock >= s.final) choose(); }
}
const HEART = f => `<svg viewBox="0 0 24 22"><path d="M12 21C4 14 1 10 1 6a5.500 5.500 0 0 1 11-1 5.500 5.500 0 0 1 11 1c0 4-3 8-11 15z" fill="${f ? '#e0604a' : '#ffffff2b'}"/></svg>`;
let last = ''; const set = (id, k, v) => { if ($(id)[k] !== v) $(id)[k] = v; };
function hud() {
  const s = step(); set('phase', 'textContent', `${s.day}. ${isNight() ? 'gece' : 'gün'}`); set('goalText', 'textContent', s.goal + (s.count ? ` (${s.id === 'oil' ? Math.min(3, G.cans) : G.got}/${s.count})` : ''));
  $('bar').hidden = !isNight(); $('barFill').style.width = G.clock / (s.night || s.final || 1) * 100 + '%';
  if (last !== 'h' + G.hp) { last = 'h' + G.hp; $('hearts').innerHTML = [0, 1, 2].map(i => HEART(i < G.hp)).join(''); $('hearts').setAttribute('aria-label', `${G.hp} can`); }
  set('cans', 'textContent', `${G.cans} teneke gaz`); $('lampFill').style.width = G.gas + '%'; $('light').hidden = !isNight(); $('light').classList.toggle('on', !!G.burn);
  $('act').hidden = !action || G.mode !== 'play'; if (action) set('act', 'textContent', action.label);
}

/* ---- çizim ---- */
function resize() { dpr = Math.min(2, devicePixelRatio || 1); vw = innerWidth; vh = innerHeight; cv.width = vw * dpr; cv.height = vh * dpr; dark.width = Math.ceil(vw / 2); dark.height = Math.ceil(vh / 2); zoom = Math.max(.95, Math.min(1.6, Math.min(vw, vh) / 430)); }
addEventListener('resize', resize); resize();
let camX = 900, camY = 1300;
function draw(dt) {
  const w = vw / zoom, h = vh / zoom; let tx = G.x, ty = G.y - 20; if (G.mode === 'ending' && G.endT > 1.2) { tx = 960; ty = 1330; }
  const k = Math.min(1, dt * 5); camX += (tx - camX) * k; camY += (ty - camY) * k; const x0 = camX - w / 2, y0 = camY - h / 2, z = zoom * dpr;
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#17565a'; c.fillRect(0, 0, cv.width, cv.height); c.setTransform(z, 0, 0, z, -x0 * z, -y0 * z);
  M.drawGround(c, x0, y0, w, h); M.drawWaves(c, G.t, x0, y0, w, h);
  const L = [], see = (x, y, r = 130) => x > x0 - r && x < x0 + w + r && y > y0 - 40 && y < y0 + h + r + 150, put = (y, f) => L.push([y, f]), s = step().id;
  M.TREES.forEach(t => see(t.x, t.y, 60) && put(t.y, () => M.drawTree(c, t, G.t))); M.HOUSES.forEach(b => see(b.x, b.y) && put(b.y, () => M.drawHouse(c, b, G.t, G.night, G.beam)));
  M.LAMPS.forEach(l => see(l.x, l.y) && put(l.y, () => M.drawLamp(c, l))); put(M.WELL.y, () => M.drawWell(c)); put(M.WRECK.y, () => M.drawWreck(c)); put(1410, () => M.drawBoat(c, G.t));
  for (const n of ['rifat', 'nermin', 'salih']) if (!isNight() || G.mode === 'ending') put(POS[n][1], () => M.drawPerson(c, ...POS[n], PEOPLE[n], 0, G.x < POS[n][0] ? -1 : 1));
  G.loot.forEach(o => put(o.y, () => { const y = o.y + Math.sin(G.t * 3 + o.x) * 2; c.fillStyle = '#10252a4d'; c.beginPath(); c.ellipse(o.x, o.y + 3, 11, 4, 0, 0, 7); c.fill(); c.fillStyle = '#c9472e'; c.beginPath(); c.roundRect(o.x - 9, y - 21, 18, 22, 3); c.fill(); c.fillStyle = '#f3e8d6'; c.fillRect(o.x - 9, y - 14, 18, 6); c.fillStyle = '#3b2a22'; c.fillRect(o.x - 5, y - 26, 7, 5); }));
  if (s === 'lens') SHARDS.forEach((o, i) => { if (!G.shards.includes(i)) put(o.y, () => { c.save(); c.translate(o.x, o.y - 14 + Math.sin(G.t * 2) * 3); c.fillStyle = '#c9f0ea'; c.beginPath(); c.moveTo(-10, 6); c.lineTo(-2, -15); c.lineTo(11, -2); c.lineTo(4, 11); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-2, -15); c.lineTo(3, -1); c.lineTo(-10, 6); c.fill(); c.restore(); }); });
  const freed = G.mode === 'ending' && G.ending === 'home' && G.endT > .8;
  G.foes.forEach(e => put(e.y, () => M.drawDipli(c, e, G.t, freed)));
  if (!(G.inv > 0 && isNight() && Math.floor(G.t * 9) % 2)) put(G.y, () => { M.drawPerson(c, G.x, G.y, PEOPLE.defne, G.walk, G.dir); const hx = G.x + 13 * G.dir, hy = G.y - (G.burn ? 48 : 18); c.strokeStyle = PEOPLE.defne.coat; c.lineWidth = 4; c.beginPath(); c.moveTo(G.x + 6 * G.dir, G.y - 27); c.lineTo(hx, hy - 4); c.stroke(); c.fillStyle = '#2b2320'; c.fillRect(hx - 4, hy - 5, 8, 13); c.fillStyle = '#ffd48f'; c.fillRect(hx - 2.5, hy - 2, 5, 7); });
  L.sort((a, b) => a[0] - b[0]).forEach(l => l[1]());
  if (step().final && G.mode === 'play') { c.strokeStyle = '#ffd48f88'; c.lineWidth = 3; c.setLineDash([10, 8]); c.beginPath(); c.arc(...POS.tower, 130, 0, 7); c.stroke(); c.setLineDash([]); }
  if (G.night > .02) {
    const q = zoom / 2; dc.setTransform(1, 0, 0, 1, 0, 0); dc.globalCompositeOperation = 'source-over'; dc.clearRect(0, 0, dark.width, dark.height); dc.fillStyle = `rgba(5,24,32,${.88 * G.night})`; dc.fillRect(0, 0, dark.width, dark.height); dc.setTransform(q, 0, 0, q, -x0 * q, -y0 * q); dc.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r, a = 1) => { const g = dc.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(.55, `rgba(0,0,0,${a * .7})`); g.addColorStop(1, 'rgba(0,0,0,0)'); dc.fillStyle = g; dc.fillRect(x - r, y - r, 2 * r, 2 * r); };
    hole(G.x, G.y - 20, G.burn ? RAISE_R * 1.35 : 105, G.burn ? 1 : .8); M.LAMPS.forEach(l => l.fuel > 0 && hole(l.x, l.y - 20, (LAMP_R + 25) * (.96 + Math.sin(G.t * 9 + l.x) * .015), .45 + l.fuel / 180)); G.loot.forEach(o => hole(o.x, o.y - 10, 42, .7)); M.HOUSES.forEach(b => b.sign && hole(b.x, b.y - 26, b.w * .62, .5)); hole(1055, 1380, 130, .5);
    if (step().final) hole(1480, 180, 90 + G.clock * 2, .8); if (freed) G.foes.forEach(e => hole(e.x, e.y - 30, 85));
    if (G.beam) { const a = G.mode === 'ending' ? (G.ending === 'home' ? 2.1 : 1.95) : 2.5 + Math.sin(G.t * .8) * .6; dc.fillStyle = '#000b'; dc.beginPath(); dc.moveTo(1480, 200); dc.lineTo(1480 + Math.cos(a - .13) * 1900, 200 + Math.sin(a - .13) * 1900); dc.lineTo(1480 + Math.cos(a + .13) * 1900, 200 + Math.sin(a + .13) * 1900); dc.fill(); }
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.drawImage(dark, 0, 0, vw, vh); c.setTransform(z, 0, 0, z, -x0 * z, -y0 * z);
    c.globalCompositeOperation = 'lighter'; const warm = (x, y, r, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,150,70,${a * G.night})`); g.addColorStop(1, 'rgba(255,150,70,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
    warm(G.x, G.y - 20, G.burn ? RAISE_R : 80, G.burn ? .3 : .15); M.LAMPS.forEach(l => l.fuel > 0 && warm(l.x, l.y - 55, LAMP_R, .28)); c.globalCompositeOperation = 'source-over';
    if (!freed) { c.fillStyle = '#b9fff0'; for (const e of G.foes) { c.globalAlpha = .9; c.beginPath(); c.arc(e.x - 3, e.y - 49, 1.7, 0, 7); c.arc(e.x + 3, e.y - 49, 1.7, 0, 7); c.fill(); } c.globalAlpha = 1; }
  }
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  for (let i = 0; i < 7; i++) { const fx = ((i * 263 + G.t * (9 + i * 2) - camX * .5) % (vw + 600) + vw + 600) % (vw + 600) - 300, fy = (i * 151) % vh, r = 260, g = c.createRadialGradient(fx, fy, 0, fx, fy, r); g.addColorStop(0, `rgba(205,225,216,${.1 + G.night * .06})`); g.addColorStop(1, 'rgba(205,225,216,0)'); c.fillStyle = g; c.fillRect(fx - r, fy - r, r * 2, r * 2); }
  if (G.mode === 'play') marker(x0, y0);
  if (stick.id !== null) { c.strokeStyle = '#f3e8d688'; c.lineWidth = 2; c.beginPath(); c.arc(stick.x, stick.y, 46, 0, 7); c.stroke(); c.fillStyle = '#f3e8d6aa'; c.beginPath(); c.arc(stick.x + stick.dx * 46, stick.y + stick.dy * 46, 20, 0, 7); c.fill(); }
}
function marker(x0, y0) {
  const t = targets().sort((a, b) => dist(...a, G.x, G.y) - dist(...b, G.x, G.y))[0]; if (!t) return;
  const sx = (t[0] - x0) * zoom, sy = (t[1] - y0) * zoom; c.save(); c.fillStyle = '#ffb37a'; c.strokeStyle = '#082529'; c.lineWidth = 3;
  if (sx > 30 && sx < vw - 30 && sy > 100 && sy < vh - 40) c.translate(sx, sy - 74 * zoom + Math.sin(G.t * 4) * 4);
  else { const px = (G.x - x0) * zoom, py = (G.y - 20 - y0) * zoom, a = Math.atan2(sy - py, sx - px), r = Math.min(vw, vh) * .3; c.translate(px + Math.cos(a) * r, py + Math.sin(a) * r); c.rotate(a - Math.PI / 2); }
  c.beginPath(); c.moveTo(-11, -9); c.lineTo(11, -9); c.lineTo(0, 10); c.closePath(); c.stroke(); c.fill(); c.restore();
}

/* ---- girdi ---- */
const act = () => { if (G.mode === 'play' && action) { const f = action.fn; action = null; f(); } };
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  if (G.mode === 'talk' && ['KeyE', 'Enter', 'Space'].includes(e.code)) { e.preventDefault(); if (!e.repeat) next(); return; }
  if (G.mode !== 'play') return; if (/Arrow|Space/.test(e.code)) e.preventDefault(); keys[e.code] = true; if ((e.code === 'KeyE' || e.code === 'Enter') && !e.repeat) { e.preventDefault(); act(); }
});
addEventListener('keyup', e => { keys[e.code] = false; if (e.code === 'Space' && G.mode === 'play') e.preventDefault(); });
const drop = () => { for (const k in keys) keys[k] = false; raised = false; Object.assign(stick, { id: null, dx: 0, dy: 0 }); }; addEventListener('blur', drop);
cv.addEventListener('pointerdown', e => { if (G.mode !== 'play' || stick.id !== null) return; stick.id = e.pointerId; stick.x = e.clientX; stick.y = e.clientY; stick.dx = stick.dy = 0; try { cv.setPointerCapture(e.pointerId); } catch {} });
cv.addEventListener('pointermove', e => { if (e.pointerId !== stick.id) return; const x = (e.clientX - stick.x) / 46, y = (e.clientY - stick.y) / 46, m = Math.max(1, Math.hypot(x, y)); stick.dx = x / m; stick.dy = y / m; });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { if (e.pointerId === stick.id) Object.assign(stick, { id: null, dx: 0, dy: 0 }); });
$('light').addEventListener('pointerdown', e => { raised = true; try { $('light').setPointerCapture(e.pointerId); } catch {} }); for (const n of ['pointerup', 'pointercancel']) $('light').addEventListener(n, () => raised = false); $('light').oncontextmenu = e => e.preventDefault();
$('act').onclick = act; $('talk').onclick = () => { if (G.mode === 'talk') next(); };
$('mute').onclick = () => { setMuted(!muted); $('mute').textContent = muted ? 'Ses kapalı' : 'Ses açık'; $('mute').setAttribute('aria-label', muted ? 'Sesi aç' : 'Sesi kapat'); $('mute').blur(); };
$('start').onclick = () => begin();
const st = load(); if (st?.step > 0) { $('resume').hidden = false; $('resume').onclick = () => begin(st); }
hot?.ready?.(d => { if (d?.step >= 0) begin(d); });

let prev = performance.now(), auto = true;
function frame(n) { const dt = Math.min(.05, (n - prev) / 1000); prev = n; if (auto && G.mode !== 'title') { update(dt); draw(dt); } requestAnimationFrame(frame); }
requestAnimationFrame(frame);
// Otomatik testler için küçük bir kapı (scripts/smoke.py)
window.sonVapur = { G, M, POS, SHARDS, STEPS, tick(s) { for (let t = 0; t < s; t += .03) update(.03); draw(.5); }, act, next, manual() { auto = false; }, raise(v) { raised = v; } };

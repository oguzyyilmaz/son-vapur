// Ada haritası, çarpışma ve çizim.
export const W = 1800, H = 1500, CX = 900, CY = 750;
const edge = a => 1 + .055 * Math.sin(3 * a + 1) + .035 * Math.sin(5 * a + 2) + .015 * Math.sin(11 * a);
export const shore = (a, k = .9) => [CX + Math.cos(a) * 780 * edge(a) * k, CY + Math.sin(a) * 620 * edge(a) * k];
const depth = (x, y) => { const u = (x - CX) / 780, v = (y - CY) / 620; return Math.hypot(u, v) / edge(Math.atan2(v, u)); };
const onPier = (x, y) => x > 862 && x < 962 && y > 1240 && y < 1462;

export const LAMPS = [[900, 900], [455, 905], [975, 415], [1370, 545], [860, 1235], [575, 480], [1235, 905]].map(([x, y]) => ({ x, y, fuel: 0 }));
export const CANS = [[760, 1130], [1180, 1130], [1330, 700], [560, 760], [820, 440], [1130, 590], [330, 960], [1240, 330], [640, 900], [1050, 1220]];
// x,y: ön duvarın orta noktası; w: genişlik, d: derinlik, h: duvar yüksekliği
export const HOUSES = [
  { x: 900, y: 800, w: 190, d: 90, h: 58, roof: '#b5452f', wall: '#efe0c4', sign: 'KAHVE' },
  { x: 380, y: 815, w: 130, d: 76, h: 54, roof: '#41686b', wall: '#dcd3c0', mast: true },
  { x: 1000, y: 330, w: 210, d: 84, h: 62, roof: '#8f3d2c', wall: '#e8cf9f', sign: 'OKUL' },
  { x: 700, y: 1010, w: 120, d: 74, h: 50, roof: '#a8553a', wall: '#d8e0d4' },
  { x: 1110, y: 1020, w: 126, d: 74, h: 50, roof: '#7d3a2d', wall: '#ecd7bd' },
  { x: 1260, y: 800, w: 116, d: 70, h: 50, roof: '#b06a3c', wall: '#cfdcdb' },
  { x: 560, y: 395, w: 92, d: 70, h: 92, roof: '#5a4334', wall: '#e9e1d2', mill: true },
  { x: 1480, y: 430, w: 84, d: 58, h: 210, tower: true },
];
export const WELL = { x: 755, y: 530 }, WRECK = { x: 1540, y: 920 };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const PATHS = [[[912, 1300], [890, 1100], [900, 880]], [[900, 880], [640, 860], [390, 870]], [[900, 880], [1180, 860], [1330, 640], [1450, 480]], [[960, 860], [1080, 620], [1010, 380]], [[800, 860], [740, 600], [580, 450]], [[1180, 860], [1400, 900], [1500, 940]]];
const segDist = (x, y, [ax, ay], [bx, by]) => { const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2))); return Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)); };
const nearPath = (x, y) => PATHS.some(p => p.slice(1).some((q, i) => segDist(x, y, p[i], q) < 48));
export const TREES = [];
export function plant(keep) {
  for (let i = 0; i < 1600 && TREES.length < 125; i++) {
    const x = rnd() * W, y = rnd() * H;
    if (depth(x, y) > .84 || nearPath(x, y)) continue;
    if (HOUSES.some(h => Math.abs(x - h.x) < h.w / 2 + 34 && y > h.y - h.d - 20 && y < h.y + 70 + (h.tower ? 0 : 40))) continue;
    if ([...keep, ...CANS, ...LAMPS.map(l => [l.x, l.y]), [WELL.x, WELL.y], [WRECK.x, WRECK.y]].some(p => Math.hypot(p[0] - x, p[1] - y) < 72)) continue;
    if (TREES.some(t => Math.hypot(t.x - x, t.y - y) < 46)) continue;
    TREES.push({ x, y, s: .8 + rnd() * .5, k: rnd() < .62 ? 0 : 1 });
  }
}
export const walkable = (x, y) => (depth(x, y) < .95 || onPier(x, y)) &&
  !HOUSES.some(h => Math.abs(x - h.x) < h.w / 2 + 12 && y > h.y - h.d - 4 && y < h.y + 10) &&
  !TREES.some(t => Math.hypot(t.x - x, t.y - y) < 14) && Math.hypot(WELL.x - x, WELL.y - y) > 28 && Math.hypot((WRECK.x - x) / 2, WRECK.y - y) > 30;

let ground; const GS = 1.4;
export function paintGround() {
  ground = document.createElement('canvas'); ground.width = W * GS; ground.height = H * GS;
  const c = ground.getContext('2d'); c.scale(GS, GS);
  const blob = (k, col) => { c.beginPath(); for (let a = 0; a < 6.284; a += .03) c.lineTo(...shore(a, k)); c.closePath(); c.fillStyle = col; c.fill(); };
  c.fillStyle = '#17565a'; c.fillRect(0, 0, W, H);
  blob(1.09, '#1f6b6c'); blob(1.03, '#4b938a'); blob(.99, '#d9c294'); blob(.95, '#cdb27f'); blob(.89, '#7f9257'); blob(.85, '#6f8650');
  c.lineCap = c.lineJoin = 'round';
  for (const [w, col] of [[42, '#a9966a'], [34, '#c3ad7c']]) for (const p of PATHS) { c.beginPath(); p.forEach(q => c.lineTo(...q)); c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
  c.fillStyle = '#c3ad7c'; c.beginPath(); c.ellipse(900, 870, 150, 58, 0, 0, 7); c.fill();
  for (let i = 0; i < 2600; i++) { const x = rnd() * W, y = rnd() * H, d = depth(x, y); if (d > .84 || nearPath(x, y)) continue; c.strokeStyle = rnd() < .5 ? '#87995b' : '#5e7545'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 2, y - 6); c.moveTo(x + 4, y); c.lineTo(x + 7, y - 5); c.stroke(); if (rnd() < .05) { c.fillStyle = rnd() < .5 ? '#ecd9b0' : '#cf6a4c'; c.beginPath(); c.arc(x, y, 2.4, 0, 7); c.fill(); } }
  c.fillStyle = '#4a3527'; c.fillRect(858, 1262, 108, 212);
  for (let y = 1258; y < 1464; y += 13) { c.fillStyle = y % 2 ? '#9a7450' : '#8a6746'; c.fillRect(856, y, 112, 11); }
  c.fillStyle = '#3d2b20'; for (let y = 1290; y < 1470; y += 56) { c.fillRect(850, y, 12, 18); c.fillRect(962, y, 12, 18); }
}
export const drawGround = (c, vx, vy, vw, vh) => { const x = Math.max(0, vx), y = Math.max(0, vy), w = Math.min(W, vx + vw) - x, h = Math.min(H, vy + vh) - y; if (w > 0 && h > 0) c.drawImage(ground, x * GS, y * GS, w * GS, h * GS, x, y, w, h); };
export function drawWaves(c, t, vx, vy, vw, vh) {
  c.strokeStyle = '#8fc4b84d'; c.lineWidth = 2;
  for (let y = Math.floor(vy / 46) * 46; y < vy + vh; y += 46) for (let x = Math.floor(vx / 90) * 90; x < vx + vw; x += 90) {
    const px = x + ((y / 46) % 2 ? 45 : 0) + Math.sin(t * .7 + y) * 8; if (depth(px, y) < 1.12) continue;
    c.beginPath(); c.moveTo(px, y); c.quadraticCurveTo(px + 9, y - 5, px + 18, y); c.stroke();
  }
}
const sh = (c, x, y, rx, ry) => { c.fillStyle = '#10252a4d'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
export function drawTree(c, t, time) {
  sh(c, t.x + 5, t.y + 2, 22 * t.s, 8 * t.s); c.save(); c.translate(t.x, t.y); c.scale(t.s, t.s); const w = Math.sin(time + t.x) * 1.6;
  c.fillStyle = '#4d3626'; c.fillRect(-4, -20, 8, 21);
  if (t.k) { for (const [x, y, r, k] of [[-11, -34, 17, '#44643f'], [12, -36, 17, '#4c6f44'], [w, -50, 19, '#5c8150'], [w - 5, -55, 9, '#71965e']]) { c.fillStyle = k; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }
  else for (const [y, r, k] of [[-14, 22, '#2b5247'], [-32, 18, '#336054'], [-50, 13, '#3f7061']]) { c.fillStyle = k; c.beginPath(); c.moveTo(-r, y); c.lineTo(w, y - 32); c.lineTo(r, y); c.quadraticCurveTo(0, y + 7, -r, y); c.fill(); }
  c.restore();
}
export function drawHouse(c, b, time, night, beam) {
  const { x, y, w, d, h } = b, l = x - w / 2; sh(c, x + 10, y, w * .6, 14);
  if (b.tower) {
    const p = (a, e, col) => { const q = v => 40 - 14 * v; c.fillStyle = col; c.beginPath(); c.moveTo(x - q(a), y - h * a); c.lineTo(x + q(a), y - h * a); c.lineTo(x + q(e), y - h * e); c.lineTo(x - q(e), y - h * e); c.fill(); };
    p(0, 1, '#f0e6d4'); p(.2, .4, '#b5452f'); p(.6, .8, '#b5452f'); c.fillStyle = '#00000018'; c.beginPath(); c.moveTo(x + 10, y); c.lineTo(x + 40, y); c.lineTo(x + 26, y - h); c.lineTo(x + 8, y - h); c.fill();
    c.fillStyle = '#33291f'; c.beginPath(); c.roundRect(x - 13, y - 36, 26, 36, [13, 13, 0, 0]); c.fill();
    c.fillStyle = '#22383b'; c.fillRect(x - 34, y - h - 7, 68, 8); c.fillStyle = beam ? '#fff0c8' : '#6f8f8c'; c.fillRect(x - 17, y - h - 38, 34, 31); c.fillStyle = '#22383b'; for (const o of [-17, -2, 14]) c.fillRect(x + o, y - h - 38, 3, 31);
    c.fillStyle = '#8f3323'; c.beginPath(); c.moveTo(x - 25, y - h - 37); c.lineTo(x, y - h - 64); c.lineTo(x + 25, y - h - 37); c.fill(); return;
  }
  c.fillStyle = b.wall; c.fillRect(l, y - h, w, h); c.fillStyle = '#00000014'; c.fillRect(l, y - h, w, 9); c.fillStyle = '#6f6353'; c.fillRect(l, y - 7, w, 7);
  c.fillStyle = '#5a3b28'; c.fillRect(x - 12, y - 38, 24, 38); c.fillStyle = '#d9b26a'; c.fillRect(x + 6, y - 20, 3, 3);
  for (const s of w > 100 ? [-1, 1] : []) { const wx = x + s * w * .32 - 12; c.fillStyle = '#fff8e8'; c.fillRect(wx - 2, y - 42, 28, 26); c.fillStyle = night > .4 ? '#ffb765' : '#5f8587'; c.fillRect(wx, y - 40, 24, 22); c.fillStyle = '#fff8e8'; c.fillRect(wx + 11, y - 40, 2, 22); }
  const ry = y - h, top = ry - d * .72; c.fillStyle = b.roof; c.beginPath(); c.moveTo(l - 10, ry + 5); c.lineTo(l + 14, top); c.lineTo(l + w - 14, top); c.lineTo(l + w + 10, ry + 5); c.fill();
  c.strokeStyle = '#0000002b'; c.lineWidth = 2; for (let i = 1; i < 5; i++) { const k = i / 5, yy = top + (ry + 5 - top) * k; c.beginPath(); c.moveTo(l + 14 - 24 * k, yy); c.lineTo(l + w - 14 + 24 * k, yy); c.stroke(); } c.fillStyle = '#ffffff24'; c.fillRect(l + 14, top, w - 28, 4);
  if (b.sign) { c.font = '700 14px "Alegreya Sans",sans-serif'; const tw = c.measureText(b.sign).width + 18; c.fillStyle = '#24474a'; c.fillRect(x - tw / 2, y - 62, tw, 19); c.fillStyle = '#f3e8d6'; c.textAlign = 'center'; c.fillText(b.sign, x, y - 48); }
  if (b.mast) { c.strokeStyle = '#2c3a3c'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 34, top + 10); c.lineTo(x + 34, top - 74); c.stroke(); c.lineWidth = 2; for (const o of [16, 34, 52]) { c.beginPath(); c.moveTo(x + 34 - (62 - o) / 2, top - 74 + o - 10); c.lineTo(x + 34 + (62 - o) / 2, top - 74 + o - 10); c.stroke(); } }
  if (b.mill) { c.save(); c.translate(x, ry - 8); c.rotate(time * .35); for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.fillStyle = '#4b3728'; c.fillRect(-2, 0, 4, 72); c.fillStyle = '#efe3cfe0'; c.fillRect(2, 16, 15, 54); } c.fillStyle = '#33251b'; c.beginPath(); c.arc(0, 0, 7, 0, 7); c.fill(); c.restore(); }
}
export function drawLamp(c, l) { sh(c, l.x, l.y, 9, 4); c.fillStyle = '#24383a'; c.fillRect(l.x - 2.5, l.y - 58, 5, 58); c.fillRect(l.x - 7, l.y - 4, 14, 5); c.fillStyle = l.fuel > 0 ? '#ffd48f' : '#7d9795'; c.fillRect(l.x - 7, l.y - 74, 14, 17); c.fillStyle = '#24383a'; c.beginPath(); c.moveTo(l.x - 11, l.y - 74); c.lineTo(l.x, l.y - 84); c.lineTo(l.x + 11, l.y - 74); c.fill(); }
export function drawWell(c) { const { x, y } = WELL; sh(c, x, y + 6, 32, 12); c.fillStyle = '#8b8c82'; c.beginPath(); c.ellipse(x, y, 27, 13, 0, 0, 7); c.fill(); c.fillRect(x - 27, y - 16, 54, 17); c.fillStyle = '#a9aa9d'; c.beginPath(); c.ellipse(x, y - 16, 27, 12, 0, 0, 7); c.fill(); c.fillStyle = '#12282b'; c.beginPath(); c.ellipse(x, y - 16, 20, 8, 0, 0, 7); c.fill(); c.fillStyle = '#5a4130'; c.fillRect(x - 25, y - 62, 5, 48); c.fillRect(x + 20, y - 62, 5, 48); c.fillStyle = '#8f3d2c'; c.beginPath(); c.moveTo(x - 36, y - 56); c.lineTo(x, y - 78); c.lineTo(x + 36, y - 56); c.fill(); }
export function drawWreck(c) { c.save(); c.translate(WRECK.x, WRECK.y); c.rotate(-.13); sh(c, 0, 10, 82, 16); c.fillStyle = '#6b4a36'; c.beginPath(); c.moveTo(-84, -30); c.quadraticCurveTo(-52, 20, 10, 18); c.lineTo(70, 12); c.lineTo(80, -20); c.closePath(); c.fill(); c.fillStyle = '#e6dcc8'; c.beginPath(); c.moveTo(-84, -30); c.lineTo(80, -20); c.lineTo(78, -12); c.lineTo(-76, -20); c.fill(); c.fillStyle = '#1a2426'; c.beginPath(); c.ellipse(20, 2, 17, 9, .1, 0, 7); c.fill(); c.fillStyle = '#5a4130'; c.fillRect(-12, -82, 6, 58); c.restore(); }
export function drawPerson(c, x, y, p, walk = 0, dir = 1) {
  const b = Math.sin(walk) * 3; sh(c, x, y, 12, 5); c.save(); c.translate(x, y); c.scale(dir, 1);
  c.fillStyle = '#23292b'; c.fillRect(-7, -11 + Math.max(0, b), 6, 11 - Math.max(0, b)); c.fillRect(1, -11 + Math.max(0, -b), 6, 11 - Math.max(0, -b));
  if (p.long) { c.fillStyle = p.hair; c.beginPath(); c.roundRect(-10, -46, 19, 25, 8); c.fill(); }
  c.fillStyle = p.coat; c.beginPath(); c.moveTo(-8, -31); c.lineTo(8, -31); c.lineTo(12, -8); c.lineTo(-12, -8); c.fill(); c.fillStyle = '#0000002b'; c.fillRect(1, -30, 2, 21);
  c.fillStyle = p.skin; c.beginPath(); c.arc(0, -39, 9, 0, 7); c.fill();
  if (p.beard) { c.fillStyle = p.hair; c.beginPath(); c.arc(1, -36, 8.4, .1, 3.04); c.fill(); }
  c.fillStyle = p.hair; c.beginPath(); c.arc(-1, -41, 9.6, 3.0, 6.1); c.fill();
  if (p.cap) { c.fillStyle = p.cap; c.beginPath(); c.arc(0, -43, 10, 3.14, 6.28); c.fill(); c.fillStyle = '#1c2a33'; c.fillRect(-10, -45, 23, 4); }
  c.fillStyle = '#1d1a19'; c.fillRect(2, -40, 2, 3); c.fillRect(-4, -40, 2, 3); c.restore();
}
// Dipli: içi boş, su damlatan bir yağmurluk. free=1 olduğunda ışıktan bir yolcuya döner.
export function drawDipli(c, e, t, free = 0) {
  const s = Math.sin(t * 3 + e.k * 5) * 2.5; c.save(); c.translate(e.x, e.y); sh(c, 0, 0, 19, 7);
  c.fillStyle = free ? '#ffe3b0' : '#143237'; c.beginPath(); c.moveTo(-9, -48); c.quadraticCurveTo(0, -68 + s, 9, -48); c.lineTo(17, -6); for (let i = 3; i >= -3; i--) c.lineTo(i * 5, i % 2 ? 4 + s : -4); c.closePath(); c.fill();
  c.fillStyle = free ? '#fff6de' : '#061518'; c.beginPath(); c.ellipse(0, -47, 6.5, 9, 0, 0, 7); c.fill();
  if (!free) { c.strokeStyle = '#5fa39a'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-12, -28); c.lineTo(-15, -8); c.moveTo(7, -32); c.lineTo(12, -9); c.stroke(); c.fillStyle = '#7fc4b8'; for (let i = 0; i < 3; i++) { const q = (t * 1.3 + i / 3 + e.k) % 1; c.beginPath(); c.arc(-10 + i * 10, -14 + q * 18, 1.8, 0, 7); c.fill(); } }
  c.restore();
}
export function drawBoat(c, t) { const y = 1395 + Math.sin(t) * 3; c.save(); c.translate(1055, y); c.fillStyle = '#8fc4b840'; c.beginPath(); c.ellipse(0, 38, 100, 20, 0, 0, 7); c.fill(); c.fillStyle = '#9c3a27'; c.beginPath(); c.moveTo(-84, -8); c.lineTo(98, -8); c.lineTo(76, 38); c.lineTo(-72, 38); c.fill(); c.fillStyle = '#f0e6d4'; c.fillRect(-74, -36, 148, 29); c.fillRect(-42, -62, 84, 27); c.fillStyle = '#ffb765'; for (let i = 0; i < 6; i++) c.fillRect(-64 + i * 23, -28, 13, 11); c.fillStyle = '#22282a'; c.fillRect(-10, -98, 22, 36); c.fillStyle = '#b5452f'; c.fillRect(-10, -88, 22, 9); c.restore(); }

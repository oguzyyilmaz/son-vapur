// Tüm sesler tarayıcıda üretilir, hazır ses dosyası yoktur.
let ac, master, drone; export let muted = false;
export function initAudio() {
  if (ac) { ac.resume?.(); return; }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.gain.value = muted ? 0 : .5; master.connect(ac.destination);
    const n = ac.sampleRate * 4, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(); s.buffer = b; s.loop = true;
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
    const g = ac.createGain(); g.gain.value = .1;
    const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = .13; lg.gain.value = .06; l.connect(lg).connect(g.gain); l.start();
    s.connect(f).connect(g).connect(master); s.start();
    drone = ac.createGain(); drone.gain.value = 0; drone.connect(master);
    for (const h of [55, 58.3, 82.6]) { const o = ac.createOscillator(); o.type = 'triangle'; o.frequency.value = h; o.connect(drone); o.start(); }
  } catch { ac = null; }
}
export function setMuted(m) { muted = m; if (ac) master.gain.setTargetAtTime(m ? 0 : .5, ac.currentTime, .05); }
export function nightSound(on) { if (ac) drone.gain.setTargetAtTime(on ? .07 : 0, ac.currentTime, 1.5); }
function tone(f0, f1, len, vol, type = 'sine', at = 0) {
  if (!ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.04, len / 4)); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(master); o.start(t); o.stop(t + len);
}
export const sfx = {
  pick: () => { tone(520, 780, .16, .2); },
  lamp: () => { tone(220, 440, .4, .2, 'triangle'); },
  hit: () => { tone(160, 45, .5, .5, 'sawtooth'); },
  horn: () => { tone(98, 92, 2.4, .3, 'sawtooth'); tone(147, 139, 2.4, .15, 'sawtooth'); },
  dawn: () => [392, 494, 587].forEach((f, i) => tone(f, f, 1.2, .14, 'sine', i * .22)),
  talk: () => tone(300, 260, .07, .08, 'triangle'),
};

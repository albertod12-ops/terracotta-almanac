// TERRACOTTA ALMANAC — synthesized Web Audio effects. Zero audio assets:
// every sound is an oscillator + noise buffer built at run time.
let audioCtx = null;
let audioMuted = false;
function ensureAudioCtx() {
  if (!audioCtx) {
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { audioCtx = null; }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}
function tone(freq, dur, type, gain, slideTo) {
  const ac = ensureAudioCtx();
  if (!ac || audioMuted) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  g.gain.setValueAtTime(gain || 0.12, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  osc.connect(g); g.connect(ac.destination);
  osc.start(); osc.stop(ac.currentTime + dur);
}
let noiseSeed = 123456789;
function noiseSample() {
  // Deterministic pseudo-noise (LCG): same sound every run, no Math.random.
  noiseSeed = (Math.imul(noiseSeed, 1103515245) + 12345) >>> 0;
  return (noiseSeed / 4294967296) * 2 - 1;
}
function noiseBurst(dur, gain, lowpass) {
  const ac = ensureAudioCtx();
  if (!ac || audioMuted) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = noiseSample() * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = lowpass || 1200;
  const g = ac.createGain();
  g.gain.value = gain || 0.1;
  src.connect(filter); filter.connect(g); g.connect(ac.destination);
  src.start();
}
function playPlantThump() { tone(140, 0.12, 'sine', 0.18, 70); noiseBurst(0.06, 0.06, 500); }
function playWaterPour() { noiseBurst(0.45, 0.12, 900); tone(320, 0.4, 'sine', 0.05, 180); }
function playHarvestChime() { tone(660, 0.12, 'triangle', 0.12); setTimeout(function () { tone(880, 0.18, 'triangle', 0.12); }, 90); }
function playDayBell() { tone(523, 0.25, 'triangle', 0.12); setTimeout(function () { tone(784, 0.35, 'triangle', 0.12); }, 160); }
function playCoin() { tone(988, 0.08, 'sine', 0.1); setTimeout(function () { tone(1319, 0.14, 'sine', 0.1); }, 70); }
function toggleMute() { audioMuted = !audioMuted; return audioMuted; }

// Generated WebAudio chimes — no audio files, nothing fetched.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.12) {
  const ac = ensure();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function sfx(name, streak = 0) {
  if (muted) return;
  if (name === 'found') {
    const lift = Math.min(streak, 6) * 40;
    tone(880 + lift, 0, 0.22, 'sine', 0.13);
    tone(1318 + lift, 0.07, 0.3, 'sine', 0.11);
    tone(1760 + lift, 0.14, 0.34, 'triangle', 0.07);
  } else if (name === 'wrong') {
    tone(196, 0, 0.22, 'triangle', 0.12);
    tone(147, 0.08, 0.28, 'triangle', 0.1);
  } else if (name === 'hint') {
    tone(1046, 0, 0.18, 'sine', 0.09);
    tone(1568, 0.1, 0.26, 'sine', 0.08);
  } else if (name === 'click') {
    tone(660, 0, 0.08, 'triangle', 0.06);
  } else if (name === 'win') {
    [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.42, 'sine', 0.11));
  } else if (name === 'lose') {
    [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.4, 'triangle', 0.1));
  }
}

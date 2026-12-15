// Pairlight Observatory — a twin-panel spot-the-difference game.
// Two near-identical procedural paintings sit side by side; click either
// panel where they disagree. Found differences ring both panels at once.
import { LEVELS, PANEL_W, PANEL_H } from './levels.js';
import { paintScene } from './art.js';
import { sfx, setMuted, isMuted } from './audio.js';
import { SHOT_PLANS } from './shots.js';

const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
const W = 1280, H = 720;
const PANEL_Y = 106;
const PANEL_X = [22, 654]; // 604 wide each, 28 gap

const params = new URLSearchParams(location.search);
const shotNo = params.get('shot');
const shotMode = shotNo !== null && SHOT_PLANS[shotNo];

const S = {
  mode: 'title',           // title | play | pause | complete | timeup | victory
  levelIdx: 0,
  found: new Set(),
  score: 0, streak: 0, mistakes: 0, hintsLeft: 3,
  timeLeft: 180, elapsed: 0,
  hintId: null, hintUntil: 0,
  wrongMarks: [],          // {panel,x,y,until}
  popups: [],              // {x,y,text,until,col}
  sparks: [],              // {x,y,vx,vy,until,col}
  shakeUntil: 0, shakePanel: 0,
  cursor: { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2, show: false },
  unlocked: 1, stars: [0, 0, 0, 0, 0],
  lastGain: 0, message: '', messageUntil: 0,
  now: 0,
};
try {
  const saved = JSON.parse(localStorage.getItem('pairlight') || 'null');
  if (saved && !shotMode) { S.unlocked = saved.unlocked || 1; S.stars = saved.stars || S.stars; }
} catch { /* file:// may refuse storage; progress stays in memory */ }
function persist() {
  try { localStorage.setItem('pairlight', JSON.stringify({ unlocked: S.unlocked, stars: S.stars })); } catch { }
}

const level = () => LEVELS[S.levelIdx];
const remaining = () => level().diffs.length - S.found.size;

// --- cached panel paintings (repainted only when the level changes) ---
let panelCache = [null, null];
function paintPanels() {
  paintScene.activeDiffs = new Set(level().diffs.map(d => d.id));
  panelCache = [0, 1].map(variant => {
    const off = document.createElement('canvas');
    off.width = PANEL_W; off.height = PANEL_H;
    paintScene(off.getContext('2d'), level().id, variant, 0x9e3779b9 + S.levelIdx * 7919);
    return off;
  });
}

function startLevel(idx, keepScore = true) {
  S.levelIdx = idx;
  S.found = new Set();
  S.streak = 0; S.mistakes = 0;
  S.hintsLeft = level().hints;
  S.timeLeft = level().time; S.elapsed = 0;
  S.hintId = null; S.wrongMarks = []; S.popups = []; S.sparks = [];
  S.cursor = { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2, show: false };
  if (!keepScore) S.score = 0;
  S.mode = 'play';
  S.message = level().place; S.messageUntil = S.now + 2600;
  paintPanels();
}

function burst(panelX, x, y) {
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2, sp = 0.05 + Math.random() * 0.09;
    S.sparks.push({ x: panelX + x, y: PANEL_Y + y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.03,
      until: S.now + 620, col: i % 3 ? '#ffd97a' : '#8fe3c0' });
  }
}

function markAt(panel, x, y) {
  if (S.mode !== 'play') return 'ignored';
  const hit = level().diffs.find(d => !S.found.has(d.id) &&
    Math.hypot(d.x - x, d.y - y) <= d.r);
  if (hit) {
    S.found.add(hit.id);
    S.streak += 1;
    const gain = 100 + (S.streak - 1) * 25 + Math.round(S.timeLeft / 6);
    S.score += gain; S.lastGain = gain;
    S.timeLeft = Math.min(level().time, S.timeLeft + 5);
    if (S.hintId === hit.id) S.hintId = null;
    burst(PANEL_X[0], hit.x, hit.y); burst(PANEL_X[1], hit.x, hit.y);
    S.popups.push({ x: PANEL_X[panel] + hit.x, y: PANEL_Y + hit.y - 34,
      text: `+${gain}`, until: S.now + 1300, col: '#ffe9a8' });
    S.message = `Found: ${hit.label}. ${remaining()} to go.`;
    S.messageUntil = S.now + 2400;
    sfx('found', S.streak);
    if (remaining() === 0) completeLevel();
    return 'found';
  }
  // A click on an already-found difference is a gentle no-op.
  if (level().diffs.some(d => S.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r))
    return 'already';
  S.mistakes += 1; S.streak = 0;
  S.score = Math.max(0, S.score - 50);
  S.timeLeft = Math.max(0, S.timeLeft - 5);
  S.wrongMarks.push({ panel, x, y, until: S.now + 900 });
  S.shakeUntil = S.now + 320; S.shakePanel = panel;
  S.popups.push({ x: PANEL_X[panel] + x, y: PANEL_Y + y - 30,
    text: '−50 · −5s', until: S.now + 1100, col: '#ff9a8a' });
  S.message = 'Those two agree — look again.';
  S.messageUntil = S.now + 1800;
  sfx('wrong');
  return 'wrong';
}

function useHint() {
  if (S.mode !== 'play' || S.hintsLeft <= 0) return false;
  const open = level().diffs.filter(d => !S.found.has(d.id));
  if (!open.length) return false;
  const pick = open[Math.floor(Math.random() * open.length)];
  S.hintId = pick.id; S.hintUntil = S.now + 3600;
  S.hintsLeft -= 1; S.score = Math.max(0, S.score - 75);
  S.message = 'The observatory lens glows around one difference…';
  S.messageUntil = S.now + 2400;
  sfx('hint');
  return true;
}

function completeLevel() {
  const stars = S.mistakes === 0 ? 3 : S.mistakes <= 3 ? 2 : 1;
  S.stars[S.levelIdx] = Math.max(S.stars[S.levelIdx], stars);
  S.unlocked = Math.max(S.unlocked, Math.min(LEVELS.length, S.levelIdx + 2));
  persist();
  S.mode = S.levelIdx === LEVELS.length - 1 ? 'victory' : 'complete';
  sfx('win');
}

// ---------------- drawing helpers ----------------
function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function txt(s, x, y, size, col, align = 'center', weight = 'bold', font = 'Georgia,serif') {
  ctx.fillStyle = col; ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}
const hitboxes = [];
function button(id, x, y, w, h, label, opts = {}) {
  const dis = opts.disabled;
  ctx.fillStyle = dis ? 'rgba(70,78,110,.55)' : (opts.primary ? '#c9862e' : 'rgba(38,48,88,.92)');
  rr(x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = dis ? 'rgba(160,170,200,.3)' : 'rgba(255,217,122,.55)';
  ctx.lineWidth = 1.5; rr(x, y, w, h, 10); ctx.stroke();
  txt(label, x + w / 2, y + h / 2 + 1, opts.size || 17, dis ? '#9aa4c4' : '#fdf3da');
  if (!dis) hitboxes.push({ id, x, y, w, h });
}

function drawBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#141d42'); g.addColorStop(0.6, '#101736'); g.addColorStop(1, '#0a0f28');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,240,200,.5)';
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % W, y = (i * 97) % 100;
    ctx.beginPath(); ctx.arc(x, y, i % 5 === 0 ? 1.8 : 1, 0, 7); ctx.fill();
  }
}

function drawHUD() {
  txt('✦ PAIRLIGHT OBSERVATORY', 24, 30, 21, '#ffd97a', 'left');
  txt(`${level().name}`, 24, 62, 26, '#fdf3da', 'left');
  txt(level().place, 24, 86, 14, '#aab6dd', 'left', 'normal', 'Georgia,serif');
  // remaining counter — the number the whole game turns on
  const rem = remaining();
  ctx.fillStyle = rem === 0 ? '#2e7d5b' : '#7d2e3e';
  rr(468, 14, 344, 78, 16); ctx.fill();
  ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 2; rr(468, 14, 344, 78, 16); ctx.stroke();
  txt(rem === 0 ? 'ALL FOUND!' : `${rem} STILL HIDDEN`, 640, 42, 34, '#fff6e0');
  txt(`found ${S.found.size} of ${level().diffs.length} differences`, 640, 74, 16, '#ffe2b8', 'center', 'normal');
  // right cluster: time / score / streak
  const t = Math.max(0, Math.ceil(S.timeLeft));
  const clock = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  txt('⏱ ' + clock, 880, 34, 28, t <= 20 && S.mode === 'play' ? '#ff9a8a' : '#fdf3da', 'left');
  txt(`score ${S.score}`, 880, 66, 19, '#ffd97a', 'left');
  txt(S.streak > 1 ? `streak ×${S.streak} 🔥` : `mistakes ${S.mistakes}`, 880, 88, 15, '#aab6dd', 'left', 'normal');
  button('hint', 1052, 16, 104, 40, `💡 Hint ${S.hintsLeft}`, { disabled: S.hintsLeft <= 0 || S.mode !== 'play', size: 16 });
  button('pause', 1164, 16, 92, 40, S.mode === 'pause' ? '▶ Resume' : '⏸ Pause', { size: 15 });
  button('restart', 1052, 62, 104, 34, '↻ Restart', { size: 15 });
  button('mute', 1164, 62, 92, 34, isMuted() ? '🔇 Muted' : '🔊 Sound', { size: 15 });
}

function drawPanels() {
  for (let p = 0; p < 2; p++) {
    let dx = 0;
    if (S.now < S.shakeUntil && S.shakePanel === p)
      dx = Math.sin((S.shakeUntil - S.now) / 28) * 5;
    const x = PANEL_X[p] + dx;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
    ctx.fillStyle = '#0d1330'; rr(x - 4, PANEL_Y - 4, PANEL_W + 8, PANEL_H + 8, 12); ctx.fill();
    ctx.restore();
    ctx.save();
    rr(x, PANEL_Y, PANEL_W, PANEL_H, 9); ctx.clip();
    ctx.drawImage(panelCache[p], x, PANEL_Y);
    // hint pulse on both panels
    if (S.hintId && S.now < S.hintUntil) {
      const d = level().diffs.find(q => q.id === S.hintId);
      const pulse = 42 + Math.sin(S.now / 160) * 6;
      ctx.beginPath(); ctx.arc(x + d.x, PANEL_Y + d.y, pulse, 0, 7);
      ctx.strokeStyle = 'rgba(255,217,122,.95)'; ctx.lineWidth = 5; ctx.stroke();
      ctx.beginPath(); ctx.arc(x + d.x, PANEL_Y + d.y, pulse + 12, 0, 7);
      ctx.strokeStyle = 'rgba(255,217,122,.35)'; ctx.lineWidth = 3; ctx.stroke();
    }
    // found markers: gold ring + green check badge, on BOTH panels
    for (const d of level().diffs) {
      if (!S.found.has(d.id)) continue;
      ctx.beginPath(); ctx.arc(x + d.x, PANEL_Y + d.y, 30, 0, 7);
      ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 5; ctx.stroke();
      ctx.beginPath(); ctx.arc(x + d.x, PANEL_Y + d.y, 35, 0, 7);
      ctx.strokeStyle = 'rgba(255,217,122,.4)'; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.arc(x + d.x + 24, PANEL_Y + d.y - 24, 12, 0, 7);
      ctx.fillStyle = '#2e9d5b'; ctx.fill();
      ctx.strokeStyle = '#fdf3da'; ctx.lineWidth = 2; ctx.stroke();
      txt('✓', x + d.x + 24, PANEL_Y + d.y - 23, 15, '#ffffff');
    }
    // wrong marks fade out
    for (const m of S.wrongMarks) {
      if (m.panel !== p) continue;
      const a = Math.max(0, (m.until - S.now) / 900);
      ctx.strokeStyle = `rgba(255,90,80,${a})`; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + m.x - 15, PANEL_Y + m.y - 15); ctx.lineTo(x + m.x + 15, PANEL_Y + m.y + 15);
      ctx.moveTo(x + m.x + 15, PANEL_Y + m.y - 15); ctx.lineTo(x + m.x - 15, PANEL_Y + m.y + 15);
      ctx.stroke();
    }
    // keyboard magnifier
    if (S.cursor.show && S.cursor.panel === p && S.mode === 'play') {
      const cx = x + S.cursor.x, cy = PANEL_Y + S.cursor.y;
      ctx.beginPath(); ctx.arc(cx, cy, 26, 0, 7);
      ctx.strokeStyle = '#8fe3ff'; ctx.lineWidth = 3.5; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 18, cy + 18); ctx.lineTo(cx + 36, cy + 36);
      ctx.strokeStyle = '#8fe3ff'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, 3, 0, 7); ctx.fillStyle = '#8fe3ff'; ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = S.cursor.show && S.cursor.panel === p ? 'rgba(143,227,255,.8)' : 'rgba(255,217,122,.5)';
    ctx.lineWidth = 2; rr(x - 4, PANEL_Y - 4, PANEL_W + 8, PANEL_H + 8, 12); ctx.stroke();
    txt(p === 0 ? '◀ ORIGINAL' : 'TWIN ▶', PANEL_X[p] + PANEL_W / 2, PANEL_Y + PANEL_H + 18, 14, '#aab6dd');
  }
  // sparks + popups float above everything
  for (const s of S.sparks) {
    ctx.beginPath(); ctx.arc(s.x, s.y, 3.2, 0, 7);
    ctx.fillStyle = s.col; ctx.globalAlpha = Math.max(0, (s.until - S.now) / 620); ctx.fill();
    ctx.globalAlpha = 1;
  }
  for (const p of S.popups) {
    const rise = (1300 - (p.until - S.now)) / 22;
    ctx.globalAlpha = Math.max(0, Math.min(1, (p.until - S.now) / 500));
    txt(p.text, p.x, p.y - rise, 26, p.col);
    ctx.globalAlpha = 1;
  }
}

function drawFooter() {
  const y = 646;
  txt('LEVELS', 24, y + 12, 14, '#aab6dd', 'left');
  LEVELS.forEach((lv, i) => {
    const x = 104 + i * 150, locked = i >= S.unlocked && !shotMode;
    ctx.fillStyle = i === S.levelIdx ? '#c9862e' : locked ? 'rgba(50,58,94,.6)' : 'rgba(38,48,88,.92)';
    rr(x, y - 8, 140, 46, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(255,217,122,.45)'; ctx.lineWidth = 1.5; rr(x, y - 8, 140, 46, 10); ctx.stroke();
    txt(locked ? `🔒 ${i + 1}` : `${i + 1} · ${lv.name.split(' ')[0]}`, x + 70, y + 4, 15, locked ? '#8a94b8' : '#fdf3da');
    txt('★'.repeat(S.stars[i]) + '☆'.repeat(3 - S.stars[i]), x + 70, y + 24, 14, '#ffd97a');
    if (!locked) hitboxes.push({ id: 'level' + i, x, y: y - 8, w: 140, h: 46 });
  });
  txt('Click either picture where they differ · H hint · P pause · R restart · M mute · Arrows + Enter to mark by keyboard',
    640, 706, 15, '#8a94b8', 'center', 'normal');
  if (S.now < S.messageUntil && S.mode === 'play') {
    ctx.font = 'bold 17px Georgia,serif';
    const mw = ctx.measureText(S.message).width + 36;
    ctx.fillStyle = 'rgba(24,34,76,.94)'; rr(640 - mw / 2, 611, mw, 27, 13); ctx.fill();
    ctx.strokeStyle = 'rgba(255,217,122,.5)'; ctx.lineWidth = 1.5; rr(640 - mw / 2, 611, mw, 27, 13); ctx.stroke();
    txt(S.message, 640, 625, 17, '#ffe9a8');
  }
}

function overlayCard(title, lines, buttons) {
  ctx.fillStyle = 'rgba(6,9,26,.62)'; ctx.fillRect(0, 0, W, H);
  const w = 620, h = 300 + lines.length * 30, x = (W - w) / 2, y = (H - h) / 2 - 16;
  ctx.fillStyle = '#18224c'; rr(x, y, w, h, 20); ctx.fill();
  ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 2.5; rr(x, y, w, h, 20); ctx.stroke();
  txt(title, W / 2, y + 56, 40, '#ffd97a');
  lines.forEach((s, i) => txt(s, W / 2, y + 112 + i * 32, 20, '#e8ecfa', 'center', 'normal'));
  buttons.forEach((b, i) => {
    const bw = 240, bx = W / 2 - bw / 2 + (buttons.length > 1 ? (i - (buttons.length - 1) / 2) * 262 : 0);
    button(b.id, bx, y + h - 76, bw, 52, b.label, { primary: i === 0, size: 19 });
  });
}

function drawOverlays() {
  if (S.mode === 'title') {
    overlayCard('✦ Pairlight Observatory', [
      'Two paintings of the same place hang side by side —',
      'but the twin has been quietly retouched.',
      '',
      `Find every difference in ${LEVELS.length} scenes: harbor, market,`,
      'observatory garden, night train and festival rooftops.',
      'Click either picture to mark a difference. Wrong clicks',
      'cost 50 points and 5 seconds. Hints cost 75.',
    ], [{ id: 'play', label: '▶  Start searching' }]);
  } else if (S.mode === 'pause') {
    overlayCard('⏸ Paused', ['The paintings wait, patiently.', `${remaining()} differences still hidden.`],
      [{ id: 'resume', label: '▶ Resume' }, { id: 'restart', label: '↻ Restart level' }]);
  } else if (S.mode === 'complete' || S.mode === 'victory') {
    const stars = S.stars[S.levelIdx];
    overlayCard(S.mode === 'victory' ? '🏆 Grand Observer!' : '✦ Level complete!', [
      '★'.repeat(stars) + '☆'.repeat(3 - stars),
      `${level().name} — every difference found.`,
      `Time left ${Math.ceil(S.timeLeft)}s · mistakes ${S.mistakes} · score ${S.score}`,
      S.mode === 'victory' ? 'All five scenes restored. The observatory applauds.' : 'The next painting is already hanging…',
    ], S.mode === 'victory'
      ? [{ id: 'again', label: '↻ Play again' }]
      : [{ id: 'next', label: 'Next level ▶' }, { id: 'replay', label: '↻ Replay' }]);
  } else if (S.mode === 'timeup') {
    overlayCard('⏱ Time up', [
      `The lamplighter calls it a night — ${remaining()} differences stayed hidden.`,
      `Score ${S.score}. The paintings will keep.`,
    ], [{ id: 'retry', label: '↻ Try again' }]);
  }
}

function draw() {
  hitboxes.length = 0;
  drawBackground();
  drawHUD();
  drawPanels();
  drawFooter();
  drawOverlays();
}

// ---------------- input ----------------
function canvasPos(ev) {
  const r = cv.getBoundingClientRect();
  return { x: (ev.clientX - r.left) * W / r.width, y: (ev.clientY - r.top) * H / r.height };
}
function act(id) {
  sfx('click');
  if (id === 'play') startLevel(0, false);
  else if (id === 'hint') useHint();
  else if (id === 'pause') { if (S.mode === 'play') S.mode = 'pause'; else if (S.mode === 'pause') S.mode = 'play'; }
  else if (id === 'resume') S.mode = 'play';
  else if (id === 'restart' || id === 'retry' || id === 'replay') startLevel(S.levelIdx);
  else if (id === 'next') startLevel(Math.min(LEVELS.length - 1, S.levelIdx + 1));
  else if (id === 'again') startLevel(0, false);
  else if (id === 'mute') setMuted(!isMuted());
  else if (id.startsWith('level')) startLevel(Number(id.slice(5)));
}
cv.addEventListener('pointerdown', (ev) => {
  cv.focus();
  const { x, y } = canvasPos(ev);
  const hit = [...hitboxes].reverse().find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
  if (hit) { act(hit.id); return; }
  if (S.mode !== 'play') return;
  for (let p = 0; p < 2; p++) {
    if (x >= PANEL_X[p] && x <= PANEL_X[p] + PANEL_W && y >= PANEL_Y && y <= PANEL_Y + PANEL_H) {
      S.cursor.panel = p; S.cursor.x = x - PANEL_X[p]; S.cursor.y = y - PANEL_Y;
      markAt(p, x - PANEL_X[p], y - PANEL_Y);
      return;
    }
  }
});
window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'tab'].includes(k)) ev.preventDefault();
  if (k === 'h') useHint();
  else if (k === 'p' || k === 'escape') act('pause');
  else if (k === 'r' && S.mode !== 'title') startLevel(S.levelIdx);
  else if (k === 'm') setMuted(!isMuted());
  else if (k === 'tab') { S.cursor.panel = 1 - S.cursor.panel; S.cursor.show = true; }
  else if (k === 'enter' || k === ' ') {
    if (S.mode === 'title') startLevel(0, false);
    else if (S.mode === 'complete') act('next');
    else if (S.mode === 'victory') act('again');
    else if (S.mode === 'timeup') act('retry');
    else if (S.cursor.show) markAt(S.cursor.panel, S.cursor.x, S.cursor.y);
  } else if (k.startsWith('arrow') || 'wasd'.includes(k)) {
    S.cursor.show = true;
    const step = ev.shiftKey ? 26 : 13;
    if (k === 'arrowleft' || k === 'a') S.cursor.x -= step;
    if (k === 'arrowright' || k === 'd') S.cursor.x += step;
    if (k === 'arrowup' || k === 'w') S.cursor.y -= step;
    if (k === 'arrowdown' || k === 's') S.cursor.y += step;
    S.cursor.x = Math.max(8, Math.min(PANEL_W - 8, S.cursor.x));
    S.cursor.y = Math.max(8, Math.min(PANEL_H - 8, S.cursor.y));
  }
});

// ---------------- loop ----------------
let last = performance.now();
function frame(t) {
  const dt = Math.min(100, t - last); last = t; S.now = t;
  if (S.mode === 'play' && !shotMode) {
    S.timeLeft -= dt / 1000; S.elapsed += dt / 1000;
    if (S.timeLeft <= 0) { S.timeLeft = 0; S.mode = 'timeup'; sfx('lose'); }
  }
  for (const s of S.sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 0.00012 * dt; }
  S.sparks = S.sparks.filter(s => s.until > t);
  S.popups = S.popups.filter(p => p.until > t);
  S.wrongMarks = S.wrongMarks.filter(m => m.until > t || shotMode);
  draw();
  requestAnimationFrame(frame);
}

// ---------------- boot / screenshot scenes ----------------
paintPanels();
if (shotMode) {
  const plan = SHOT_PLANS[shotNo];
  S.unlocked = LEVELS.length;
  S.stars = [3, 2, 3, 2, 0];
  startLevel(plan.level, false);
  S.score = plan.score; S.streak = plan.streak; S.mistakes = plan.mistakes;
  S.timeLeft = plan.timeLeft; S.hintsLeft = plan.hintsLeft;
  level().diffs.slice(0, plan.found).forEach(d => S.found.add(d.id));
  S.message = plan.found
    ? `Found: ${level().diffs[plan.found - 1].label}. ${remaining()} to go.`
    : level().place;
  S.messageUntil = Number.MAX_SAFE_INTEGER;
  if (plan.hint) {
    const open = level().diffs.find(d => !S.found.has(d.id));
    S.hintId = open.id; S.hintUntil = Number.MAX_SAFE_INTEGER;
  }
  if (plan.wrongMark)
    S.wrongMarks.push({ panel: 1, x: 196, y: 398, until: Number.MAX_SAFE_INTEGER });
  if (plan.mode === 'complete') {
    S.stars[S.levelIdx] = plan.stars || 3;
    S.mode = 'victory';
  }
  S.now = 4000; // fixed animation phase for identical frames
}
requestAnimationFrame(frame);

// Test hook: lets automated playtests drive the real marking logic.
window.__pairlight = {
  state: () => ({ mode: S.mode, level: S.levelIdx, found: S.found.size,
    remaining: remaining(), score: S.score, mistakes: S.mistakes,
    hintsLeft: S.hintsLeft, hintId: S.hintId, timeLeft: Math.round(S.timeLeft), streak: S.streak }),
  diffs: () => level().diffs.map(d => ({ id: d.id, x: d.x, y: d.y, found: S.found.has(d.id) })),
  panelOrigin: (p) => ({ x: PANEL_X[p], y: PANEL_Y }),
  start: (i = 0) => startLevel(i, false),
  mark: (panel, x, y) => markAt(panel, x, y),
  hint: () => useHint(),
};

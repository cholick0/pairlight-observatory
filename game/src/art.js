// Procedural twin-panel scenes. One painter per level draws BOTH panels;
// `variant` is 0 for the left picture and 1 for the right, and D('id')
// is true only where the right picture deliberately diverges. A seeded
// generator is rewound at the start of every paint, so the twins match
// pixel for pixel except at the listed differences.
import { PANEL_W as W, PANEL_H as H } from './levels.js';

let seed = 1;
function rng() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function circ(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); }
function ell(c, x, y, rx, ry, fill) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fillStyle = fill; c.fill(); }
function poly(c, pts, fill) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fillStyle = fill; c.fill();
}
function line(c, x1, y1, x2, y2, stroke, w = 2) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
function grad(c, x, y, w, h, stops) {
  const g = c.createLinearGradient(x, y, x, y + h);
  for (const [at, col] of stops) g.addColorStop(at, col);
  c.fillStyle = g; c.fillRect(x, y, w, h);
}
function text(c, s, x, y, size, fill, font = 'Georgia,serif', align = 'center', weight = 'bold') {
  c.fillStyle = fill; c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
}
function stars(c, n, ymax, col = 'rgba(255,246,214,') {
  for (let i = 0; i < n; i++) {
    const x = rng() * W, y = rng() * ymax, r = 0.8 + rng() * 1.7;
    circ(c, x, y, r, col + (0.35 + rng() * 0.6) + ')');
  }
}
function windows(c, x, y, cols, rows, dx, dy, w, h, lit, dark) {
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    c.fillStyle = rng() < 0.55 ? lit : dark;
    rr(c, x + i * dx, y + j * dy, w, h, 2); c.fill();
  }
}
function lampPost(c, x, y, lit, glow = 'rgba(255,205,110,') {
  line(c, x, y, x, y - 74, '#22304a', 5);
  line(c, x, y - 74, x + 16, y - 74, '#22304a', 4);
  if (lit) { circ(c, x + 20, y - 66, 26, glow + '0.20)'); circ(c, x + 20, y - 66, 13, glow + '0.35)'); }
  circ(c, x + 20, y - 66, 7, lit ? '#ffd97a' : '#8fa3bd');
  poly(c, [[x + 10, y - 76], [x + 30, y - 76], [x + 24, y - 86], [x + 16, y - 86]], '#22304a');
}
function tree(c, x, y, s, leaf, trunk = '#4a3421') {
  line(c, x, y, x, y - 44 * s, trunk, 7 * s);
  line(c, x, y - 30 * s, x - 18 * s, y - 52 * s, trunk, 4 * s);
  line(c, x, y - 34 * s, x + 20 * s, y - 56 * s, trunk, 4 * s);
  for (const [dx, dy, r] of [[0, -66, 30], [-24, -50, 22], [24, -52, 23], [-8, -84, 20], [12, -82, 19]])
    circ(c, x + dx * s, y + dy * s, r * s, leaf);
}
function cat(c, x, y, s, col, flip = 1) {
  ell(c, x, y, 17 * s, 10 * s, col);
  circ(c, x + 15 * s * flip, y - 9 * s, 8 * s, col);
  poly(c, [[x + 9 * s * flip, y - 15 * s], [x + 12 * s * flip, y - 23 * s], [x + 16 * s * flip, y - 15 * s]], col);
  poly(c, [[x + 16 * s * flip, y - 15 * s], [x + 20 * s * flip, y - 23 * s], [x + 22 * s * flip, y - 14 * s]], col);
  c.beginPath(); c.arc(x - 18 * s * flip, y - 6 * s, 11 * s, flip > 0 ? 2.4 : -0.6, flip > 0 ? 4.4 : 1.4);
  c.strokeStyle = col; c.lineWidth = 4 * s; c.stroke();
  circ(c, x + 18 * s * flip, y - 10 * s, 1.4 * s, '#ffe9a8');
}
function bunting(c, x1, y1, x2, y2, sag, cols, skip = -1, swap = -1) {
  c.beginPath(); c.moveTo(x1, y1);
  c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  c.strokeStyle = 'rgba(30,30,50,.55)'; c.lineWidth = 2; c.stroke();
  const n = 11;
  for (let i = 0; i < n; i++) {
    if (i === skip) continue;
    const t = (i + 0.5) / n;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * (x1 + x2) / 2 + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    poly(c, [[x - 10, y], [x + 10, y], [x, y + 22]], i === swap ? '#f4f1e6' : cols[i % cols.length]);
  }
}
function clockFace(c, x, y, r, hour, minute) {
  circ(c, x, y, r + 4, '#2c3550'); circ(c, x, y, r, '#fdf6e0');
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    line(c, x + Math.sin(a) * (r - 5), y - Math.cos(a) * (r - 5),
      x + Math.sin(a) * (r - 1), y - Math.cos(a) * (r - 1), '#2c3550', 2);
  }
  const ha = ((hour % 12) + minute / 60) * Math.PI / 6, ma = minute * Math.PI / 30;
  line(c, x, y, x + Math.sin(ha) * r * 0.52, y - Math.cos(ha) * r * 0.52, '#2c3550', 4);
  line(c, x, y, x + Math.sin(ma) * r * 0.8, y - Math.cos(ma) * r * 0.8, '#b5533c', 3);
  circ(c, x, y, 3, '#2c3550');
}

/* ---------------- Level 1 · Harbor Dawn ---------------- */
function harbor(c, D) {
  grad(c, 0, 0, W, 330, [[0, '#2e4a7d'], [0.45, '#7d7fb8'], [0.78, '#e8907c'], [1, '#ffc98a']]);
  circ(c, 300, 318, 74, 'rgba(255,190,110,.35)');
  circ(c, 300, 322, 46, '#ffd98f');
  stars(c, 40, 150);
  for (let i = 0; i < 7; i++) { // dawn clouds
    const x = 40 + rng() * 520, y = 36 + rng() * 130, s = 0.7 + rng();
    ell(c, x, y, 44 * s, 11 * s, 'rgba(255,205,180,.5)');
    ell(c, x + 26 * s, y + 5, 32 * s, 9 * s, 'rgba(255,190,170,.45)');
  }
  // distant headland + lighthouse (flag diff at 452,96)
  poly(c, [[360, 330], [470, 250], [604, 300], [604, 330]], '#3c4a72');
  const lx = 452;
  poly(c, [[lx - 17, 258], [lx + 17, 258], [lx + 12, 140], [lx - 12, 140]], '#f2ead8');
  poly(c, [[lx - 15, 226], [lx + 15, 226], [lx + 14, 198], [lx - 14, 198]], '#c7503f');
  poly(c, [[lx - 13, 172], [lx + 13, 172], [lx + 12, 148], [lx - 12, 148]], '#c7503f');
  c.fillStyle = '#2c3550'; c.fillRect(lx - 13, 122, 26, 20);
  circ(c, lx, 132, 7, '#ffe9a8'); circ(c, lx, 132, 20, 'rgba(255,233,168,.25)');
  poly(c, [[lx - 17, 122], [lx + 17, 122], [lx, 104]], '#2c3550');
  line(c, lx, 104, lx, 78, '#2c3550', 3);
  if (!D('flag')) poly(c, [[lx, 78], [lx + 30, 86], [lx, 96]], '#e8b13c');
  // harbour office with clock (clock diff at 86,176)
  c.fillStyle = '#5a4a63'; c.fillRect(28, 196, 118, 134);
  poly(c, [[20, 198], [154, 198], [87, 150]], '#3c3350');
  windows(c, 42, 250, 3, 2, 34, 36, 20, 24, '#ffd98f', '#33405e');
  clockFace(c, 87, 176, 21, D('clock') ? 9 : 6, D('clock') ? 40 : 5);
  text(c, 'HARBOUR', 87, 238, 13, '#f2e3c2');
  // warehouses
  c.fillStyle = '#6d5570'; c.fillRect(168, 246, 96, 84);
  poly(c, [[162, 248], [270, 248], [216, 212]], '#463a52');
  windows(c, 182, 262, 2, 2, 38, 32, 22, 20, '#ffcf8a', '#33405e');
  c.fillStyle = '#7a5c66'; c.fillRect(292, 262, 78, 68);
  poly(c, [[287, 264], [375, 264], [331, 232]], '#4c3a4a');
  windows(c, 306, 278, 2, 1, 34, 30, 20, 22, '#ffd98f', '#33405e');
  // gulls (extra gull diff at 330,128)
  const gull = (x, y, s) => {
    c.beginPath(); c.arc(x - 9 * s, y, 9 * s, 3.5, 5.9); c.strokeStyle = '#f6f0e2'; c.lineWidth = 2.6; c.stroke();
    c.beginPath(); c.arc(x + 9 * s, y, 9 * s, 3.5, 5.9); c.stroke();
  };
  gull(180, 92, 1); gull(232, 70, 0.8); gull(120, 130, 0.7); gull(520, 70, 0.9);
  if (D('gull')) gull(330, 128, 1.15);
  // sea
  grad(c, 0, 330, W, 170, [[0, '#e8977a'], [0.25, '#7d7fae'], [1, '#2e4a7d']]);
  for (let i = 0; i < 90; i++) {
    const x = rng() * W, y = 338 + rng() * 150, w = 8 + rng() * 30;
    line(c, x, y, x + w, y, rng() < 0.4 ? 'rgba(255,205,150,.55)' : 'rgba(220,232,255,.35)', 2);
  }
  for (let i = 0; i < 26; i++) line(c, 268 + rng() * 64, 336 + i * 6, 292 + rng() * 40, 336 + i * 6, 'rgba(255,220,160,.7)', 2.4);
  // big sailboat (sail diff at 150,300)
  const bx = 150;
  line(c, bx, 356, bx, 218, '#3a2c22', 5);
  poly(c, [[bx + 4, 226], [bx + 4, 348], [bx + 66, 348]], D('sail') ? '#3f8f8a' : '#f6ecd8');
  poly(c, [[bx - 4, 240], [bx - 4, 348], [bx - 52, 348]], D('sail') ? '#f6ecd8' : '#e8b13c');
  poly(c, [[bx, 218], [bx + 24, 226], [bx, 234]], '#c7503f');
  poly(c, [[bx - 66, 356], [bx + 78, 356], [bx + 56, 384], [bx - 44, 384]], '#7a4436');
  c.fillStyle = '#f2e3c2'; c.fillRect(bx - 58, 360, 128, 6);
  ell(c, bx + 4, 392, 74, 7, 'rgba(20,30,60,.35)');
  // rowboat (stripe diff at 210,392) — drawn lower-left foreground
  poly(c, [[150, 402], [272, 402], [248, 428], [172, 428]], '#4a6d8c');
  if (!D('stripe')) { c.fillStyle = '#f2e3c2'; c.fillRect(158, 408, 106, 6); }
  line(c, 196, 402, 168, 378, '#6b4a2f', 4); line(c, 228, 402, 258, 380, '#6b4a2f', 4);
  ell(c, 211, 434, 66, 6, 'rgba(20,30,60,.3)');
  // quay foreground
  grad(c, 0, 448, W, 52, [[0, '#57465e'], [1, '#3a3049']]);
  for (let i = 0; i < 12; i++) line(c, i * 54, 448, i * 54 - 14, 500, 'rgba(0,0,0,.25)', 2);
  // crates (missing crate diff at 268,438)
  const crate = (x, y, col) => {
    c.fillStyle = col; c.fillRect(x, y, 46, 34);
    c.strokeStyle = 'rgba(40,26,18,.6)'; c.lineWidth = 2; c.strokeRect(x, y, 46, 34);
    line(c, x, y, x + 46, y + 34, 'rgba(40,26,18,.45)', 2); line(c, x + 46, y, x, y + 34, 'rgba(40,26,18,.45)', 2);
  };
  crate(52, 452, '#8a6238'); crate(102, 452, '#966e40'); crate(76, 420, '#7d5830');
  if (!D('crate')) crate(245, 421, '#8a6238');
  crate(300, 452, '#966e40');
  for (let i = 0; i < 5; i++) ell(c, 66 + i * 9, 448, 6, 3.4, '#b9c9d9'); // fish glint
  // barrels + rope coils
  for (const x of [372, 404]) {
    c.fillStyle = '#6d4a30'; rr(c, x, 448, 28, 40, 7); c.fill();
    line(c, x, 458, x + 28, 458, '#3a2c22', 3); line(c, x, 476, x + 28, 476, '#3a2c22', 3);
  }
  c.beginPath(); c.arc(470, 472, 17, 0, 7); c.strokeStyle = '#c9a86a'; c.lineWidth = 5; c.stroke();
  c.beginPath(); c.arc(470, 472, 9, 0, 7); c.stroke();
  // quay lamp (lit diff at 392,330): post rises from quay to y~330
  lampPost(c, 372, 448, D('lamp'));
  // buoy (moved diff at 520,424)
  const buoyX = D('buoy') ? 556 : 520, buoyY = D('buoy') ? 398 : 424;
  ell(c, buoyX, buoyY + 16, 26, 6, 'rgba(20,30,60,.35)');
  poly(c, [[buoyX - 15, buoyY + 14], [buoyX + 15, buoyY + 14], [buoyX + 8, buoyY - 8], [buoyX - 8, buoyY - 8]], '#c7503f');
  c.fillStyle = '#f6ecd8'; c.fillRect(buoyX - 12, buoyY, 24, 7);
  circ(c, buoyX, buoyY - 14, 5, '#ffd97a');
  // small far boats
  for (const [x, y, s] of [[492, 344, 0.5], [66, 352, 0.42]]) {
    poly(c, [[x, y - 34 * s * 2], [x, y], [x + 30 * s * 2, y]], '#e9dfca');
    poly(c, [[x - 26 * s * 2, y + 3], [x + 34 * s * 2, y + 3], [x + 24 * s * 2, y + 13], [x - 16 * s * 2, y + 13]], '#5a4038');
  }
}

/* ---------------- Level 2 · Market Lane ---------------- */
function market(c, D) {
  grad(c, 0, 0, W, 300, [[0, '#8ec9e8'], [0.7, '#cfe8ef'], [1, '#f7e3bb']]);
  circ(c, 540, 58, 30, '#fff3c4'); circ(c, 540, 58, 46, 'rgba(255,243,196,.4)');
  for (let i = 0; i < 5; i++) {
    const x = 60 + rng() * 460, y = 34 + rng() * 70;
    ell(c, x, y, 38, 12, 'rgba(255,255,255,.85)'); ell(c, x + 28, y + 4, 28, 10, 'rgba(255,255,255,.8)');
  }
  // back buildings
  const backs = [[0, 70, 130, 250, '#d9a06b'], [140, 44, 120, 276, '#c97e5f'], [356, 56, 128, 264, '#d9b078'], [492, 82, 112, 238, '#c98a6b']];
  for (const [x, y, w, h, col] of backs) {
    c.fillStyle = col; c.fillRect(x, y, w, h);
    poly(c, [[x - 6, y], [x + w + 6, y], [x + w - 18, y - 26], [x + 18, y - 26]], '#8a4f3d');
    windows(c, x + 16, y + 24, 3, 4, 36, 48, 22, 30, '#7d9db8', '#5d7d99');
  }
  // hanging sign (letter diff at 74,96)
  line(c, 40, 66, 40, 84, '#4a3421', 4); line(c, 108, 66, 108, 84, '#4a3421', 4);
  c.fillStyle = '#3f6d5a'; rr(c, 30, 84, 88, 34, 6); c.fill();
  c.strokeStyle = '#f2e3c2'; c.lineWidth = 2; rr(c, 34, 88, 80, 26, 4); c.stroke();
  text(c, D('sign') ? 'TEA' : 'TEAS', 74, 102, 19, '#f7ecd2');
  // wire + bird (bird diff at 246,84)
  c.beginPath(); c.moveTo(120, 66); c.quadraticCurveTo(300, 104, 500, 58);
  c.strokeStyle = 'rgba(40,40,60,.6)'; c.lineWidth = 2; c.stroke();
  const bird = (x, y, col) => {
    ell(c, x, y, 11, 8, col); circ(c, x + 10, y - 6, 6, col);
    poly(c, [[x + 15, y - 7], [x + 23, y - 4], [x + 15, y - 2]], '#e8a13c');
    poly(c, [[x - 10, y], [x - 22, y + 7], [x - 9, y + 6]], col);
    circ(c, x + 12, y - 7, 1.6, '#222');
  };
  bird(170, 80, '#5d7d99'); bird(420, 72, '#8a6db8');
  if (D('bird')) bird(246, 88, '#c7503f');
  // bunting + lanterns (lantern colour diff at 520,118)
  bunting(c, 0, 128, 604, 108, 54, ['#c7503f', '#e8b13c', '#3f8f8a', '#7a5fa8']);
  const lantern = (x, y, col) => {
    line(c, x, y - 34, x, y - 14, 'rgba(40,40,60,.6)', 2);
    ell(c, x, y, 15, 19, col);
    c.beginPath(); c.ellipse(x, y, 7, 19, 0, 0, 7); c.strokeStyle = 'rgba(90,40,30,.45)'; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = '#4a3421'; c.fillRect(x - 7, y - 21, 14, 5); c.fillRect(x - 7, y + 16, 14, 5);
    line(c, x, y + 21, x, y + 32, '#c7503f', 3);
  };
  lantern(150, 150, '#e86a4e'); lantern(330, 142, '#e8b13c');
  lantern(520, 118, D('lantern') ? '#3f8f8a' : '#c7503f');
  // price board (number diff at 300,150)
  c.fillStyle = '#2f3a33'; rr(c, 262, 124, 78, 54, 5); c.fill();
  c.strokeStyle = '#a87c4f'; c.lineWidth = 4; rr(c, 262, 124, 78, 54, 5); c.stroke();
  text(c, 'FIGS', 301, 140, 14, '#f2e3c2');
  text(c, D('price') ? '9' : '6', 301, 163, 24, '#ffd97a');
  // left stall: awning stripes (awning diff at 118,208)
  const stall = (x, awnA, awnB, body) => {
    for (let i = 0; i < 7; i++) {
      c.fillStyle = i % 2 ? awnA : awnB;
      poly(c, [[x + i * 30, 196], [x + i * 30 + 30, 196], [x + i * 30 + 38, 238], [x + i * 30 - 8, 238]], c.fillStyle);
    }
    for (let i = 0; i < 7; i++) circ(c, x + i * 30 + 15, 240, 15, i % 2 ? awnA : awnB);
    c.fillStyle = body; c.fillRect(x + 4, 322, 202, 86);
    line(c, x + 10, 238, x + 10, 408, '#5d4028', 6); line(c, x + 200, 238, x + 200, 408, '#5d4028', 6);
    c.fillStyle = '#7d5830'; c.fillRect(x - 2, 314, 214, 12);
  };
  stall(14, D('awning') ? '#3f8f8a' : '#c7503f', '#f6ecd8', '#8a6238');
  stall(386, '#7a5fa8', '#f6ecd8', '#7d5830');
  // produce piles on left stall (apples diff at 190,372)
  const pile = (x, y, col, n, r = 11) => {
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / 5), k = i % 5;
      circ(c, x + k * (r * 1.7) + (row % 2) * 8, y - row * r * 1.35, r, col);
      circ(c, x + k * (r * 1.7) + (row % 2) * 8 - 3, y - row * r * 1.35 - 3, 3, 'rgba(255,255,255,.5)');
    }
  };
  pile(34, 306, '#e8862e', 13);           // oranges
  pile(140, 306, '#7fae4c', 11);          // pears
  c.fillStyle = '#966e40'; c.fillRect(146, 340, 96, 56);
  c.strokeStyle = 'rgba(40,26,18,.55)'; c.lineWidth = 2; c.strokeRect(146, 340, 96, 56);
  pile(162, 384, '#c73e36', D('apples') ? 5 : 13, 12); // apples
  // spice sacks centre
  for (const [x, col] of [[238, '#d94f30'], [282, '#e8a13c'], [326, '#a83e5f']]) {
    poly(c, [[x, 408], [x + 6, 356], [x + 38, 356], [x + 44, 408]], '#c9b18a');
    ell(c, x + 22, 356, 17, 8, col);
    text(c, '✦', x + 22, 386, 16, '#7d5830');
  }
  // right stall goods: cloth bolts + jars
  for (let i = 0; i < 5; i++) {
    c.fillStyle = ['#3f8f8a', '#c7503f', '#e8b13c', '#7a5fa8', '#4a7db8'][i];
    rr(c, 402 + i * 36, 262, 26, 52, 6); c.fill();
    line(c, 402 + i * 36, 276, 428 + i * 36, 276, 'rgba(255,255,255,.4)', 3);
  }
  for (let i = 0; i < 4; i++) {
    c.fillStyle = ['#b5533c', '#3f6d5a', '#c98a2e', '#5d5fa8'][i];
    rr(c, 410 + i * 44, 352, 30, 44, 8); c.fill();
    c.fillStyle = '#4a3421'; c.fillRect(416 + i * 44, 344, 18, 9);
  }
  // shop bell (moved diff at 404,258) hangs from right stall corner
  const bellX = D('bell') ? 448 : 404;
  line(c, bellX, 232, bellX, 248, '#4a3421', 3);
  poly(c, [[bellX - 12, 272], [bellX + 12, 272], [bellX + 7, 248], [bellX - 7, 248]], '#e8b13c');
  circ(c, bellX, 276, 4, '#a87c1e');
  // ground + rug (rug diff at 336,446)
  grad(c, 0, 408, W, 92, [[0, '#b08a5e'], [1, '#8a6a48']]);
  for (let i = 0; i < 10; i++) line(c, i * 68, 408, i * 68 - 22, 500, 'rgba(70,48,28,.35)', 2);
  const rugCol = D('rug') ? '#3f6d8a' : '#a83e4e';
  poly(c, [[262, 424], [412, 424], [436, 472], [238, 472]], rugCol);
  poly(c, [[278, 432], [396, 432], [412, 464], [262, 464]], D('rug') ? '#e8b13c' : '#f2e3c2');
  for (let i = 0; i < 5; i++) circ(c, 296 + i * 22, 448, 6, rugCol);
  // baskets, crates, cat (cat diff at 478,430)
  for (const x of [36, 92]) {
    poly(c, [[x, 452], [x + 44, 452], [x + 38, 488], [x + 6, 488]], '#a87c4f');
    pile(x + 8, 452, x === 36 ? '#e8b13c' : '#7fae4c', 6, 9);
  }
  c.fillStyle = '#8a6238'; c.fillRect(516, 440, 56, 44);
  c.strokeStyle = 'rgba(40,26,18,.55)'; c.strokeRect(516, 440, 56, 44);
  if (!D('cat')) cat(c, 478, 446, 1.15, '#3a3a46');
  // pigeons
  for (const [x, y] of [[196, 470], [222, 480]]) {
    ell(c, x, y, 11, 8, '#8fa3bd'); circ(c, x + 10, y - 6, 5, '#6d84a3');
    poly(c, [[x + 14, y - 6], [x + 20, y - 4], [x + 14, y - 2]], '#e8a13c');
  }
}

/* ---------------- Level 3 · Observatory Garden ---------------- */
function garden(c, D) {
  grad(c, 0, 0, W, 380, [[0, '#101a3e'], [0.55, '#27356b'], [1, '#4a4a7d']]);
  stars(c, 150, 320);
  // moon (phase diff at 96,82)
  circ(c, 96, 82, 34, 'rgba(253,246,214,.18)');
  circ(c, 96, 82, 26, '#fdf6d8');
  circ(c, 88, 74, 5, '#e6dcae'); circ(c, 104, 92, 4, '#e6dcae');
  if (D('moon')) circ(c, 112, 72, 22, '#16204a');
  // bright star (star diff at 404,70)
  if (D('star')) {
    circ(c, 404, 70, 22, 'rgba(255,240,190,.25)');
    poly(c, [[404, 44], [409, 65], [430, 70], [409, 75], [404, 96], [399, 75], [378, 70], [399, 65]], '#fff0be');
  }
  // hills + observatory
  poly(c, [[0, 380], [140, 320], [330, 362], [480, 318], [604, 360], [604, 500], [0, 500]], '#1d2f3e');
  c.fillStyle = '#d8cdb4'; c.fillRect(216, 238, 168, 132);
  c.fillStyle = '#b8ab8e'; c.fillRect(216, 238, 168, 14);
  windows(c, 238, 292, 3, 2, 48, 42, 26, 30, '#ffd98f', '#33405e');
  c.fillStyle = '#5a4038'; rr(c, 284, 318, 34, 52, 12); c.fill();
  circ(c, 310, 346, 3, '#e8b13c');
  text(c, 'OBSERVATORY', 300, 268, 14, '#5a4a38');
  // dome (slit diff at 300,120)
  c.beginPath(); c.arc(300, 240, 92, Math.PI, 0); c.closePath();
  const dg = c.createLinearGradient(208, 148, 392, 240);
  dg.addColorStop(0, '#8fa8c8'); dg.addColorStop(0.5, '#c8d6ea'); dg.addColorStop(1, '#6d84a8');
  c.fillStyle = dg; c.fill();
  for (let i = 1; i < 6; i++) {
    c.beginPath(); c.arc(300, 240, 92 - i * 3, Math.PI + i * 0.42, Math.PI + i * 0.42 + 0.02);
    c.strokeStyle = 'rgba(60,80,110,.4)'; c.lineWidth = 2; c.stroke();
  }
  const slitW = D('dome') ? 46 : 22;
  c.fillStyle = '#101a3e';
  poly(c, [[300 - slitW / 2, 240], [300 + slitW / 2, 240], [300 + slitW / 3, 152], [300 - slitW / 3, 152]], '#101a3e');
  stars(c, 8, 0); // keep generator honest between panels
  // telescope poking from slit, plus garden telescope (tilt diff at 452,210)
  line(c, 300, 210, 332, 142, '#c9a86a', 13); line(c, 332, 142, 342, 128, '#8a6d3a', 16);
  const tilt = D('scope') ? -0.5 : -0.95;
  const sx = 452, sy = 250;
  line(c, sx, sy, sx - 26, sy + 74, '#4a3421', 6); line(c, sx, sy, sx + 26, sy + 74, '#4a3421', 6);
  line(c, sx, sy, sx, sy + 78, '#4a3421', 5);
  const ex = sx + Math.cos(tilt) * 78, ey = sy + Math.sin(tilt) * 78;
  line(c, sx - Math.cos(tilt) * 26, sy - Math.sin(tilt) * 26, ex, ey, '#b5533c', 17);
  line(c, ex, ey, ex + Math.cos(tilt) * 14, ey + Math.sin(tilt) * 14, '#e8b13c', 20);
  circ(c, sx, sy, 9, '#6d4a30');
  // trees + owl (owl diff at 516,330)
  tree(c, 66, 396, 1.25, '#22453a'); tree(c, 150, 412, 0.95, '#2a5442');
  tree(c, 516, 400, 1.2, '#22453a'); tree(c, 566, 420, 0.9, '#2a5442');
  const owlX = 516, owlY = 330;
  ell(c, owlX, owlY, 15, 19, '#8a6238'); ell(c, owlX, owlY + 5, 9, 12, '#e6d3ae');
  const look = D('owl') ? 5 : 0;
  circ(c, owlX - 6 + look, owlY - 9, 6, '#fdf6e0'); circ(c, owlX + 6 + look, owlY - 9, 6, '#fdf6e0');
  circ(c, owlX - 6 + look, owlY - 9, 2.8, '#222'); circ(c, owlX + 6 + look, owlY - 9, 2.8, '#222');
  poly(c, [[owlX - 3 + look, owlY - 3], [owlX + 3 + look, owlY - 3], [owlX + look, owlY + 2]], '#e8a13c');
  poly(c, [[owlX - 13, owlY - 16], [owlX - 8, owlY - 26], [owlX - 4, owlY - 15]], '#8a6238');
  poly(c, [[owlX + 13, owlY - 16], [owlX + 8, owlY - 26], [owlX + 4, owlY - 15]], '#8a6238');
  // ground, path stones (missing stone diff at 300,452)
  grad(c, 0, 386, W, 114, [[0, '#274a3a'], [1, '#16281f']]);
  const stones = [[300, 384, 20], [296, 410, 26], [304, 438, 34], [298, 472, 44]];
  stones.forEach(([x, y, w], i) => {
    if (D('path') && i === 2) return;
    ell(c, x, y, w, w * 0.34, '#9aa8a0'); ell(c, x, y - 2, w * 0.8, w * 0.26, '#b4c2b8');
  });
  // bench (cushion diff at 210,330)
  line(c, 168, 356, 168, 330, '#3a2c22', 6); line(c, 252, 356, 252, 330, '#3a2c22', 6);
  c.fillStyle = '#6d4a30'; c.fillRect(160, 322, 100, 9); c.fillRect(160, 300, 100, 8); c.fillRect(160, 312, 100, 6);
  c.fillStyle = D('bench') ? '#3f8f8a' : '#b5533c'; rr(c, 184, 306, 52, 17, 6); c.fill();
  // flower beds + moonflower (bloom diff at 140,420)
  for (let i = 0; i < 46; i++) {
    const x = 16 + rng() * 572, y = 404 + rng() * 84;
    if (Math.abs(x - 300) < 52 && y > 396) continue;
    circ(c, x, y, 3.4, ['#e8a0b8', '#ffd97a', '#b8a8e8', '#f2f2f2'][i % 4]);
    line(c, x, y + 3, x, y + 9, '#2a5442', 2);
  }
  const moonflower = (x, y, open) => {
    line(c, x, y + 26, x, y, '#2a6d4a', 4);
    ell(c, x - 10, y + 16, 10, 5, '#2a6d4a'); ell(c, x + 10, y + 20, 10, 5, '#2a6d4a');
    if (open) {
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        ell(c, x + Math.cos(a) * 13, y + Math.sin(a) * 13, 11, 7, '#fdf6e0');
      }
      circ(c, x, y, 7, '#ffd97a');
    } else ell(c, x, y, 8, 13, '#cfe0c8');
  };
  moonflower(88, 446, true); moonflower(140, 420, D('flower')); moonflower(492, 452, true);
  // fireflies + fence + lanterns
  for (let i = 0; i < 22; i++) circ(c, rng() * W, 330 + rng() * 150, 2.2, 'rgba(255,240,170,.75)');
  for (let i = 0; i < 13; i++) { c.fillStyle = '#4a3a2c'; c.fillRect(8 + i * 48, 378, 7, 30); }
  line(c, 0, 388, W, 388, '#4a3a2c', 4);
  lampPost(c, 120, 470, true); lampPost(c, 452, 470, true);
}

/* ---------------- Level 4 · Night Train Platform ---------------- */
function train(c, D) {
  grad(c, 0, 0, W, 330, [[0, '#0e1633'], [0.7, '#26335e'], [1, '#3e4470']]);
  stars(c, 110, 240);
  circ(c, 556, 52, 20, '#fdf6d8'); circ(c, 548, 46, 17, '#131c3d');
  // station building right
  c.fillStyle = '#4a3a52'; c.fillRect(452, 150, 152, 220);
  poly(c, [[444, 152], [604, 152], [560, 112], [492, 112]], '#332840');
  windows(c, 470, 176, 3, 3, 42, 52, 26, 34, '#ffd98f', '#2c3550');
  // station clock on post (clock diff at 520,104)
  line(c, 520, 190, 520, 128, '#22304a', 6);
  clockFace(c, 520, 104, 24, D('clock') ? 11 : 8, D('clock') ? 55 : 20);
  // canopy
  poly(c, [[0, 150], [604, 128], [604, 146], [0, 170]], '#2c3550');
  for (let i = 0; i < 16; i++) line(c, i * 40, 168 - i * 1.4, i * 40 + 18, 146 - i * 1.4, 'rgba(200,214,234,.25)', 3);
  for (const x of [30, 580]) line(c, x, 166, x, 400, '#22304a', 7);
  // hanging lamps (lamp out diff at 300,96) — above canopy line, on wires
  const hangLamp = (x, lit) => {
    line(c, x, 60, x, 84, 'rgba(20,26,48,.8)', 2);
    if (lit) { circ(c, x, 96, 30, 'rgba(255,205,110,.20)'); circ(c, x, 96, 15, 'rgba(255,205,110,.35)'); }
    circ(c, x, 96, 8, lit ? '#ffd97a' : '#6d7d99');
    poly(c, [[x - 13, 88], [x + 13, 88], [x + 7, 78], [x - 7, 78]], '#22304a');
  };
  line(c, 0, 60, W, 60, 'rgba(20,26,48,.6)', 2);
  hangLamp(120, true); hangLamp(300, !D('lamp')); hangLamp(452, true);
  // steam (plume diff at 150,120)
  const puffs = D('steam') ? 15 : 8;
  for (let i = 0; i < puffs; i++) {
    const t = i / puffs;
    ell(c, 118 + t * 130 + rng() * 14, 168 - t * 66 - rng() * 10,
      16 + t * (D('steam') ? 46 : 30), 12 + t * 22, 'rgba(232,238,248,' + (0.75 - t * 0.4) + ')');
  }
  // locomotive left
  c.fillStyle = '#2e4a3e'; rr(c, 34, 238, 150, 74, 10); c.fill();
  c.fillStyle = '#223a30'; c.fillRect(34, 238, 150, 16);
  c.fillStyle = '#3a5d4e'; rr(c, 140, 196, 52, 62, 6); c.fill();
  windows(c, 152, 208, 1, 1, 30, 30, 28, 26, '#ffd98f', '#ffd98f');
  poly(c, [[134, 198], [198, 198], [188, 184], [144, 184]], '#223a30');
  c.fillStyle = '#1c2c26'; c.fillRect(52, 196, 22, 46);
  ell(c, 63, 194, 17, 8, '#1c2c26');
  circ(c, 96, 232, 15, '#c9a86a'); circ(c, 96, 232, 8, '#a87c3a');
  circ(c, 40, 262, 9, '#ffe9a8'); circ(c, 40, 262, 22, 'rgba(255,233,168,.3)');
  poly(c, [[30, 312], [62, 312], [44, 344]], '#8a3a30');
  // carriages (number diff 250,238 · dark window diff 420,232)
  const carriage = (x, num, darkIdx) => {
    c.fillStyle = '#5d3a4e'; rr(c, x, 206, 196, 106, 10); c.fill();
    c.fillStyle = '#472c3c'; rr(c, x - 4, 192, 204, 20, 9); c.fill();
    c.fillStyle = '#e8b13c'; c.fillRect(x, 286, 196, 6);
    for (let i = 0; i < 4; i++) {
      const wx = x + 16 + i * 46;
      c.fillStyle = i === darkIdx ? '#232c44' : '#ffd98f';
      rr(c, wx, 222, 34, 42, 5); c.fill();
      if (i !== darkIdx && i % 2 === 0) { // passenger silhouette
        circ(c, wx + 17, 242, 8, '#7a5a44'); ell(c, wx + 17, 262, 11, 8, '#4a5d7d');
      }
      line(c, wx + 17, 222, wx + 17, 264, 'rgba(90,58,40,.5)', 2);
    }
    text(c, num, x + 98, 278, 17, '#f2e3c2');
  };
  carriage(198, D('number') ? '7' : '3', -1);
  carriage(402, '4', D('window') ? 0 : -1);
  // wheels + track
  for (const x of [70, 128, 240, 348, 444, 552]) {
    circ(c, x, 330, 19, '#1c2438'); circ(c, x, 330, 7, '#8fa3bd');
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; line(c, x - Math.cos(a) * 16, 330 - Math.sin(a) * 16, x + Math.cos(a) * 16, 330 + Math.sin(a) * 16, '#4a5d7d', 3); }
  }
  line(c, 60, 330, 140, 330, '#c9a86a', 4);
  c.fillStyle = '#2a2438'; c.fillRect(0, 348, W, 30);
  for (let i = 0; i < 18; i++) c.fillStyle = '#4a3a2c', c.fillRect(i * 36 + 4, 356, 22, 7);
  line(c, 0, 352, W, 352, '#9aa8bd', 3); line(c, 0, 366, W, 366, '#9aa8bd', 3);
  // signal (green diff at 64,210)
  line(c, 64, 348, 64, 226, '#22304a', 6);
  c.fillStyle = '#1c2438'; rr(c, 50, 182, 28, 52, 7); c.fill();
  circ(c, 64, 196, 8, D('signal') ? '#3a3a46' : '#e04a3a');
  circ(c, 64, 218, 8, D('signal') ? '#4ec96d' : '#3a3a46');
  if (D('signal')) circ(c, 64, 218, 16, 'rgba(78,201,109,.3)');
  else circ(c, 64, 196, 16, 'rgba(224,74,58,.3)');
  // platform
  grad(c, 0, 378, W, 122, [[0, '#5a5068'], [1, '#3a3450']]);
  line(c, 0, 392, W, 392, '#e8d98a', 4);
  for (let i = 0; i < 12; i++) line(c, i * 56, 378, i * 56 - 16, 500, 'rgba(0,0,0,.25)', 2);
  // bench + waiting figures
  c.fillStyle = '#6d4a30'; c.fillRect(196, 424, 120, 9); c.fillRect(196, 402, 120, 8);
  line(c, 206, 433, 206, 456, '#3a2c22', 6); line(c, 306, 433, 306, 456, '#3a2c22', 6);
  const figure = (x, coat, hat) => {
    circ(c, x, 396, 10, '#e8c39a');
    poly(c, [[x - 13, 452], [x - 9, 408], [x + 9, 408], [x + 13, 452]], coat);
    c.fillStyle = hat; c.fillRect(x - 14, 388, 28, 5); c.fillRect(x - 9, 376, 18, 13);
  };
  figure(232, '#4a5d8c', '#2c3550'); figure(282, '#8c4a5d', '#5d2c3a');
  // suitcases (extra case diff at 110,428)
  const suitcase = (x, y, col) => {
    c.fillStyle = col; rr(c, x, y, 52, 38, 6); c.fill();
    line(c, x + 16, y, x + 16, y + 38, 'rgba(40,26,18,.6)', 4);
    line(c, x + 36, y, x + 36, y + 38, 'rgba(40,26,18,.6)', 4);
    c.strokeStyle = '#3a2c22'; c.lineWidth = 3; rr(c, x + 18, y - 9, 16, 10, 4); c.stroke();
    circ(c, x + 40, y + 12, 6, '#f2e3c2');
  };
  suitcase(84, 446, '#8a5a36');
  if (D('case')) suitcase(84, 408, '#3f6d8a');
  suitcase(430, 448, '#6d4a5d');
  // platform cat (moved diff at 340,446)
  cat(c, D('cat') ? 386 : 340, 458, 1.1, '#2c2c38');
  // poster board on the platform (word diff at 487,416)
  line(c, 462, 452, 462, 384, '#22304a', 6); line(c, 512, 452, 512, 384, '#22304a', 6);
  c.fillStyle = '#f2e3c2'; rr(c, 452, 382, 70, 68, 4); c.fill();
  c.strokeStyle = '#4a3421'; c.lineWidth = 3; rr(c, 452, 382, 70, 68, 4); c.stroke();
  c.fillStyle = '#b5533c'; c.fillRect(455, 385, 64, 20);
  text(c, D('poster') ? 'SEA' : 'SKI', 487, 396, 15, '#fdf6e0');
  poly(c, [[460, 442], [487, 412], [514, 442]], '#4a6d8c');
  circ(c, 505, 416, 6, '#e8b13c');
  // trolley + crates
  c.fillStyle = '#7d5830'; c.fillRect(534, 430, 62, 40);
  c.strokeStyle = 'rgba(40,26,18,.55)'; c.lineWidth = 2; c.strokeRect(534, 430, 62, 40);
  circ(c, 546, 478, 9, '#22304a'); circ(c, 584, 478, 9, '#22304a');
  line(c, 596, 440, 604, 424, '#22304a', 4);
}

/* ---------------- Level 5 · Festival Rooftops ---------------- */
function festival(c, D) {
  grad(c, 0, 0, W, 340, [[0, '#1a2450'], [0.6, '#3e3a72'], [1, '#7d5a7d']]);
  stars(c, 120, 260);
  // crescent (flipped diff at 80,74)
  circ(c, 80, 74, 30, 'rgba(253,246,214,.16)');
  circ(c, 80, 74, 23, '#fdf6d8');
  circ(c, D('moon') ? 66 : 94, 66, 19, '#232c58');
  // balloon (gone diff at 190,120)
  if (!D('balloon')) {
    ell(c, 190, 104, 24, 30, '#c7503f');
    ell(c, 181, 92, 8, 13, 'rgba(255,255,255,.45)');
    poly(c, [[184, 132], [196, 132], [190, 142]], '#8a3a30');
    c.beginPath(); c.moveTo(190, 142); c.quadraticCurveTo(178, 168, 192, 192);
    c.strokeStyle = 'rgba(240,230,210,.7)'; c.lineWidth = 2; c.stroke();
  }
  // kite (colour diff at 470,96)
  const kiteCol = D('kite') ? '#3f8f8a' : '#e8a13c';
  poly(c, [[470, 56], [502, 96], [470, 142], [438, 96]], kiteCol);
  poly(c, [[470, 56], [502, 96], [470, 96]], D('kite') ? '#e8a13c' : '#c7503f');
  line(c, 438, 96, 502, 96, 'rgba(60,40,30,.5)', 2); line(c, 470, 56, 470, 142, 'rgba(60,40,30,.5)', 2);
  c.beginPath(); c.moveTo(470, 142); c.quadraticCurveTo(440, 190, 466, 238);
  c.strokeStyle = 'rgba(240,230,210,.65)'; c.lineWidth = 2; c.stroke();
  for (let i = 0; i < 4; i++) poly(c, [[458 + i * 3, 164 + i * 20], [474 + i * 3, 170 + i * 20], [460 + i * 3, 178 + i * 20]], ['#c7503f', '#3f8f8a', '#e8b13c', '#7a5fa8'][i]);
  // far rooftops silhouette
  poly(c, [[0, 300], [70, 262], [150, 292], [230, 252], [320, 288], [410, 258], [500, 290], [604, 264], [604, 500], [0, 500]], '#2c2c52');
  windows(c, 30, 306, 14, 3, 42, 40, 18, 24, '#ffcf8a', '#23234a');
  // bunting strings (flag colour diff at 310,170)
  bunting(c, 10, 150, 330, 196, 40, ['#c7503f', '#e8b13c', '#3f8f8a', '#e88ab0'], -1, D('bunting') ? 5 : -1);
  bunting(c, 290, 196, 600, 146, 40, ['#3f8f8a', '#e88ab0', '#e8b13c', '#c7503f']);
  // paper lanterns row
  for (let i = 0; i < 6; i++) {
    const x = 52 + i * 102, y = 216 + Math.sin(i * 1.4) * 10;
    line(c, x, y - 26, x, y - 12, 'rgba(20,20,44,.7)', 2);
    ell(c, x, y, 14, 17, ['#e86a4e', '#e8b13c', '#e88ab0', '#7fc9b8', '#e86a4e', '#e8b13c'][i]);
    circ(c, x, y, 24, 'rgba(255,205,130,.14)');
  }
  // near houses
  const house = (x, y, w, h, wall, roof) => {
    c.fillStyle = wall; c.fillRect(x, y, w, h);
    poly(c, [[x - 10, y], [x + w + 10, y], [x + w / 2, y - 52]], roof);
    for (let i = 0; i < 5; i++) line(c, x + 8 + i * (w / 5), y - 6 - i * 2, x + w / 2, y - 50, 'rgba(0,0,0,.18)', 2);
  };
  house(18, 330, 170, 170, '#8a5a6d', '#5d3a4e');
  house(206, 306, 190, 194, '#6d5a8a', '#463a63');
  house(414, 336, 172, 164, '#8a6d4e', '#5d4630');
  // chimneys + smoke (smoke diff at 120,250)
  c.fillStyle = '#6d4a52'; c.fillRect(106, 252, 28, 52);
  c.fillStyle = '#4a343c'; c.fillRect(102, 244, 36, 10);
  if (!D('chimney')) for (let i = 0; i < 6; i++)
    ell(c, 120 + i * 9, 232 - i * 15, 11 + i * 4, 8 + i * 3, 'rgba(235,232,245,' + (0.7 - i * 0.09) + ')');
  c.fillStyle = '#54456d'; c.fillRect(330, 230, 26, 44);
  c.fillStyle = '#3a2f4e'; c.fillRect(326, 222, 34, 10);
  for (let i = 0; i < 5; i++)
    ell(c, 343 - i * 8, 210 - i * 14, 10 + i * 4, 7 + i * 3, 'rgba(235,232,245,' + (0.65 - i * 0.09) + ')');
  // windows (lit window diff at 250,350)
  windows(c, 44, 356, 3, 2, 50, 56, 28, 36, '#ffd98f', '#33284a');
  windows(c, 440, 362, 3, 2, 50, 52, 28, 34, '#ffd98f', '#33284a');
  // middle house windows drawn by hand so one can flip
  const midWin = [[232, 332], [282, 332], [332, 332], [232, 392], [282, 392], [332, 392]];
  midWin.forEach(([x, y], i) => {
    const lit = i === 0 ? D('window') : i % 2 === 0;
    c.fillStyle = lit ? '#ffe9a8' : '#33284a';
    rr(c, x, y, 30, 38, 4); c.fill();
    line(c, x + 15, y, x + 15, y + 38, 'rgba(70,48,40,.6)', 2);
    line(c, x, y + 19, x + 30, y + 19, 'rgba(70,48,40,.6)', 2);
    if (lit) circ(c, x + 15, y + 19, 30, 'rgba(255,220,150,.16)');
  });
  circ(c, 301, 288, 15, '#ffd98f'); circ(c, 301, 288, 15, 'rgba(0,0,0,0)');
  c.beginPath(); c.arc(301, 288, 15, 0, 7); c.strokeStyle = '#463a63'; c.lineWidth = 4; c.stroke();
  line(c, 301, 273, 301, 303, '#463a63', 3); line(c, 286, 288, 316, 288, '#463a63', 3);
  // rooftop cat (appears diff at 350,272)
  if (D('cat')) cat(c, 350, 264, 1.05, '#1e1e2c');
  cat(c, 96, 316, 0.95, '#2c2c3e');
  // bakery sign (sign diff at 430,400)
  c.fillStyle = '#3f2c22'; rr(c, 388, 380, 92, 40, 6); c.fill();
  c.strokeStyle = '#e8b13c'; c.lineWidth = 2; rr(c, 392, 384, 84, 32, 4); c.stroke();
  text(c, D('sign') ? 'CAKES' : 'BREAD', 434, 401, 17, '#ffd97a');
  line(c, 400, 380, 400, 364, '#3a2c22', 3); line(c, 468, 380, 468, 364, '#3a2c22', 3);
  // doors (door colour diff at 520,452)
  const door = (x, col) => {
    c.fillStyle = col; rr(c, x, 424, 42, 76, 16); c.fill();
    circ(c, x + 33, 464, 3.4, '#e8b13c');
    c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 2; rr(c, x + 6, 432, 30, 30, 8); c.stroke();
  };
  door(80, '#3f6d5a'); door(280, '#7a3a4e');
  door(499, D('door') ? '#3f8f8a' : '#b5533c');
  // street level: stalls, string lights, crowd dots
  grad(c, 0, 470, W, 30, [[0, '#3a3450'], [1, '#2a2440']]);
  for (let i = 0; i < 9; i++) circ(c, 30 + i * 70, 478, 5, ['#ffd97a', '#e88ab0', '#7fc9b8'][i % 3]);
}

const PAINTERS = { harbor, market, garden, train, festival };

export function paintScene(c, levelId, variant, seedBase) {
  seed = seedBase >>> 0;
  const D = (id) => variant === 1 && paintScene.activeDiffs.has(id);
  c.save();
  c.beginPath(); c.rect(0, 0, W, H); c.clip();
  PAINTERS[levelId](c, D);
  c.restore();
}
paintScene.activeDiffs = new Set();

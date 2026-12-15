// Twin Lanterns — procedural scenes.
// Every scene is drawn twice from the same code: once plain (the original) and
// once with a Set of difference ids switched on (the twin). A difference is
// therefore guaranteed to be exactly where its metadata says it is, and the
// two panels can never drift apart in any other way.

export const W = 560;
export const H = 420;

// ---------- tiny drawing helpers ----------
function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function circ(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function ell(c, x, y, rx, ry, fill) {
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function poly(c, pts, fill) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function line(c, x1, y1, x2, y2, stroke, w = 2) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
function grad(c, y0, y1, stops) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}
// Deterministic pseudo-random points (stars, cobbles, sparkles) so both
// panels — and every screenshot — agree pixel for pixel.
function seeded(n, seed, x0, x1, y0, y1) {
  let s = seed >>> 0;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const out = [];
  for (let i = 0; i < n; i++) out.push([x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0), 0.6 + rnd() * 1.7]);
  return out;
}
function stars(c, seed, count, ymax) {
  for (const [x, y, r] of seeded(count, seed, 6, W - 6, 6, ymax)) {
    c.globalAlpha = 0.35 + (r / 2.3) * 0.65;
    circ(c, x, y, r, '#fff7d6');
  }
  c.globalAlpha = 1;
}
function cloud(c, x, y, s, fill) {
  c.fillStyle = fill;
  ell(c, x, y, 34 * s, 15 * s, fill);
  ell(c, x - 24 * s, y + 5 * s, 24 * s, 12 * s, fill);
  ell(c, x + 26 * s, y + 5 * s, 26 * s, 12 * s, fill);
  ell(c, x + 2 * s, y - 9 * s, 24 * s, 14 * s, fill);
}
function lantern(c, x, y, r, body, glow = true) {
  if (glow) {
    const g = c.createRadialGradient(x, y, 2, x, y, r * 2.6);
    g.addColorStop(0, 'rgba(255,190,90,0.55)');
    g.addColorStop(1, 'rgba(255,190,90,0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(x, y, r * 2.6, 0, Math.PI * 2); c.fill();
  }
  ell(c, x, y, r * 0.82, r, body);
  c.strokeStyle = 'rgba(90,30,0,0.45)'; c.lineWidth = 1.4;
  for (const k of [-0.45, 0, 0.45]) {
    c.beginPath(); c.ellipse(x, y, Math.abs(r * 0.82 * (1 - Math.abs(k))) + 1, r, 0, 0, Math.PI * 2); c.stroke();
  }
  c.fillStyle = '#7a3c10';
  c.fillRect(x - r * 0.42, y - r - 3, r * 0.84, 5);
  c.fillRect(x - r * 0.42, y + r - 2, r * 0.84, 5);
  line(c, x, y + r + 3, x, y + r + 11, '#e8b34b', 2);
  circ(c, x, y + r + 13, 2.6, '#e8b34b');
}
function person(c, x, y, s, skin, shirt, pants, hair) {
  // y = feet. Simple, friendly festival-goer.
  line(c, x - 4 * s, y - 26 * s, x - 6 * s, y, pants, 7 * s);
  line(c, x + 4 * s, y - 26 * s, x + 7 * s, y, pants, 7 * s);
  rr(c, x - 11 * s, y - 56 * s, 22 * s, 34 * s, 8 * s); c.fillStyle = shirt; c.fill();
  line(c, x - 11 * s, y - 50 * s, x - 18 * s, y - 30 * s, skin, 6 * s);
  line(c, x + 11 * s, y - 50 * s, x + 18 * s, y - 34 * s, skin, 6 * s);
  circ(c, x, y - 68 * s, 12 * s, skin);
  c.beginPath(); c.arc(x, y - 70 * s, 12 * s, Math.PI * 1.02, Math.PI * 1.98);
  c.fillStyle = hair; c.fill();
  circ(c, x - 4 * s, y - 67 * s, 1.5 * s, '#26221f');
  circ(c, x + 4 * s, y - 67 * s, 1.5 * s, '#26221f');
  c.beginPath(); c.arc(x, y - 63 * s, 4.5 * s, 0.15 * Math.PI, 0.85 * Math.PI);
  c.strokeStyle = '#8a4b2a'; c.lineWidth = 1.6 * s; c.stroke();
  ell(c, x - 8 * s, y - 62 * s, 3 * s, 2 * s, 'rgba(255,120,120,0.55)');
  ell(c, x + 8 * s, y - 62 * s, 3 * s, 2 * s, 'rgba(255,120,120,0.55)');
}
function bunting(c, x0, y0, x1, y1, sag, colors, skipIndex = -1, count = 9) {
  c.beginPath(); c.moveTo(x0, y0);
  c.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + sag * 2, x1, y1);
  c.strokeStyle = 'rgba(40,30,20,0.75)'; c.lineWidth = 2; c.stroke();
  for (let i = 0; i < count; i++) {
    if (i === skipIndex) continue;
    const t = (i + 0.5) / count;
    const mx = (x0 + x1) / 2, my = Math.max(y0, y1) + sag * 2;
    const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * mx + t * t * x1;
    const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * my + t * t * y1;
    poly(c, [[x - 10, y], [x + 10, y], [x, y + 20]], colors[i % colors.length]);
  }
}
function awning(c, x, y, w, h, colA, colB) {
  const stripes = 8, sw = w / stripes;
  for (let i = 0; i < stripes; i++) {
    c.fillStyle = i % 2 ? colA : colB;
    poly(c, [[x + i * sw, y + h], [x + i * sw + 8, y], [x + (i + 1) * sw + 8, y], [x + (i + 1) * sw, y + h]]);
  }
  // scalloped valance
  for (let i = 0; i < stripes; i++) {
    c.fillStyle = i % 2 ? colA : colB;
    c.beginPath(); c.arc(x + i * sw + sw / 2, y + h, sw / 2, 0, Math.PI); c.fill();
  }
}
function signBoard(c, x, y, w, h, text, bg, fg) {
  rr(c, x, y, w, h, 6); c.fillStyle = bg; c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 2; c.stroke();
  c.fillStyle = fg; c.font = `900 ${Math.round(h * 0.58)}px "Trebuchet MS", sans-serif`;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(text, x + w / 2, y + h / 2 + 1);
}

// =====================================================================
// LEVEL 1 — Night Market (7 differences)
// =====================================================================
function drawNightMarket(c, alt, t) {
  const sky = grad(c, 0, 340, [[0, '#161040'], [0.45, '#33206e'], [0.8, '#6e2f63'], [1, '#a34a52']]);
  c.fillStyle = sky; c.fillRect(0, 0, W, H);
  stars(c, 1234, 90, 190);

  // Moon (difference: full moon becomes a crescent)
  const mx = 482, my = 60;
  const mg = c.createRadialGradient(mx, my, 4, mx, my, 62);
  mg.addColorStop(0, 'rgba(255,240,190,0.5)'); mg.addColorStop(1, 'rgba(255,240,190,0)');
  c.fillStyle = mg; c.beginPath(); c.arc(mx, my, 62, 0, Math.PI * 2); c.fill();
  circ(c, mx, my, 27, '#f7e8b0');
  circ(c, mx - 9, my - 6, 5, '#e8d28f'); circ(c, mx + 8, my + 10, 4, '#e8d28f'); circ(c, mx + 12, my - 11, 3, '#e8d28f');
  if (alt.has('moon')) circ(c, mx + 15, my - 7, 23, '#2a1c5e');

  // Distant pagoda silhouette, centre
  c.fillStyle = '#241457';
  c.fillRect(252, 210, 56, 130);
  for (let i = 0; i < 3; i++) {
    const y = 205 - i * 34, w = 86 - i * 16;
    poly(c, [[280 - w / 2, y], [280 + w / 2, y], [280 + w / 2 - 14, y - 16], [280 - w / 2 + 14, y - 16]], '#1a0e45');
    c.fillRect(262 + i * 6, y - 34, 36 - i * 12, 20);
  }
  line(c, 280, 92, 280, 76, '#1a0e45', 4); circ(c, 280, 73, 4, '#ffd98a');
  for (const [wx, wy] of [[266, 232], [288, 232], [266, 262], [288, 262], [277, 292]]) {
    c.fillStyle = '#ffca6a'; c.fillRect(wx, wy, 9, 13);
  }

  // Side buildings
  c.fillStyle = '#2c1c5c'; c.fillRect(0, 128, 148, 212);
  poly(c, [[-6, 130], [154, 130], [128, 104], [20, 104]], '#1d1147');
  c.fillStyle = '#312064'; c.fillRect(416, 118, 144, 222);
  poly(c, [[410, 120], [566, 120], [540, 94], [436, 94]], '#20134e');
  const litWin = (x, y, lit) => {
    c.fillStyle = lit ? '#ffd071' : '#191038';
    rr(c, x, y, 20, 27, 3); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 2; c.stroke();
    line(c, x + 10, y, x + 10, y + 27, 'rgba(0,0,0,0.35)', 2);
  };
  litWin(22, 150, true); litWin(64, 150, false); litWin(106, 150, true);
  litWin(22, 196, false); litWin(106, 196, true);
  litWin(436, 140, true); litWin(510, 140, false);
  litWin(436, 182, false);
  litWin(478, 182, !alt.has('window')); // difference: this window goes dark
  litWin(520, 182, true);

  // Cat on the left roof (difference: it vanishes)
  if (!alt.has('cat')) {
    const cx = 74, cy = 96;
    ell(c, cx, cy, 15, 11, '#e8893a');
    circ(c, cx + 13, cy - 9, 9, '#f09a4a');
    poly(c, [[cx + 6, cy - 15], [cx + 9, cy - 24], [cx + 13, cy - 16]], '#e8893a');
    poly(c, [[cx + 14, cy - 16], [cx + 19, cy - 24], [cx + 21, cy - 14]], '#e8893a');
    c.beginPath(); c.arc(cx - 16, cy - 4, 11, Math.PI * 0.4, Math.PI * 1.5);
    c.strokeStyle = '#e8893a'; c.lineWidth = 5; c.stroke();
    circ(c, cx + 10, cy - 10, 1.8, '#26221f'); circ(c, cx + 17, cy - 10, 1.8, '#26221f');
    line(c, cx - 6, cy - 8, cx - 4, cy + 2, '#c46a24', 3); line(c, cx + 2, cy - 10, cx + 4, cy + 1, '#c46a24', 3);
  }

  // Lantern string across the top; the middle lantern is a difference.
  c.beginPath(); c.moveTo(-6, 34); c.quadraticCurveTo(280, 118, 566, 30);
  c.strokeStyle = 'rgba(20,12,40,0.9)'; c.lineWidth = 2.5; c.stroke();
  const stringCols = ['#ff5a4e', '#ffb84d', '#ff7ab0', '#ffd23e', '#ff5a4e', '#ffb84d', '#ff7ab0'];
  const sway = Math.sin(t * 1.6) * 2;
  for (let i = 0; i < 7; i++) {
    const tt = (i + 0.5) / 7;
    const x = (1 - tt) * (1 - tt) * -6 + 2 * (1 - tt) * tt * 280 + tt * tt * 566;
    const y = (1 - tt) * (1 - tt) * 34 + 2 * (1 - tt) * tt * 118 + tt * tt * 30;
    line(c, x, y, x + sway, y + 12, 'rgba(20,12,40,0.9)', 2);
    const isMid = i === 3;
    lantern(c, x + sway, y + 30, isMid ? 19 : 16,
      isMid && alt.has('lantern') ? '#2ee6c8' : stringCols[i]);
  }

  // Bunting between the stalls (difference: one flag is missing)
  bunting(c, 150, 150, 412, 150, 26,
    ['#ff5a4e', '#ffd23e', '#3ec6e0', '#ff7ab0', '#7ee06e'],
    alt.has('flag') ? 2 : -1, 9);

  // Ground: warm cobbled street
  c.fillStyle = grad(c, 330, 420, [[0, '#4a2c50'], [1, '#2c1838']]);
  c.fillRect(0, 330, W, 90);
  poly(c, [[205, 420], [355, 420], [318, 332], [242, 332]], 'rgba(255,190,110,0.16)');
  for (const [x, y, r] of seeded(46, 777, 8, W - 8, 340, 414)) {
    ell(c, x, y, r * 5, r * 2, 'rgba(255,220,170,0.10)');
  }

  // ---- Left stall: noodle stand ----
  line(c, 46, 240, 46, 378, '#5d3a1e', 7); line(c, 188, 240, 188, 378, '#5d3a1e', 7);
  // vendor behind the counter (difference: hat colour)
  circ(c, 117, 302, 17, '#f2b183');
  c.beginPath(); c.arc(117, 296, 18, Math.PI, Math.PI * 2);
  c.fillStyle = alt.has('hat') ? '#3fae5a' : '#8b4fd8'; c.fill();
  c.fillRect(96, 294, 42, 6);
  circ(c, 111, 303, 2, '#26221f'); circ(c, 123, 303, 2, '#26221f');
  c.beginPath(); c.arc(117, 308, 6, 0.15 * Math.PI, 0.85 * Math.PI);
  c.strokeStyle = '#8a4b2a'; c.lineWidth = 2; c.stroke();
  rr(c, 96, 318, 42, 26, 8); c.fillStyle = '#e8e3d5'; c.fill();
  awning(c, 26, 208, 182, 34, '#e63e4e', '#fff1d6');
  signBoard(c, 58, 250, 118, 30, alt.has('sign') ? 'SOUP!!' : 'NOODLE', '#7a2d16', '#ffe6ae');
  // counter + bowls + steam
  rr(c, 32, 340, 170, 44, 6); c.fillStyle = '#8a5a2b'; c.fill();
  c.fillStyle = '#6e451e'; c.fillRect(32, 340, 170, 10);
  for (const bx of [58, 104, 150]) {
    poly(c, [[bx - 15, 338], [bx + 15, 338], [bx + 9, 350], [bx - 9, 350]], '#fdf6e3');
    ell(c, bx, 338, 15, 4, '#f5a623');
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(bx - 5, 330); c.quadraticCurveTo(bx - 9, 320, bx - 4, 312);
    c.moveTo(bx + 5, 330); c.quadraticCurveTo(bx + 1, 320, bx + 6, 312);
    c.stroke();
  }
  lantern(c, 40, 272, 13, '#ff5a4e'); lantern(c, 196, 272, 13, '#ffd23e');

  // ---- Right stall: lantern shop ----
  line(c, 382, 252, 382, 378, '#5d3a1e', 7); line(c, 524, 252, 524, 378, '#5d3a1e', 7);
  circ(c, 453, 310, 16, '#c97e52');
  c.beginPath(); c.arc(453, 306, 17, Math.PI * 0.95, Math.PI * 2.05); c.fillStyle = '#241a20'; c.fill();
  circ(c, 453, 290, 8, '#241a20'); circ(c, 461, 286, 4, '#ff7ab0');
  circ(c, 447, 311, 2, '#26221f'); circ(c, 459, 311, 2, '#26221f');
  c.beginPath(); c.arc(453, 315, 5.5, 0.15 * Math.PI, 0.85 * Math.PI);
  c.strokeStyle = '#7a3c22'; c.lineWidth = 2; c.stroke();
  rr(c, 433, 324, 40, 24, 8); c.fillStyle = '#3ec6b8'; c.fill();
  awning(c, 362, 218, 182, 34, '#1f9e8f', '#eafff6');
  signBoard(c, 398, 258, 112, 26, 'LANTERNS', '#0f5a50', '#d8fff2');
  rr(c, 368, 346, 172, 40, 6); c.fillStyle = '#7c4f24'; c.fill();
  c.fillStyle = '#5f3c18'; c.fillRect(368, 346, 172, 9);
  const shopCols = ['#ff5a4e', '#ffd23e', '#ff7ab0', '#7ee06e', '#3ec6e0'];
  shopCols.forEach((col, i) => lantern(c, 392 + i * 31, 366, 10, col, false));
  lantern(c, 376, 282, 13, '#ff7ab0'); lantern(c, 532, 282, 13, '#ffb84d');

  // ---- Street life ----
  person(c, 252, 402, 1.0, '#f2b183', '#3e7be0', '#2c3550', '#241a20');
  person(c, 316, 406, 0.72, '#8a5a3a', '#ffd23e', '#e63e4e', '#14102e');
  // child's balloon
  line(c, 330, 366, 348, 322, 'rgba(255,255,255,0.8)', 1.6);
  ell(c, 350, 304, 15, 18, '#ff5a7a');
  ell(c, 344, 296, 5, 8, 'rgba(255,255,255,0.5)');
  poly(c, [[346, 321], [354, 321], [350, 328]], '#d63a5c');
  // crates + plant pots
  rr(c, 212, 372, 34, 30, 4); c.fillStyle = '#9a6a33'; c.fill();
  line(c, 212, 387, 246, 387, '#6e451e', 3); line(c, 229, 372, 229, 402, '#6e451e', 3);
  for (const px of [16, 540]) {
    poly(c, [[px - 13, 384], [px + 13, 384], [px + 9, 406], [px - 9, 406]], '#b5542c');
    for (let i = -2; i <= 2; i++) line(c, px, 386, px + i * 8, 362 - Math.abs(i) * -3, '#3fae5a', 4);
    circ(c, px - 9, 368, 5, '#ff7ab0'); circ(c, px + 10, 364, 5, '#ffd23e');
  }
}

// =====================================================================
// LEVEL 2 — Harbor Dawn (10 differences)
// =====================================================================
function drawHarbor(c, alt, t) {
  c.fillStyle = grad(c, 0, 270, [[0, '#7ec8e8'], [0.55, '#cdeef5'], [0.85, '#ffe3b3'], [1, '#ffd9a0']]);
  c.fillStyle = grad(c, 0, 270, [[0, '#6fbde6'], [0.55, '#bfe8f2'], [0.85, '#ffe3b3'], [1, '#ffd9a0']]);
  c.fillRect(0, 0, W, 272);

  // Sun (difference: rays disappear and it shrinks a little)
  const sx = 104, sy = 86;
  const sg = c.createRadialGradient(sx, sy, 6, sx, sy, 84);
  sg.addColorStop(0, 'rgba(255,214,110,0.75)'); sg.addColorStop(1, 'rgba(255,214,110,0)');
  c.fillStyle = sg; c.beginPath(); c.arc(sx, sy, 84, 0, Math.PI * 2); c.fill();
  if (!alt.has('sun')) {
    c.strokeStyle = '#ffb84d'; c.lineWidth = 5; c.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      line(c, sx + Math.cos(a) * 40, sy + Math.sin(a) * 40, sx + Math.cos(a) * 54, sy + Math.sin(a) * 54, '#ffb84d', 5);
    }
  }
  circ(c, sx, sy, alt.has('sun') ? 27 : 33, '#ffd23e');
  circ(c, sx - 10, sy - 4, 3.4, '#a8641c'); circ(c, sx + 10, sy - 4, 3.4, '#a8641c');
  c.beginPath(); c.arc(sx, sy + 3, 11, 0.15 * Math.PI, 0.85 * Math.PI);
  c.strokeStyle = '#a8641c'; c.lineWidth = 3; c.stroke();
  ell(c, sx - 18, sy + 6, 6, 4, 'rgba(255,130,90,0.6)');
  ell(c, sx + 18, sy + 6, 6, 4, 'rgba(255,130,90,0.6)');

  cloud(c, 250, 58, 0.9, 'rgba(255,255,255,0.95)');
  cloud(c, 392, 96, 0.7, 'rgba(255,255,255,0.9)');
  cloud(c, 66, 168, 0.62, 'rgba(255,246,230,0.9)');

  // Seagulls (difference: one gull is gone)
  const gull = (x, y, s) => {
    c.beginPath();
    c.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95);
    c.arc(x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85);
    c.strokeStyle = '#33506e'; c.lineWidth = 2.6 * s; c.stroke();
  };
  gull(196, 116, 1); gull(300, 140, 0.8);
  if (!alt.has('gull')) gull(356, 72, 1.1);
  gull(452, 52, 0.75);

  // Far headland + lighthouse
  poly(c, [[398, 272], [560, 272], [560, 196], [492, 210], [438, 238]], '#5e8f6e');
  poly(c, [[438, 238], [492, 210], [560, 196], [560, 224], [480, 238]], '#6fa37e');
  const lx = 500;
  poly(c, [[lx - 17, 216], [lx + 17, 216], [lx + 12, 128], [lx - 12, 128]], '#fdf6e3');
  c.save();
  c.beginPath(); c.moveTo(lx - 17, 216); c.lineTo(lx + 17, 216); c.lineTo(lx + 12, 128); c.lineTo(lx - 12, 128); c.closePath(); c.clip();
  c.fillStyle = '#e63e4e';
  c.fillRect(lx - 18, 196, 36, 17); c.fillRect(lx - 18, 162, 36, 17); c.fillRect(lx - 18, 128, 36, 13);
  c.restore();
  rr(c, lx - 13, 104, 26, 26, 4); c.fillStyle = '#33506e'; c.fill();
  circ(c, lx, 117, 8, alt.has('beacon') ? '#5a6a7a' : '#ffe98a'); // difference: beacon off
  if (!alt.has('beacon')) {
    poly(c, [[lx - 6, 112], [lx - 118, 84], [lx - 112, 132], [lx - 6, 124]], 'rgba(255,233,138,0.30)');
  }
  poly(c, [[lx - 16, 104], [lx + 16, 104], [lx, 84]], '#e63e4e');
  rr(c, lx - 6, 188, 12, 20, 5); c.fillStyle = '#33506e'; c.fill();

  // Shore houses, left
  const house = (x, y, w, h, wall, roof) => {
    c.fillStyle = wall; c.fillRect(x, y, w, h);
    poly(c, [[x - 6, y], [x + w + 6, y], [x + w / 2, y - 26]], roof);
    c.fillStyle = '#ffe9a8'; c.fillRect(x + 8, y + 12, 13, 15); c.fillRect(x + w - 21, y + 12, 13, 15);
    c.fillStyle = '#6e451e'; c.fillRect(x + w / 2 - 8, y + h - 28, 16, 28);
  };
  house(18, 196, 74, 70, '#fdf0d5', '#c2503e');
  house(102, 214, 62, 54, '#d9ecf7', '#33506e');

  // Sea
  c.fillStyle = grad(c, 266, 420, [[0, '#2e9ec4'], [0.5, '#1f7fae'], [1, '#155e8a']]);
  c.fillRect(0, 266, W, 154);
  for (const [x, y, r] of seeded(60, 4242, 6, W - 6, 276, 410)) {
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 2;
    c.beginPath(); c.arc(x, y, r * 4, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
  }
  // sun glitter path
  for (const [x, y, r] of seeded(26, 99, 58, 150, 272, 392)) {
    ell(c, x, y, r * 6, 2, 'rgba(255,220,130,0.5)');
  }

  // ---- Big sailboat, centre ----
  const bob = Math.sin(t * 1.3) * 2.5;
  const bx = 258, by = 300 + bob;
  line(c, bx, by - 178, bx, by - 6, '#6e451e', 6);
  // main sail (difference: cream sail gains teal stripes)
  poly(c, [[bx + 6, by - 172], [bx + 6, by - 34], [bx + 86, by - 34]], '#fff8e8');
  if (alt.has('sail')) {
    c.save();
    c.beginPath(); c.moveTo(bx + 6, by - 172); c.lineTo(bx + 6, by - 34); c.lineTo(bx + 86, by - 34); c.closePath(); c.clip();
    c.fillStyle = '#1f9e8f';
    for (let i = 0; i < 4; i++) c.fillRect(bx, by - 150 + i * 32, 96, 14);
    c.restore();
  }
  c.strokeStyle = 'rgba(120,90,50,0.5)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(bx + 6, by - 172); c.lineTo(bx + 6, by - 34); c.lineTo(bx + 86, by - 34); c.closePath(); c.stroke();
  poly(c, [[bx - 6, by - 158], [bx - 6, by - 34], [bx - 64, by - 34]], '#ffd9d2');
  c.beginPath(); c.moveTo(bx - 6, by - 158); c.lineTo(bx - 6, by - 34); c.lineTo(bx - 64, by - 34); c.closePath(); c.stroke();
  // pennant (difference: red becomes blue)
  poly(c, [[bx, by - 182], [bx + 34, by - 174], [bx, by - 165]], alt.has('pennant') ? '#2e6be6' : '#e63e4e');
  // hull + portholes (difference: middle porthole goes dark)
  poly(c, [[bx - 88, by - 30], [bx + 96, by - 30], [bx + 72, by + 14], [bx - 58, by + 14]], '#a84a32');
  c.fillStyle = '#7c3320'; c.fillRect(bx - 88, by - 34, 184, 9);
  [-48, 0, 48].forEach((dx, i) => {
    circ(c, bx + dx, by - 8, 9, '#fdf6e3');
    circ(c, bx + dx, by - 8, 6.5, i === 1 && alt.has('porthole') ? '#274b63' : '#ffd071');
  });
  person(c, bx - 34, by - 26, 0.62, '#f2b183', '#ffd23e', '#33506e', '#241a20');
  ell(c, bx + 4, by + 22, 96, 7, 'rgba(255,255,255,0.35)');

  // Small fishing boat, right
  const fx = 438, fy = 322 + Math.sin(t * 1.3 + 2) * 2;
  poly(c, [[fx - 52, fy], [fx + 56, fy], [fx + 38, fy + 24], [fx - 34, fy + 24]], '#2e7d6e');
  c.fillStyle = '#1f5a4e'; c.fillRect(fx - 52, fy - 5, 108, 8);
  line(c, fx - 6, fy - 4, fx - 6, fy - 58, '#6e451e', 5);
  poly(c, [[fx - 2, fy - 56], [fx - 2, fy - 10], [fx + 38, fy - 10]], '#eaf6ff');
  person(c, fx - 28, fy - 2, 0.55, '#8a5a3a', '#e63e4e', '#2c3550', '#14102e');
  ell(c, fx, fy + 32, 58, 5, 'rgba(255,255,255,0.3)');

  // Buoy (difference: orange becomes purple)
  const ux = 186, uy = 352 + Math.sin(t * 1.8) * 3;
  poly(c, [[ux - 16, uy + 12], [ux + 16, uy + 12], [ux + 9, uy - 16], [ux - 9, uy - 16]],
    alt.has('buoy') ? '#8b4fd8' : '#ff7a2e');
  c.fillStyle = '#fff'; c.fillRect(ux - 13, uy - 4, 26, 8);
  circ(c, ux, uy - 22, 6, '#ffd23e');
  ell(c, ux, uy + 18, 26, 4, 'rgba(255,255,255,0.4)');

  // ---- Foreground dock ----
  c.fillStyle = '#8a5a2b'; c.fillRect(0, 386, W, 34);
  c.fillStyle = '#a06a35'; c.fillRect(0, 386, W, 8);
  for (let x = 24; x < W; x += 56) line(c, x, 388, x, 420, 'rgba(80,48,16,0.6)', 3);
  for (const px of [36, 524]) { c.fillStyle = '#6e451e'; c.fillRect(px, 362, 13, 34); }

  // Crates (difference: the top crate is gone)
  const crate = (x, y, s) => {
    rr(c, x, y, s, s, 4); c.fillStyle = '#c08a45'; c.fill();
    c.strokeStyle = '#8a5a2b'; c.lineWidth = 3; c.stroke();
    line(c, x, y, x + s, y + s, 'rgba(138,90,43,0.7)', 3);
    line(c, x + s, y, x, y + s, 'rgba(138,90,43,0.7)', 3);
  };
  crate(52, 350, 38); crate(94, 350, 38);
  if (!alt.has('crate')) crate(73, 314, 38);
  // barrels
  for (const bxp of [152, 182]) {
    rr(c, bxp, 348, 26, 40, 9); c.fillStyle = '#7c4f24'; c.fill();
    c.fillStyle = '#5a6a7a'; c.fillRect(bxp, 358, 26, 5); c.fillRect(bxp, 374, 26, 5);
  }
  // Fish-market sign on a post (difference: FISH becomes CRAB)
  line(c, 486, 388, 486, 330, '#5d3a1e', 7);
  signBoard(c, 440, 300, 94, 34, alt.has('fishsign') ? 'CRAB' : 'FISH', '#fdf6e3', '#155e8a');
  poly(c, [[452, 317], [466, 308], [466, 326]], '#ff7a2e'); circ(c, 458, 315, 2, '#fff');
  // Anchor leaning on the dock (difference: it disappears)
  if (!alt.has('anchor')) {
    const ax = 392, ay = 372;
    c.strokeStyle = '#3c4a5a'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.arc(ax, ay - 26, 8, 0, Math.PI * 2); c.stroke();
    line(c, ax, ay - 18, ax, ay + 16, '#3c4a5a', 6);
    line(c, ax - 15, ay - 8, ax + 15, ay - 8, '#3c4a5a', 6);
    c.beginPath(); c.arc(ax, ay - 2, 19, Math.PI * 0.15, Math.PI * 0.85); c.stroke();
    poly(c, [[ax - 24, ay + 6], [ax - 12, ay + 4], [ax - 18, ay + 16]], '#3c4a5a');
    poly(c, [[ax + 24, ay + 6], [ax + 12, ay + 4], [ax + 18, ay + 16]], '#3c4a5a');
  }
  // coiled rope
  c.strokeStyle = '#d9b878'; c.lineWidth = 5;
  c.beginPath(); c.ellipse(306, 402, 26, 9, 0, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.ellipse(306, 400, 17, 6, 0, 0, Math.PI * 2); c.stroke();
  person(c, 246, 414, 0.78, '#c97e52', '#3ec6b8', '#f2e3c8', '#241a20');
}

// =====================================================================
// LEVEL 3 — Garden Festival (12 differences)
// =====================================================================
function drawGarden(c, alt, t) {
  c.fillStyle = grad(c, 0, 300, [[0, '#5db9ec'], [0.6, '#a8e0f7'], [1, '#dff6e8']]);
  c.fillRect(0, 0, W, H);

  // Rainbow (difference: the green band is missing)
  const bands = ['#ff5a4e', '#ff9a2e', '#ffd23e', '#5ec95e', '#3e9be0', '#8b4fd8'];
  bands.forEach((col, i) => {
    if (i === 3 && alt.has('rainbow')) return;
    c.beginPath();
    c.arc(280, 318, 252 - i * 13, Math.PI * 1.04, Math.PI * 1.96);
    c.strokeStyle = col; c.lineWidth = 12; c.globalAlpha = 0.8; c.stroke(); c.globalAlpha = 1;
  });
  cloud(c, 52, 300, 1.0, 'rgba(255,255,255,0.95)');
  cloud(c, 508, 300, 1.0, 'rgba(255,255,255,0.95)');

  // Sun (difference: it puts on sunglasses)
  const sx = 76, sy = 66;
  const sg = c.createRadialGradient(sx, sy, 6, sx, sy, 76);
  sg.addColorStop(0, 'rgba(255,220,110,0.8)'); sg.addColorStop(1, 'rgba(255,220,110,0)');
  c.fillStyle = sg; c.beginPath(); c.arc(sx, sy, 76, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#ffb84d'; c.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.4;
    line(c, sx + Math.cos(a) * 38, sy + Math.sin(a) * 38, sx + Math.cos(a) * 50, sy + Math.sin(a) * 50, '#ffb84d', 5);
  }
  circ(c, sx, sy, 31, '#ffd23e');
  if (alt.has('sunglasses')) {
    rr(c, sx - 24, sy - 10, 20, 14, 5); c.fillStyle = '#22252e'; c.fill();
    rr(c, sx + 4, sy - 10, 20, 14, 5); c.fill();
    line(c, sx - 4, sy - 5, sx + 4, sy - 5, '#22252e', 4);
  } else {
    circ(c, sx - 10, sy - 4, 3.4, '#a8641c'); circ(c, sx + 10, sy - 4, 3.4, '#a8641c');
  }
  c.beginPath(); c.arc(sx, sy + 4, 11, 0.15 * Math.PI, 0.85 * Math.PI);
  c.strokeStyle = '#a8641c'; c.lineWidth = 3; c.stroke();
  ell(c, sx - 18, sy + 7, 6, 4, 'rgba(255,130,90,0.6)');
  ell(c, sx + 18, sy + 7, 6, 4, 'rgba(255,130,90,0.6)');

  cloud(c, 238, 52, 0.8, 'rgba(255,255,255,0.95)');
  cloud(c, 452, 44, 0.66, 'rgba(255,255,255,0.92)');

  // Kite (difference: red kite turns blue)
  const kx = 448 + Math.sin(t * 1.4) * 4, ky = 104 + Math.cos(t * 1.1) * 4;
  line(c, kx, ky + 26, 392, 300, 'rgba(60,60,80,0.55)', 1.6);
  poly(c, [[kx, ky - 30], [kx + 24, ky], [kx, ky + 34], [kx - 24, ky]], alt.has('kite') ? '#2e6be6' : '#e63e4e');
  poly(c, [[kx, ky - 30], [kx + 24, ky], [kx, ky]], 'rgba(255,255,255,0.35)');
  line(c, kx - 24, ky, kx + 24, ky, 'rgba(0,0,0,0.25)', 2);
  for (let i = 1; i <= 3; i++) {
    const tx = kx - i * 7, ty = ky + 34 + i * 15;
    poly(c, [[tx - 7, ty], [tx, ty - 5], [tx, ty + 5]], '#ffd23e');
    poly(c, [[tx + 7, ty], [tx, ty - 5], [tx, ty + 5]], '#ff7ab0');
  }

  // Hills + lawn
  ell(c, 90, 356, 260, 92, '#7ed07e');
  ell(c, 480, 362, 280, 98, '#6cc46e');
  c.fillStyle = grad(c, 300, 420, [[0, '#5cb85e'], [1, '#3f9e4d']]);
  c.fillRect(0, 322, W, 98);
  for (const [x, y, r] of seeded(70, 31337, 6, W - 6, 332, 414)) {
    line(c, x, y, x - 2, y - r * 4, 'rgba(30,110,45,0.55)', 2);
    line(c, x + 3, y, x + 5, y - r * 3.4, 'rgba(30,110,45,0.45)', 2);
  }

  // Big apple tree, left (difference: one apple turns gold)
  c.fillStyle = '#7c4f24';
  poly(c, [[104, 330], [128, 330], [122, 238], [110, 238]], '#7c4f24');
  line(c, 116, 252, 76, 208, '#7c4f24', 11);
  line(c, 118, 246, 160, 202, '#7c4f24', 10);
  const canopy = (x, y, r, col) => circ(c, x, y, r, col);
  canopy(116, 168, 62, '#2e8f47'); canopy(66, 196, 42, '#35a355'); canopy(168, 194, 44, '#35a355');
  canopy(92, 140, 40, '#3cb25e'); canopy(146, 138, 38, '#3cb25e');
  const apples = [[78, 168], [116, 128], [152, 162], [96, 206], [140, 204], [66, 196], [172, 190]];
  apples.forEach(([ax, ay], i) => {
    circ(c, ax, ay, 8, i === 1 && alt.has('apple') ? '#ffd23e' : '#e63e4e');
    ell(c, ax + 4, ay - 8, 5, 3, '#2e8f47');
    ell(c, ax - 3, ay - 3, 2.6, 3.6, 'rgba(255,255,255,0.55)');
  });

  // Round tree, right, with a bird (difference: bird flies away)
  poly(c, [[486, 332], [506, 332], [501, 256], [491, 256]], '#7c4f24');
  canopy(496, 212, 52, '#2e8f47'); canopy(458, 236, 34, '#35a355'); canopy(532, 234, 34, '#35a355');
  for (const [fx, fy] of [[470, 200], [516, 188], [500, 232], [540, 220]]) circ(c, fx, fy, 5, '#ff9ecb');
  if (!alt.has('bird')) {
    const bx2 = 452, by2 = 196;
    ell(c, bx2, by2, 13, 9, '#3e9be0');
    circ(c, bx2 + 11, by2 - 7, 7.5, '#3e9be0');
    poly(c, [[bx2 + 17, by2 - 8], [bx2 + 26, by2 - 5], [bx2 + 17, by2 - 2]], '#ff9a2e');
    circ(c, bx2 + 13, by2 - 9, 1.8, '#14202e');
    ell(c, bx2 - 2, by2 - 1, 8, 5, '#2e7cc4');
    poly(c, [[bx2 - 12, by2], [bx2 - 24, by2 - 7], [bx2 - 22, by2 + 4]], '#2e7cc4');
    ell(c, bx2 + 6, by2 + 3, 6, 4.5, '#dff2ff');
  }

  // Bunting between the trees (difference: one flag missing)
  bunting(c, 168, 176, 448, 182, 30,
    ['#ff5a4e', '#ffd23e', '#3ec6e0', '#ff7ab0', '#7ee06e', '#ff9a2e'],
    alt.has('bunting') ? 4 : -1, 11);

  // Butterfly (difference: it is gone)
  if (!alt.has('butterfly')) {
    const fx2 = 348 + Math.sin(t * 2.2) * 5, fy2 = 216 + Math.cos(t * 2.8) * 4;
    ell(c, fx2 - 11, fy2 - 6, 12, 8, '#b06ee0'); ell(c, fx2 + 11, fy2 - 6, 12, 8, '#b06ee0');
    ell(c, fx2 - 9, fy2 + 7, 9, 6, '#8b4fd8'); ell(c, fx2 + 9, fy2 + 7, 9, 6, '#8b4fd8');
    circ(c, fx2 - 12, fy2 - 7, 3, '#ffd23e'); circ(c, fx2 + 12, fy2 - 7, 3, '#ffd23e');
    ell(c, fx2, fy2, 3.4, 11, '#33244d');
    line(c, fx2, fy2 - 10, fx2 - 7, fy2 - 19, '#33244d', 2);
    line(c, fx2, fy2 - 10, fx2 + 7, fy2 - 19, '#33244d', 2);
  }

  // Fountain, centre (difference: the top jet stops)
  ell(c, 280, 356, 74, 17, '#9fb6c4');
  ell(c, 280, 350, 74, 17, '#c7dbe6');
  ell(c, 280, 350, 62, 13, '#4db8e8');
  c.fillStyle = '#aebfcc'; c.fillRect(270, 306, 20, 44);
  ell(c, 280, 306, 34, 9, '#c7dbe6');
  ell(c, 280, 304, 27, 7, '#4db8e8');
  c.fillStyle = '#aebfcc'; c.fillRect(275, 282, 10, 24);
  circ(c, 280, 278, 8, '#c7dbe6');
  c.strokeStyle = 'rgba(140,220,255,0.9)'; c.lineWidth = 3; c.lineCap = 'round';
  if (!alt.has('fountain')) {
    for (const dx of [-16, -8, 0, 8, 16]) {
      c.beginPath(); c.moveTo(280, 272);
      c.quadraticCurveTo(280 + dx * 1.6, 244, 280 + dx * 2.1, 300); c.stroke();
    }
  }
  for (const sgn of [-1, 1]) {
    c.beginPath(); c.moveTo(280 + sgn * 30, 306);
    c.quadraticCurveTo(280 + sgn * 52, 322, 280 + sgn * 56, 348); c.stroke();
  }
  for (const [x, y] of [[238, 348], [322, 348], [262, 356], [300, 356]]) circ(c, x, y, 3, 'rgba(255,255,255,0.85)');

  // Picnic blanket, left (difference: checks become stripes)
  c.save();
  poly(c, [[36, 402], [168, 402], [150, 362], [54, 362]], '#e63e4e');
  c.beginPath(); c.moveTo(36, 402); c.lineTo(168, 402); c.lineTo(150, 362); c.lineTo(54, 362); c.closePath(); c.clip();
  c.fillStyle = 'rgba(255,255,255,0.85)';
  if (alt.has('blanket')) {
    for (let i = 0; i < 5; i++) c.fillRect(30, 364 + i * 9, 150, 4.5);
  } else {
    for (let i = 0; i < 6; i++) c.fillRect(44 + i * 22, 358, 10, 48);
    for (let i = 0; i < 3; i++) c.fillRect(30, 368 + i * 14, 150, 6);
  }
  c.restore();
  // picnic basket + cake (difference: the cherry on top is missing)
  rr(c, 66, 368, 34, 22, 5); c.fillStyle = '#c08a45'; c.fill();
  c.beginPath(); c.arc(83, 370, 15, Math.PI, Math.PI * 2);
  c.strokeStyle = '#8a5a2b'; c.lineWidth = 4; c.stroke();
  ell(c, 128, 384, 21, 6, '#fdf6e3');
  rr(c, 112, 366, 32, 17, 4); c.fillStyle = '#ff9ecb'; c.fill();
  c.fillStyle = '#fff'; c.fillRect(112, 366, 32, 6);
  if (!alt.has('cherry')) { circ(c, 128, 361, 6, '#c2183f'); line(c, 128, 356, 134, 348, '#2e8f47', 2); }

  // Dog, right (difference: its spot disappears)
  const dx = 418, dy = 384;
  ell(c, dx, dy - 18, 30, 17, '#f2e3c8');
  if (!alt.has('dogspot')) ell(c, dx - 8, dy - 24, 12, 9, '#a8641c');
  circ(c, dx + 32, dy - 32, 15, '#f2e3c8');
  ell(c, dx + 26, dy - 44, 7, 12, '#a8641c');
  ell(c, dx + 44, dy - 26, 9, 6.5, '#f7ecd8');
  circ(c, dx + 52, dy - 28, 3.6, '#26221f');
  circ(c, dx + 36, dy - 36, 2.6, '#26221f');
  ell(c, dx + 46, dy - 18, 4, 6, '#ff8fa8');
  line(c, dx - 28, dy - 26, dx - 44, dy - 44, '#f2e3c8', 7);
  for (const lx2 of [-18, -6, 14, 24]) line(c, dx + lx2, dy - 6, dx + lx2, dy + 12, '#e8d5b5', 8);
  c.strokeStyle = '#e63e4e'; c.lineWidth = 6;
  c.beginPath(); c.arc(dx + 26, dy - 26, 13, Math.PI * 0.2, Math.PI * 0.95); c.stroke();

  // Flower bed, bottom right (difference: pink tulips turn yellow)
  const tulip = (x, y, col) => {
    line(c, x, y, x, y - 20, '#2e8f47', 3.4);
    poly(c, [[x - 7, y - 34], [x - 2, y - 24], [x, y - 36], [x + 3, y - 24], [x + 7, y - 34], [x + 6, y - 18], [x - 6, y - 18]], col);
  };
  const bedCols = ['#ff5a7a', '#ff9ecb', '#ff5a7a', '#ff9ecb', '#ff5a7a'];
  bedCols.forEach((col, i) => tulip(492 + i * 15, 412, alt.has('tulips') ? '#ffd23e' : col));
  tulip(38, 416, '#b06ee0'); tulip(56, 418, '#ff9a2e');
  for (const [x, y] of seeded(16, 555, 180, 380, 372, 414)) circ(c, x, y, 3, '#fff3f8');

  // Festival-goers
  person(c, 214, 410, 0.86, '#8a5a3a', '#ff7ab0', '#fdf6e3', '#14102e');
  person(c, 392, 316, 0.66, '#f2b183', '#3e7be0', '#2c3550', '#5d3a1e');
}

export const SCENES = [
  {
    name: 'Night Market', time: 120, draw: drawNightMarket,
    diffs: [
      { id: 'moon', x: 482, y: 60, r: 40, label: 'The full moon became a crescent' },
      { id: 'lantern', x: 280, y: 105, r: 34, label: 'The middle lantern turned teal' },
      { id: 'cat', x: 76, y: 92, r: 36, label: 'The rooftop cat vanished' },
      { id: 'flag', x: 223, y: 180, r: 32, label: 'A bunting flag is missing' },
      { id: 'window', x: 488, y: 196, r: 32, label: 'A lit window went dark' },
      { id: 'sign', x: 117, y: 265, r: 38, label: 'The sign now says SOUP!!' },
      { id: 'hat', x: 117, y: 296, r: 27, label: "The vendor's hat turned green" },
    ],
  },
  {
    name: 'Harbor Dawn', time: 150, draw: drawHarbor,
    diffs: [
      { id: 'sun', x: 104, y: 86, r: 58, label: 'The sun lost its rays' },
      { id: 'gull', x: 356, y: 72, r: 34, label: 'A seagull flew away' },
      { id: 'beacon', x: 488, y: 112, r: 46, label: 'The lighthouse beacon went out' },
      { id: 'pennant', x: 272, y: 124, r: 32, label: 'The pennant turned blue' },
      { id: 'sail', x: 300, y: 210, r: 52, label: 'The sail gained teal stripes' },
      { id: 'porthole', x: 258, y: 292, r: 30, label: 'A porthole went dark' },
      { id: 'buoy', x: 186, y: 344, r: 34, label: 'The buoy turned purple' },
      { id: 'crate', x: 92, y: 330, r: 36, label: 'The top crate is gone' },
      { id: 'fishsign', x: 487, y: 317, r: 42, label: 'The sign now says CRAB' },
      { id: 'anchor', x: 392, y: 368, r: 36, label: 'The anchor disappeared' },
    ],
  },
  {
    name: 'Garden Festival', time: 180, draw: drawGarden,
    diffs: [
      { id: 'sunglasses', x: 76, y: 66, r: 46, label: 'The sun put on sunglasses' },
      { id: 'rainbow', x: 280, y: 105, r: 48, label: 'The rainbow lost its green band' },
      { id: 'kite', x: 448, y: 104, r: 44, label: 'The kite turned blue' },
      { id: 'apple', x: 116, y: 128, r: 30, label: 'One apple turned gold' },
      { id: 'bunting', x: 283, y: 214, r: 34, label: 'A bunting flag is missing' },
      { id: 'bird', x: 452, y: 194, r: 36, label: 'The blue bird flew away' },
      { id: 'butterfly', x: 348, y: 216, r: 34, label: 'The butterfly is gone' },
      { id: 'fountain', x: 280, y: 268, r: 42, label: 'The fountain jet stopped' },
      { id: 'blanket', x: 92, y: 386, r: 40, label: 'The blanket pattern changed' },
      { id: 'cherry', x: 128, y: 364, r: 30, label: 'The cherry on the cake is missing' },
      { id: 'dogspot', x: 410, y: 360, r: 38, label: "The dog's spot disappeared" },
      { id: 'tulips', x: 522, y: 388, r: 42, label: 'The tulips turned yellow' },
    ],
  },
];

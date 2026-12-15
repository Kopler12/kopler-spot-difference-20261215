// Panel rendering: the scene itself, plus found-markers, the hint ring,
// wrong-click crosses and celebration particles drawn on top.
import { W, H } from './scenes.js';

function marker(c, d, t) {
  const r = Math.min(d.r * 0.78, 34) + Math.sin(t * 4) * 2.2;
  // soft halo
  const g = c.createRadialGradient(d.x, d.y, r * 0.4, d.x, d.y, r * 1.7);
  g.addColorStop(0, 'rgba(80,255,170,0.16)');
  g.addColorStop(1, 'rgba(80,255,170,0)');
  c.fillStyle = g;
  c.beginPath(); c.arc(d.x, d.y, r * 1.7, 0, Math.PI * 2); c.fill();
  // double ring: white under, green over — readable on any background
  c.beginPath(); c.arc(d.x, d.y, r, 0, Math.PI * 2);
  c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 7; c.stroke();
  c.beginPath(); c.arc(d.x, d.y, r, 0, Math.PI * 2);
  c.strokeStyle = '#17c964'; c.lineWidth = 4; c.stroke();
  // check badge at the ring's top-right
  const bx = d.x + r * 0.72, by = d.y - r * 0.72;
  c.beginPath(); c.arc(bx, by, 11, 0, Math.PI * 2);
  c.fillStyle = '#17c964'; c.fill();
  c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke();
  c.beginPath();
  c.moveTo(bx - 5, by); c.lineTo(bx - 1.5, by + 4); c.lineTo(bx + 5.5, by - 4.5);
  c.strokeStyle = '#fff'; c.lineWidth = 3; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
}

function hintRing(c, d, t) {
  const r = Math.min(d.r * 0.9, 38) + Math.sin(t * 7) * 5;
  c.save();
  c.setLineDash([10, 8]);
  c.lineDashOffset = -t * 46;
  c.beginPath(); c.arc(d.x, d.y, r, 0, Math.PI * 2);
  c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 8; c.stroke();
  c.beginPath(); c.arc(d.x, d.y, r, 0, Math.PI * 2);
  c.strokeStyle = '#ffb400'; c.lineWidth = 4.5; c.stroke();
  c.restore();
  // little sparkle star above the ring
  const sx = d.x, sy = d.y - r - 12;
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + t * 2;
    const rad = i % 2 ? 4.5 : 11;
    const px = sx + Math.cos(a) * rad, py = sy + Math.sin(a) * rad;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath(); c.fillStyle = '#ffd23e'; c.fill();
  c.strokeStyle = '#a8641c'; c.lineWidth = 1.6; c.stroke();
}

function wrongCross(c, m) {
  const a = Math.max(0, Math.min(1, m.life / 0.45));
  c.save();
  c.globalAlpha = a;
  c.strokeStyle = '#fff'; c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath();
  c.moveTo(m.x - 13, m.y - 13); c.lineTo(m.x + 13, m.y + 13);
  c.moveTo(m.x + 13, m.y - 13); c.lineTo(m.x - 13, m.y + 13);
  c.stroke();
  c.strokeStyle = '#e63e4e'; c.lineWidth = 5.5;
  c.beginPath();
  c.moveTo(m.x - 13, m.y - 13); c.lineTo(m.x + 13, m.y + 13);
  c.moveTo(m.x + 13, m.y - 13); c.lineTo(m.x - 13, m.y + 13);
  c.stroke();
  c.restore();
}

export function burst(particles, side, x, y) {
  const colors = ['#5cf2ae', '#ffd23e', '#ff7ab0', '#3ec6e0', '#ffffff'];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + Math.random() * 0.4;
    const sp = 55 + Math.random() * 130;
    particles.push({
      side, x, y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 46,
      life: 0.85 + Math.random() * 0.4, max: 1.2,
      r: 2.4 + Math.random() * 3.4,
      color: colors[i % colors.length],
    });
  }
}

export function stepParticles(particles, dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    if (p.life <= 0) { particles.splice(i, 1); continue; }
    p.vy += 260 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
}

/**
 * Draw one panel.
 * opts: { altered:Set, found:Set, hintId, t, shake, particles, wrong:[], side }
 */
export function drawPanel(canvas, scene, opts) {
  const c = canvas.getContext('2d');
  c.save();
  c.clearRect(0, 0, W, H);
  if (opts.shake > 0) {
    const s = opts.shake * 9;
    c.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  scene.draw(c, opts.altered, opts.t);
  for (const d of scene.diffs) {
    if (opts.found.has(d.id)) marker(c, d, opts.t);
  }
  if (opts.hintId) {
    const d = scene.diffs.find((x) => x.id === opts.hintId);
    if (d && !opts.found.has(d.id)) hintRing(c, d, opts.t);
  }
  for (const m of opts.wrong) if (m.side === opts.side) wrongCross(c, m);
  for (const p of opts.particles) {
    if (p.side !== opts.side) continue;
    c.save();
    c.globalAlpha = Math.max(0, Math.min(1, p.life / p.max));
    c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    c.fillStyle = p.color; c.fill();
    c.restore();
  }
  c.restore();
}

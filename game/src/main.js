// Bootstrap: wires the Game rules to the DOM, the two canvases and the clock.
// Also implements the deterministic ?shot= modes used for screenshots:
//   ?shot=cover   level 1 mid-hunt, three differences already marked
//   ?shot=play    level 1 with four marked and a hint ring showing
//   ?shot=level2  the harbor, five of ten marked
//   ?shot=win     garden festival fully solved, star overlay up
import { Game } from './game.js';
import { W, H } from './scenes.js';
import { drawPanel, burst, stepParticles } from './render.js';
import { sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const leftCanvas = $('leftCanvas');
const rightCanvas = $('rightCanvas');
const game = new Game();
const particles = [];
const wrongMarks = [];
const shake = { left: 0, right: 0 };
let toastTimer = 0;
let lastWholeSecond = -1;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const shotMode = ['cover', 'play', 'level2', 'win'].includes(shot);

function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function toast(msg, ms = 2200) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  toastTimer = ms / 1000;
}

function refreshHud() {
  $('levelLabel').textContent = `${game.levelIndex + 1} · ${game.scene.name}`;
  $('counter').textContent = `${game.foundCount} of ${game.total} found`;
  $('remaining').textContent = game.remaining === 1
    ? '1 remaining — almost there!'
    : `${game.remaining} remaining`;
  $('score').textContent = game.score.toLocaleString('en-US');
  $('combo').textContent = game.combo >= 2 ? `🔥 combo ×${game.combo}` : '';
  const timer = $('timer');
  timer.textContent = fmtTime(game.timeLeft);
  const low = game.timeLeft <= 15 && game.phase === 'playing';
  timer.classList.toggle('low', low);
  const fill = $('timeFill');
  fill.style.width = `${(game.timeLeft / game.scene.time) * 100}%`;
  fill.classList.toggle('low', low);
  $('hintCount').textContent = `×${game.hintsLeft}`;
  $('hintBtn').disabled = game.hintsLeft <= 0 || game.phase !== 'playing';
  $('pauseBtn').textContent = game.phase === 'paused' ? '▶ Resume' : '⏸ Pause';
  $('progressDots').innerHTML = game.scene.diffs
    .map((d) => `<span class="${game.found.has(d.id) ? 'on' : 'off'}">●</span>`)
    .join('');
  const foundLabels = game.scene.diffs.filter((d) => game.found.has(d.id));
  $('foundLog').innerHTML = foundLabels.length
    ? foundLabels.map((d) => `<span class="chip">✓ ${d.label}</span>`).join('')
    : '<span class="chip chip-empty">Differences you find will be listed here…</span>';
}

function showOverlay(title, text, button, stars = 0) {
  $('overlayTitle').textContent = title;
  $('overlayText').innerHTML = text;
  $('overlayBtn').textContent = button;
  $('overlayStars').innerHTML = stars
    ? '★★★'.split('').map((s, i) => (i < stars ? s : `<span class="dim">${s}</span>`)).join('')
    : '';
  $('overlay').classList.remove('hidden');
}
function hideOverlay() { $('overlay').classList.add('hidden'); }

function onCleared() {
  const stars = game.stars();
  sfx.levelClear();
  for (const side of ['left', 'right']) {
    for (const d of game.scene.diffs) burst(particles, side, d.x, d.y);
  }
  if (game.phase === 'won') {
    showOverlay('🏆 You found them all!',
      `Every twin picture solved. Final score <b>${game.score.toLocaleString('en-US')}</b>` +
      `<br>Time bonus +${game.timeBonus} · best combo ×${Math.max(game.bestCombo, 1)}`,
      'Play again ↻', stars);
  } else {
    showOverlay(`🎉 ${game.scene.name} cleared!`,
      `All ${game.total} differences found with ${fmtTime(game.timeLeft)} to spare.` +
      `<br>Time bonus <b>+${game.timeBonus}</b> · score <b>${game.score.toLocaleString('en-US')}</b>` +
      `<br>Next: <b>${game.levelIndex + 2} · ${['', 'Harbor Dawn', 'Garden Festival'][game.levelIndex + 1]}</b> — ` +
      `${[0, 10, 12][game.levelIndex + 1]} differences await.`,
      'Next level →', stars);
  }
}

function onGameOver() {
  sfx.gameOver();
  showOverlay('⏰ Time up!',
    `You found <b>${game.foundCount} of ${game.total}</b> in ${game.scene.name}.` +
    `<br>The remaining ${game.remaining} ${game.remaining === 1 ? 'difference is' : 'differences are'} ` +
    `still hiding in the twin picture.`,
    'Try this level again ↻');
}

function handleClick(side, ev) {
  if (shotMode) return;
  const rect = ev.currentTarget.getBoundingClientRect();
  const x = ((ev.clientX - rect.left) / rect.width) * W;
  const y = ((ev.clientY - rect.top) / rect.height) * H;
  const result = game.click(x, y);
  if (result.kind === 'found') {
    sfx.found(game.combo - 1);
    burst(particles, 'left', result.diff.x, result.diff.y);
    burst(particles, 'right', result.diff.x, result.diff.y);
    toast(`✓ ${result.diff.label}  +${result.points}`);
    if (result.cleared) onCleared();
  } else if (result.kind === 'wrong') {
    sfx.wrong();
    shake[side] = 1;
    wrongMarks.push({ side, x, y, life: 0.7 });
    toast('✗ Not there — −5 seconds', 1400);
    if (game.phase === 'over') onGameOver();
  }
  refreshHud();
}

leftCanvas.addEventListener('pointerdown', (ev) => handleClick('left', ev));
rightCanvas.addEventListener('pointerdown', (ev) => handleClick('right', ev));

function doHint() {
  const id = game.useHint(shotMode ? () => 0 : Math.random);
  if (id) { sfx.hint(); toast('💡 Look inside the golden ring…', 1800); }
  refreshHud();
}
function doPause() {
  if (game.phase !== 'playing' && game.phase !== 'paused') return;
  game.togglePause();
  sfx.click();
  if (game.phase === 'paused') {
    showOverlay('⏸ Paused', 'The lanterns wait for you.<br>Press <b>P</b> or the button to keep hunting.', 'Resume ▶');
  } else hideOverlay();
  refreshHud();
}
function doRestart() {
  sfx.click();
  game.restartLevel();
  hideOverlay();
  toast(`↻ ${game.scene.name} — ${game.total} differences to find`);
  refreshHud();
}

$('hintBtn').addEventListener('click', doHint);
$('pauseBtn').addEventListener('click', doPause);
$('restartBtn').addEventListener('click', doRestart);
$('overlayBtn').addEventListener('click', () => {
  sfx.click();
  if (game.phase === 'paused') { doPause(); return; }
  if (game.phase === 'cleared') {
    game.nextLevel();
    hideOverlay();
    toast(`Level ${game.levelIndex + 1} · ${game.scene.name} — find ${game.total} differences!`);
  } else if (game.phase === 'won') {
    game.restartGame();
    hideOverlay();
    toast('Level 1 · Night Market — find 7 differences!');
  } else if (game.phase === 'over') {
    game.restartLevel();
    hideOverlay();
    toast(`↻ ${game.scene.name} — ${game.total} differences to find`);
  }
  refreshHud();
});

window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === 'h') doHint();
  else if (k === 'p' || k === 'escape') doPause();
  else if (k === 'r') doRestart();
});

// ---------- deterministic screenshot states ----------
function setupShot() {
  const mark = (n) => game.scene.diffs.slice(0, n).forEach((d) => game.found.add(d.id));
  if (shot === 'cover') {
    mark(3); game.score = 375; game.combo = 3; game.timeLeft = 94;
    toast('✓ The middle lantern turned teal  +125', 999000);
  } else if (shot === 'play') {
    mark(4); game.score = 550; game.combo = 4; game.timeLeft = 71;
    game.hintsLeft = 2;
    game.hintId = game.scene.diffs[4].id; game.hintTimer = 999;
    toast('💡 Look inside the golden ring…', 999000);
  } else if (shot === 'level2') {
    game.loadLevel(1);
    mark(5); game.score = 1425; game.combo = 5; game.timeLeft = 103;
    toast('✓ The sail gained teal stripes  +200', 999000);
  } else if (shot === 'win') {
    game.loadLevel(2);
    mark(game.total); game.score = 3980; game.combo = 12;
    game.timeLeft = 84; game.timeBonus = 840; game.bestCombo = 12;
    game.phase = 'won';
    showOverlay('🏆 You found them all!',
      `Every twin picture solved. Final score <b>${game.score.toLocaleString('en-US')}</b>` +
      '<br>Time bonus +840 · best combo ×12',
      'Play again ↻', 3);
  }
  // a few frozen sparkles around the most recent find
  const last = [...game.found].pop();
  if (last && shot !== 'win') {
    const d = game.scene.diffs.find((x) => x.id === last);
    burst(particles, 'left', d.x, d.y);
    burst(particles, 'right', d.x, d.y);
    for (const p of particles) { p.x += p.vx * 0.22; p.y += p.vy * 0.22; }
  }
}

if (shotMode) setupShot();
else toast('Level 1 · Night Market — find 7 differences!', 3200);
refreshHud();

// ---------- main loop ----------
let prev = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - prev) / 1000);
  prev = now;
  const t = shotMode ? 1.4 : now / 1000;

  if (!shotMode) {
    const wasPlaying = game.phase === 'playing';
    const event = game.tick(dt);
    if (event === 'timeout') onGameOver();
    if (wasPlaying) {
      const whole = Math.ceil(game.timeLeft);
      if (whole !== lastWholeSecond) {
        lastWholeSecond = whole;
        if (whole <= 5 && whole > 0) sfx.tick();
        refreshHud();
      }
    }
    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) $('toast').classList.add('hidden');
    }
    stepParticles(particles, dt);
    for (let i = wrongMarks.length - 1; i >= 0; i--) {
      wrongMarks[i].life -= dt;
      if (wrongMarks[i].life <= 0) wrongMarks.splice(i, 1);
    }
    shake.left = Math.max(0, shake.left - dt * 3.2);
    shake.right = Math.max(0, shake.right - dt * 3.2);
  }

  const altered = new Set(game.scene.diffs.map((d) => d.id));
  const base = {
    found: game.found, hintId: game.hintId, t,
    particles, wrong: wrongMarks,
  };
  drawPanel(leftCanvas, game.scene, { ...base, altered: new Set(), side: 'left', shake: shake.left });
  drawPanel(rightCanvas, game.scene, { ...base, altered, side: 'right', shake: shake.right });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

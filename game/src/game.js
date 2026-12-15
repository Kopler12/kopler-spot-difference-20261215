// Game state and rules for Twin Lanterns. Rendering and DOM live elsewhere;
// this module only decides what a click, a hint or a tick of the clock means.
import { SCENES } from './scenes.js';

export const WRONG_TIME_PENALTY = 5;
export const WRONG_SCORE_PENALTY = 50;
export const HINT_SCORE_COST = 75;
export const HINTS_PER_LEVEL = 3;

export class Game {
  constructor() {
    this.levelIndex = 0;
    this.score = 0;
    this.scoreAtLevelStart = 0;
    this.phase = 'playing'; // playing | paused | cleared | over | won
    this.loadLevel(0);
  }

  get scene() { return SCENES[this.levelIndex]; }
  get total() { return this.scene.diffs.length; }
  get foundCount() { return this.found.size; }
  get remaining() { return this.total - this.foundCount; }
  get isLastLevel() { return this.levelIndex === SCENES.length - 1; }

  loadLevel(index) {
    this.levelIndex = index;
    this.found = new Set();
    this.timeLeft = this.scene.time;
    this.combo = 0;
    this.bestCombo = 0;
    this.mistakes = 0;
    this.hintsLeft = HINTS_PER_LEVEL;
    this.hintId = null;
    this.hintTimer = 0;
    this.phase = 'playing';
    this.scoreAtLevelStart = this.score;
  }

  restartLevel() {
    this.score = this.scoreAtLevelStart;
    this.loadLevel(this.levelIndex);
  }

  restartGame() {
    this.score = 0;
    this.loadLevel(0);
  }

  /** The nearest unfound difference whose circle contains (x, y), or null. */
  diffAt(x, y) {
    let best = null;
    let bestDist = Infinity;
    for (const d of this.scene.diffs) {
      if (this.found.has(d.id)) continue;
      const dist = Math.hypot(x - d.x, y - d.y);
      if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
    }
    return best;
  }

  /** Already-found difference under the cursor (clicks there are free). */
  foundAt(x, y) {
    return this.scene.diffs.some(
      (d) => this.found.has(d.id) && Math.hypot(x - d.x, y - d.y) <= d.r,
    );
  }

  /**
   * Resolve a click. Returns one of:
   *  { kind:'found', diff, points, cleared } | { kind:'wrong' } | { kind:'ignored' }
   */
  click(x, y) {
    if (this.phase !== 'playing') return { kind: 'ignored' };
    const diff = this.diffAt(x, y);
    if (diff) {
      this.found.add(diff.id);
      if (this.hintId === diff.id) { this.hintId = null; this.hintTimer = 0; }
      this.combo += 1;
      this.bestCombo = Math.max(this.bestCombo, this.combo);
      const points = 100 + (this.combo - 1) * 25;
      this.score += points;
      let cleared = false;
      if (this.remaining === 0) {
        cleared = true;
        this.timeBonus = Math.round(this.timeLeft) * 10;
        this.score += this.timeBonus;
        this.phase = this.isLastLevel ? 'won' : 'cleared';
      }
      return { kind: 'found', diff, points, cleared };
    }
    if (this.foundAt(x, y)) return { kind: 'ignored' };
    this.mistakes += 1;
    this.combo = 0;
    this.score = Math.max(0, this.score - WRONG_SCORE_PENALTY);
    this.timeLeft = Math.max(0, this.timeLeft - WRONG_TIME_PENALTY);
    if (this.timeLeft <= 0) this.phase = 'over';
    return { kind: 'wrong' };
  }

  /** Spend a hint: reveal one unfound difference for a few seconds. */
  useHint(pick = Math.random) {
    if (this.phase !== 'playing' || this.hintsLeft <= 0) return null;
    const open = this.scene.diffs.filter((d) => !this.found.has(d.id));
    if (open.length === 0) return null;
    this.hintsLeft -= 1;
    this.score = Math.max(0, this.score - HINT_SCORE_COST);
    this.hintId = open[Math.floor(pick() * open.length)].id;
    // A brief glow is enough: tick() clears it, so the player still has to click.
    this.hintTimer = 2.6;
    return this.hintId;
  }

  /** Star rating for a cleared level: speed and accuracy both count. */
  stars() {
    const timeFrac = this.timeLeft / this.scene.time;
    if (timeFrac >= 0.4 && this.mistakes <= 2) return 3;
    if (timeFrac >= 0.18 && this.mistakes <= 5) return 2;
    return 1;
  }

  togglePause() {
    if (this.phase === 'playing') this.phase = 'paused';
    else if (this.phase === 'paused') this.phase = 'playing';
    return this.phase;
  }

  nextLevel() {
    if (!this.isLastLevel) this.loadLevel(this.levelIndex + 1);
  }

  /** Advance the clock. Returns 'timeout' on the tick the level is lost. */
  tick(dt) {
    if (this.phase !== 'playing') return null;
    if (this.hintTimer > 0) {
      this.hintTimer -= dt;
      if (this.hintTimer <= 0) this.hintId = null;
    }
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.phase = 'over';
      return 'timeout';
    }
    return null;
  }
}

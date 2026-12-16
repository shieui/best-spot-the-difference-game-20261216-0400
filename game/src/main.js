// main.js — game state and flow for Second Glance: five scenes, a countdown
// per scene, combo scoring, limited hints, stars, and screenshot staging via
// ?shot=cover|level2|hint|win (used to render the entry screenshots).
import { SCENES, W, H } from './scenes.js';
import { diffAtPoint, alreadyFoundAt, hintTarget, remainingCount } from './differences.js';
import { drawPanel, burst } from './render.js';
import { bindPanels, bindKeys } from './input.js';
import * as sfx from './audio.js';

const $ = (id) => document.getElementById(id);
const els = {
  left: $('canvas-left'), right: $('canvas-right'),
  panelLeft: $('panel-left'), panelRight: $('panel-right'),
  levelName: $('level-name'), leftCount: $('left-count'),
  foundCount: $('found-count'), captionLeft: $('caption-left'),
  score: $('score'), combo: $('combo'), clock: $('clock'),
  timerFill: $('timer-fill'), toast: $('toast'),
  hintBtn: $('hint-btn'), hintsLeft: $('hints-left'),
  pauseBtn: $('pause-btn'), restartBtn: $('restart-btn'),
  overlay: $('overlay'), overlayTitle: $('overlay-title'),
  overlayBody: $('overlay-body'), overlayStars: $('overlay-stars'),
  overlayBtn: $('overlay-btn'),
};

const HINTS_PER_SCENE = 3;
const HINT_COOLDOWN_MS = 8000;
const WRONG_PENALTY_S = 5;

const state = {
  sceneIndex: 0,
  found: new Set(),
  foundAt: new Map(),
  allDiffIds: new Set(),
  noDiffIds: new Set(),
  score: 0,
  combo: 0,
  mistakes: 0,
  hintsLeft: HINTS_PER_SCENE,
  hintReadyAt: 0,
  hint: null,
  wrong: null,
  particles: [],
  timeLeft: 0,
  playing: false,
  paused: false,
  overlayAction: null,
  lastTickSecond: -1,
  aim: { x: W / 2, y: H / 2, mutated: true, visible: false },
  shotMode: false,
};

const scene = () => SCENES[state.sceneIndex];

function toast(message, bad = false) {
  els.toast.textContent = message;
  els.toast.classList.toggle('bad', bad);
}

function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function refreshHud() {
  const left = remainingCount(scene().diffs, state.found);
  els.levelName.textContent = `${scene().name} — ${scene().blurb}`;
  els.leftCount.textContent = String(left);
  els.captionLeft.textContent = String(left);
  els.foundCount.textContent = `${state.found.size} / ${scene().diffs.length}`;
  els.score.textContent = String(state.score);
  els.combo.textContent = `×${1 + Math.floor(state.combo / 3)}`;
  els.clock.textContent = formatClock(state.timeLeft);
  const fraction = Math.max(0, state.timeLeft / scene().time);
  els.timerFill.style.width = `${fraction * 100}%`;
  const danger = state.timeLeft <= 15 && state.playing;
  els.timerFill.classList.toggle('danger', danger);
  els.clock.parentElement.classList.toggle('danger', danger);
  els.hintsLeft.textContent = `(${state.hintsLeft})`;
  els.hintBtn.disabled = !state.playing || state.paused || state.hintsLeft <= 0
    || performance.now() < state.hintReadyAt;
  els.pauseBtn.textContent = state.paused ? 'Resume' : 'Pause';
}

function showOverlay(title, body, button, action, stars = '') {
  els.overlayTitle.textContent = title;
  els.overlayBody.textContent = body;
  els.overlayStars.textContent = stars;
  els.overlayBtn.textContent = button;
  els.overlay.hidden = false;
  state.overlayAction = action;
}

function hideOverlay() {
  els.overlay.hidden = true;
  state.overlayAction = null;
}

function startScene(index, keepScore = true) {
  state.sceneIndex = index;
  state.found = new Set();
  state.foundAt = new Map();
  state.allDiffIds = new Set(scene().diffs.map((d) => d.id));
  state.combo = 0;
  state.mistakes = 0;
  state.hintsLeft = HINTS_PER_SCENE;
  state.hintReadyAt = 0;
  state.hint = null;
  state.wrong = null;
  state.particles = [];
  state.timeLeft = scene().time;
  state.paused = false;
  state.lastTickSecond = -1;
  if (!keepScore) state.score = 0;
  state.playing = true;
  hideOverlay();
  toast(`${scene().name}: ${scene().diffs.length} differences hide in the copy. Go!`);
  refreshHud();
}

function starsForScene() {
  let stars = 1;
  if (state.mistakes <= 2) stars += 1;
  if (state.timeLeft >= scene().time * 0.25 && state.hintsLeft >= 2) stars += 1;
  return stars;
}

function sceneCleared() {
  state.playing = false;
  const bonus = Math.round(state.timeLeft) * 10;
  state.score += bonus;
  sfx.playClear();
  const stars = '★'.repeat(starsForScene()) + '☆'.repeat(3 - starsForScene());
  refreshHud();
  if (state.sceneIndex >= SCENES.length - 1) {
    showOverlay(
      'Tour complete!',
      `Every lie spotted. Final score ${state.score} (including a ${bonus}-point ` +
        'time bonus). The pictures forgive you — this time.',
      'Play again',
      () => startScene(0, false),
      stars,
    );
  } else {
    const next = SCENES[state.sceneIndex + 1];
    showOverlay(
      `${scene().name.split('· ')[1]} cleared!`,
      `All ${scene().diffs.length} differences found with ${formatClock(state.timeLeft)} ` +
        `to spare (+${bonus} time bonus). Next: ${next.name} — ${next.diffs.length} differences.`,
      'Next picture',
      () => startScene(state.sceneIndex + 1),
      stars,
    );
  }
}

function timeOut() {
  state.playing = false;
  state.timeLeft = 0;
  sfx.playTimeout();
  refreshHud();
  const left = remainingCount(scene().diffs, state.found);
  showOverlay(
    'Out of time!',
    `${left} difference${left === 1 ? '' : 's'} slipped past you in ` +
      `${scene().name.split('· ')[1]}. Take another look — they are still there.`,
    'Try this picture again',
    () => startScene(state.sceneIndex),
  );
}

function mark(x, y, mutated) {
  if (!state.playing || state.paused) return;
  const now = performance.now();
  const diff = diffAtPoint(scene().diffs, state.found, x, y);
  if (diff) {
    state.found.add(diff.id);
    state.foundAt.set(diff.id, now);
    state.combo += 1;
    const gained = 100 * (1 + Math.floor((state.combo - 1) / 3)) + state.combo * 5;
    state.score += gained;
    burst(state.particles, diff.x, diff.y, now);
    sfx.playFound(state.combo);
    const left = remainingCount(scene().diffs, state.found);
    toast(left > 0
      ? `Found: ${diff.label}! +${gained} — ${left} still hiding.`
      : `Found: ${diff.label}! +${gained} — that was the last one!`);
    refreshHud();
    if (left === 0) setTimeout(sceneCleared, 650);
    return;
  }
  if (alreadyFoundAt(scene().diffs, state.found, x, y)) {
    toast('Already marked — that one is in the bag.');
    return;
  }
  state.combo = 0;
  state.mistakes += 1;
  state.timeLeft = Math.max(0, state.timeLeft - WRONG_PENALTY_S);
  state.wrong = { x, y, mutated, at: now };
  sfx.playWrong();
  const panel = mutated ? els.panelRight : els.panelLeft;
  panel.classList.remove('shake');
  void panel.offsetWidth;
  panel.classList.add('shake');
  toast(`Nothing there — minus ${WRONG_PENALTY_S} seconds. Trust your eyes, slowly.`, true);
  refreshHud();
  if (state.timeLeft <= 0) timeOut();
}

function useHint() {
  if (!state.playing || state.paused) return;
  const now = performance.now();
  if (state.hintsLeft <= 0) { toast('No hints left in this picture.', true); return; }
  if (now < state.hintReadyAt) { toast('The hint lantern is still recharging…', true); return; }
  const target = hintTarget(scene().diffs, state.found, W, H);
  if (!target) return;
  state.hintsLeft -= 1;
  state.hintReadyAt = now + HINT_COOLDOWN_MS;
  state.hint = { x: target.x, y: target.y, startedAt: now, duration: 2600 };
  state.score = Math.max(0, state.score - 50);
  sfx.playHint();
  toast('A hint rings the neighbourhood of one difference (−50).');
  refreshHud();
}

function togglePause() {
  if (!state.playing) return;
  state.paused = !state.paused;
  toast(state.paused ? 'Paused. The pictures wait.' : 'Back to it!');
  refreshHud();
}

// ---- screenshot staging: deterministic mid-game states for the entry shots
function stageShot(kind) {
  state.shotMode = true;
  const plans = {
    cover: { scene: 0, found: 3, timeLeft: 64, score: 380, combo: 3 },
    harbor: { scene: 1, found: 3, timeLeft: 58, score: 940, combo: 3 },
    forest: { scene: 2, found: 4, timeLeft: 66, score: 1560, combo: 4 },
    level2: { scene: 3, found: 5, timeLeft: 71, score: 2140, combo: 5 },
    hint: { scene: 4, found: 4, timeLeft: 88, score: 3260, combo: 2, hint: true },
    win: { scene: 4, found: 12, timeLeft: 41, score: 5210, combo: 9, win: true },
  };
  const plan = plans[kind] || plans.cover;
  startScene(plan.scene, false);
  state.score = plan.score;
  state.combo = plan.combo;
  state.timeLeft = plan.timeLeft;
  const now = performance.now();
  scene().diffs.slice(0, plan.found).forEach((diff, i) => {
    state.found.add(diff.id);
    state.foundAt.set(diff.id, now - 900 - i * 40);
  });
  if (plan.hint) {
    const target = hintTarget(scene().diffs, state.found, W, H);
    state.hintsLeft = HINTS_PER_SCENE - 1;
    state.hint = { x: target.x, y: target.y, startedAt: now - 500, duration: 60000 };
    toast('A hint rings the neighbourhood of one difference (−50).');
  } else if (plan.win) {
    state.playing = false;
    showOverlay(
      'Tour complete!',
      `Every lie spotted. Final score ${state.score} (including a 410-point ` +
        'time bonus). The pictures forgive you — this time.',
      'Play again',
      () => startScene(0, false),
      '★★★',
    );
    toast('Found: the moon\'s reflection vanished! That was the last one!');
  } else {
    const last = scene().diffs[plan.found - 1];
    const left = remainingCount(scene().diffs, state.found);
    toast(`Found: ${last.label}! — ${left} still hiding.`);
  }
  refreshHud();
}

// ---- wiring
bindPanels(els.left, els.right, mark);
bindKeys({
  hint: useHint,
  pause: togglePause,
  restart: () => { if (!state.shotMode) startScene(state.sceneIndex); },
  confirm: () => {
    if (state.overlayAction) state.overlayAction();
    else if (state.aim.visible) mark(state.aim.x, state.aim.y, state.aim.mutated);
  },
  swapAim: () => {
    state.aim.visible = true;
    state.aim.mutated = !state.aim.mutated;
  },
  moveAim: (dx, dy) => {
    state.aim.visible = true;
    state.aim.x = Math.min(W - 8, Math.max(8, state.aim.x + dx));
    state.aim.y = Math.min(H - 8, Math.max(8, state.aim.y + dy));
  },
});
els.hintBtn.addEventListener('click', useHint);
els.pauseBtn.addEventListener('click', togglePause);
els.restartBtn.addEventListener('click', () => startScene(state.sceneIndex));
els.overlayBtn.addEventListener('click', () => {
  if (state.overlayAction) state.overlayAction();
});

// ---- main loop: countdown, hint cooldown refresh, painting
let previous = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - previous) / 1000);
  previous = now;
  if (state.playing && !state.paused && !state.shotMode) {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (whole <= 5 && whole >= 1 && whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      sfx.playTick();
    }
    if (state.timeLeft <= 0) timeOut();
    refreshHud();
  }
  state.particles = state.particles.filter((p) => now - p.at < p.life + 60);
  drawPanel(els.left, scene(), state, false, now);
  drawPanel(els.right, scene(), state, true, now);
  requestAnimationFrame(frame);
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  stageShot(shot);
} else {
  startScene(0, false);
  state.playing = false;
  showOverlay(
    'Second Glance',
    'Five pictures, each with a lying twin. Click a difference on either ' +
      'picture to mark it before the clock runs out. Wrong clicks cost ' +
      '5 seconds; hints ring the neighbourhood. How sharp is your second glance?',
    'Start the tour',
    () => startScene(0, false),
  );
  refreshHud();
}
requestAnimationFrame(frame);

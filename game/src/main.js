// Blink Reef — spot the differences in the glowing deep.
// Two near-identical reef pictures, twelve quiet changes, and one
// trick no other spot-the-difference game has: hold SPACE and SONAR
// BLINK flip-flops the panels so every change flickers at you.

import {
  VIEW_W, VIEW_H, PANEL_W, PANEL_H, PANEL_Y, PANEL_LEFT_X, PANEL_RIGHT_X,
  MISS_TIME_PENALTY, HINT_TIME_COST, HINT_PULSE_SECONDS,
} from './config.js';
import { LEVELS } from './levels.js';
import { buildScene, applyDifferences } from './scene-builder.js';
import { makePanelCanvas, renderPanel, drawFoundMarker, drawSonarRings } from './panel-renderer.js';
import { createSonarBlink, updateSonarBlink, sonarFindBonus, drawSonarSweep } from './sonar-blink.js';
import { drawMagnifierLens, clampToPanel } from './magnifier.js';
import {
  drawTopBar, drawBottomBar, drawLevelSelect, drawEndOverlay, drawPauseOverlay,
  buttonAt, levelCardAt,
} from './hud.js';
import { attachInput } from './input.js';
import { loadProgress, recordResult, starsForResult } from './save-progress.js';
import {
  ensureAudio, toggleMute, playFind, playMiss, playHint, playBlinkTick,
  playWin, playLose, playClick,
} from './audio-synth.js';
import { stagingPreset } from './screenshot-staging.js';
import { glowDot } from './reef-art.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = {
  screen: 'levels',           // levels | play | won | lost
  paused: false,
  frozen: false,              // screenshot staging freezes the clock
  levelIndex: 0,
  level: LEVELS[0],
  scene: null,
  altered: null,
  points: [],
  found: new Map(),           // difference index -> seconds since found
  combo: 0,
  score: 0,
  misses: 0,
  timeLeft: 0,
  stars: 0,
  sonar: createSonarBlink(),
  magnifierOn: false,
  mouse: { x: -100, y: -100 },
  hint: null,                 // { point, age }
  ripples: [],                // { x, y, age, color, panelX }
  particles: [],
  message: '',
  messageAge: 99,
  shake: 0,
  progress: loadProgress(LEVELS.length),
  thumbnails: [],
  endButton: null,
  blinkButtonHeld: false,
  lastBlinkPhase: 0,
};

const originalCanvas = makePanelCanvas();
const alteredCanvas = makePanelCanvas();

// Level-map thumbnails: each reef rendered once, hero centre-stage.
for (const level of LEVELS) {
  const thumb = makePanelCanvas();
  renderPanel(thumb, buildScene(level), 2.2);
  state.thumbnails.push(thumb);
}

function startLevel(index) {
  state.levelIndex = index;
  state.level = LEVELS[index];
  state.scene = buildScene(state.level);
  const { scene, points } = applyDifferences(state.scene, state.level);
  state.altered = scene;
  state.points = points;
  state.found = new Map();
  state.combo = 0;
  state.score = 0;
  state.misses = 0;
  state.timeLeft = state.level.time;
  state.sonar = createSonarBlink();
  state.hint = null;
  state.ripples = [];
  state.particles = [];
  state.message = state.level.tagline;
  state.messageAge = 0;
  state.paused = false;
  state.screen = 'play';
}

function say(text) {
  state.message = text;
  state.messageAge = 0;
}

function burst(x, y, color) {
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    const speed = 46 + (i % 5) * 22;
    state.particles.push({
      x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 26,
      age: 0, life: 0.75, color,
    });
  }
}

function panelLocalAt(x, y) {
  if (y < PANEL_Y || y > PANEL_Y + PANEL_H) return null;
  if (x >= PANEL_LEFT_X && x <= PANEL_LEFT_X + PANEL_W) {
    return { panelX: PANEL_LEFT_X, localX: x - PANEL_LEFT_X, localY: y - PANEL_Y };
  }
  if (x >= PANEL_RIGHT_X && x <= PANEL_RIGHT_X + PANEL_W) {
    return { panelX: PANEL_RIGHT_X, localX: x - PANEL_RIGHT_X, localY: y - PANEL_Y };
  }
  return null;
}

function tapPanel(hit) {
  const { localX, localY, panelX } = hit;
  for (const point of state.points) {
    if (state.found.has(point.index)) continue;
    const spot = point.spots.find(
      (s) => Math.hypot(s.x - localX, s.y - localY) <= s.r,
    );
    if (spot) {
      state.found.set(point.index, 0);
      state.combo += 1;
      state.score += 100 + (state.combo - 1) * 25;
      sonarFindBonus(state.sonar);
      playFind(state.combo);
      burst(panelX + spot.x, PANEL_Y + spot.y, '#37f2e2');
      const otherX = panelX === PANEL_LEFT_X ? PANEL_RIGHT_X : PANEL_LEFT_X;
      burst(otherX + spot.x, PANEL_Y + spot.y, '#ffd35c');
      say(`Found it — ${point.label}.`);
      if (state.hint?.point.index === point.index) state.hint = null;
      if (state.found.size >= state.points.length) winLevel();
      return;
    }
  }
  // Tapping an already-found ring is free; anywhere else costs time.
  const already = state.points.some((point) => state.found.has(point.index)
    && point.spots.some((s) => Math.hypot(s.x - localX, s.y - localY) <= s.r));
  if (already) return;
  state.misses += 1;
  state.combo = 0;
  state.timeLeft = Math.max(0, state.timeLeft - MISS_TIME_PENALTY);
  state.shake = 0.32;
  playMiss();
  state.ripples.push({ x: localX, y: localY, age: 0, color: '#ff5c7a' });
  say(`Not there — minus ${MISS_TIME_PENALTY} seconds.`);
  if (state.timeLeft <= 0) loseLevel();
}

function winLevel() {
  state.score += Math.ceil(state.timeLeft) * 5;
  state.stars = starsForResult(state.found.size, state.points.length, state.timeLeft, state.misses);
  recordResult(state.progress, state.levelIndex, state.stars, state.score);
  state.screen = 'won';
  playWin();
}

function loseLevel() {
  state.screen = 'lost';
  playLose();
}

function useHint() {
  if (state.screen !== 'play' || state.paused) return;
  const unfound = state.points.filter((p) => !state.found.has(p.index));
  if (unfound.length === 0) return;
  const point = unfound[Math.floor(Math.random() * unfound.length)];
  state.hint = { point, age: 0 };
  state.timeLeft = Math.max(1, state.timeLeft - HINT_TIME_COST);
  playHint();
  say(`Sonar hint — watch for the rings (−${HINT_TIME_COST}s).`);
}

function drawPanelFrame(x, label) {
  ctx.save();
  ctx.shadowColor = 'rgba(55,242,226,0.35)';
  ctx.shadowBlur = 22;
  ctx.strokeStyle = 'rgba(125,242,255,0.65)';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(x, PANEL_Y, PANEL_W, PANEL_H, 18); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = 'rgba(4,32,58,0.78)';
  ctx.beginPath(); ctx.roundRect(x + 14, PANEL_Y + 12, 104, 30, 15); ctx.fill();
  ctx.fillStyle = '#bdf6ff';
  ctx.font = '800 15px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 66, PANEL_Y + 28);
  ctx.textAlign = 'left';
}

function drawPlay(t) {
  // Backdrop wash behind everything.
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  bg.addColorStop(0, '#07263f');
  bg.addColorStop(0.55, '#04182e');
  bg.addColorStop(1, '#020d1c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  renderPanel(originalCanvas, state.scene, t);
  renderPanel(alteredCanvas, state.altered, t);
  const swapped = state.sonar.phase === 1;
  const leftCanvas = swapped ? alteredCanvas : originalCanvas;
  const rightCanvas = swapped ? originalCanvas : alteredCanvas;

  ctx.save();
  if (state.shake > 0) {
    const mag = state.shake * 14;
    ctx.translate(Math.sin(t * 90) * mag, Math.cos(t * 80) * mag * 0.6);
  }
  for (const [panelX, panelCanvas] of [[PANEL_LEFT_X, leftCanvas], [PANEL_RIGHT_X, rightCanvas]]) {
    ctx.save();
    ctx.beginPath(); ctx.roundRect(panelX, PANEL_Y, PANEL_W, PANEL_H, 18); ctx.clip();
    ctx.drawImage(panelCanvas, panelX, PANEL_Y);
    if (state.sonar.active) drawSonarSweep(ctx, panelX, PANEL_Y, PANEL_W, PANEL_H, t, state.sonar.phase);
    ctx.restore();
  }

  // Found markers on both panels at the same spot.
  for (const point of state.points) {
    if (!state.found.has(point.index)) continue;
    const age = state.found.get(point.index);
    for (const spot of point.spots) {
      drawFoundMarker(ctx, PANEL_LEFT_X + spot.x, PANEL_Y + spot.y, 30, age);
      drawFoundMarker(ctx, PANEL_RIGHT_X + spot.x, PANEL_Y + spot.y, 30, age);
    }
  }
  // Hint rings pulse on both panels too.
  if (state.hint) {
    const progress = (state.hint.age % 1.2) / 1.2;
    for (const spot of state.hint.point.spots) {
      drawSonarRings(ctx, PANEL_LEFT_X + spot.x, PANEL_Y + spot.y, progress, '#ffd35c');
      drawSonarRings(ctx, PANEL_RIGHT_X + spot.x, PANEL_Y + spot.y, progress, '#ffd35c');
      glowDot(ctx, PANEL_LEFT_X + spot.x, PANEL_Y + spot.y, 30, '#ffd35c', 0.35);
      glowDot(ctx, PANEL_RIGHT_X + spot.x, PANEL_Y + spot.y, 30, '#ffd35c', 0.35);
    }
  }
  for (const ripple of state.ripples) {
    drawSonarRings(ctx, PANEL_LEFT_X + ripple.x, PANEL_Y + ripple.y, ripple.age / 0.7, ripple.color);
    drawSonarRings(ctx, PANEL_RIGHT_X + ripple.x, PANEL_Y + ripple.y, ripple.age / 0.7, ripple.color);
  }

  // Twin magnifier lenses, mirrored across the panels.
  const hit = panelLocalAt(state.mouse.x, state.mouse.y);
  if (state.magnifierOn && hit && state.screen === 'play') {
    const local = clampToPanel(hit.localX, hit.localY);
    drawMagnifierLens(ctx, leftCanvas, PANEL_LEFT_X, PANEL_Y, local.x, local.y);
    drawMagnifierLens(ctx, rightCanvas, PANEL_RIGHT_X, PANEL_Y, local.x, local.y);
  }

  drawPanelFrame(PANEL_LEFT_X, swapped ? 'REEF B' : 'REEF A');
  drawPanelFrame(PANEL_RIGHT_X, swapped ? 'REEF A' : 'REEF B');
  ctx.restore();

  // Particles float above the frames.
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Time-pressure vignette.
  if (state.screen === 'play' && state.timeLeft <= 30) {
    const pulse = 0.16 + Math.sin(t * 5) * 0.07;
    const vig = ctx.createRadialGradient(640, 360, 380, 640, 360, 780);
    vig.addColorStop(0, 'rgba(255,40,80,0)');
    vig.addColorStop(1, `rgba(255,40,80,${pulse.toFixed(3)})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }

  drawTopBar(ctx, {
    level: state.level, levelIndex: state.levelIndex,
    found: state.found.size, total: state.points.length,
    timeLeft: state.timeLeft, combo: state.combo, score: state.score,
  });
  drawBottomBar(ctx, {
    sonar: state.sonar, magnifierOn: state.magnifierOn,
    message: state.message, messageAge: state.messageAge,
  });
}

function update(dt) {
  state.messageAge += dt;
  if (state.screen !== 'play' || state.paused || state.frozen) return;
  state.timeLeft -= dt;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    loseLevel();
    return;
  }
  updateSonarBlink(state.sonar, dt);
  if (state.sonar.active && state.sonar.phase !== state.lastBlinkPhase) {
    playBlinkTick(state.sonar.phase);
  }
  state.lastBlinkPhase = state.sonar.phase;
  for (const [index, age] of state.found) state.found.set(index, age + dt);
  if (state.hint) {
    state.hint.age += dt;
    if (state.hint.age > HINT_PULSE_SECONDS) state.hint = null;
  }
  state.ripples = state.ripples.filter((r) => (r.age += dt) < 0.7);
  state.particles = state.particles.filter((p) => {
    p.age += dt;
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= 34 * dt;
    return p.age < p.life;
  });
  state.shake = Math.max(0, state.shake - dt);
}

let lastNow = performance.now();
let animT = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - lastNow) / 1000);
  lastNow = now;
  if (!state.frozen) animT += dt;
  update(dt);
  if (state.screen === 'levels') {
    const bg = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    bg.addColorStop(0, '#07263f'); bg.addColorStop(1, '#020d1c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    drawLevelSelect(ctx, LEVELS, state.progress, state.thumbnails, animT);
  } else {
    drawPlay(animT);
    if (state.screen === 'won' || state.screen === 'lost') {
      state.endButton = drawEndOverlay(ctx, {
        won: state.screen === 'won', level: state.level,
        found: state.found.size, total: state.points.length,
        score: state.score, stars: state.stars,
        timeLeft: state.timeLeft, misses: state.misses,
        hasNext: state.levelIndex < LEVELS.length - 1,
      });
    }
    if (state.paused) drawPauseOverlay(ctx);
  }
  requestAnimationFrame(frame);
}

// ---- input ------------------------------------------------------------

function pressButton(name) {
  ensureAudio();
  if (name === 'hint') useHint();
  else if (name === 'magnifier') { state.magnifierOn = !state.magnifierOn; playClick(); }
  else if (name === 'levels') { state.screen = 'levels'; playClick(); }
  else if (name === 'pause') { state.paused = !state.paused; playClick(); }
}

attachInput(canvas, {
  onMove(x, y) {
    state.mouse.x = x;
    state.mouse.y = y;
  },
  onDown(x, y, button) {
    ensureAudio();
    state.mouse.x = x;
    state.mouse.y = y;
    if (state.screen === 'levels') {
      const index = levelCardAt(x, y, LEVELS.length);
      if (index >= 0) { playClick(); startLevel(index); }
      return;
    }
    if (state.screen === 'won' || state.screen === 'lost') {
      const b = state.endButton;
      if (b && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        playClick();
        if (state.screen === 'won' && state.levelIndex < LEVELS.length - 1) {
          startLevel(state.levelIndex + 1);
        } else {
          startLevel(state.levelIndex);
        }
      }
      return;
    }
    if (state.paused) { state.paused = false; return; }
    const name = buttonAt(x, y);
    if (name === 'blink') {
      state.blinkButtonHeld = true;
      state.sonar.held = true;
      return;
    }
    if (name) { pressButton(name); return; }
    if (button === 2) { state.magnifierOn = !state.magnifierOn; return; }
    const hit = panelLocalAt(x, y);
    if (hit) tapPanel(hit);
  },
  onUp() {
    if (state.blinkButtonHeld) {
      state.blinkButtonHeld = false;
      state.sonar.held = false;
    }
  },
  onKeyDown(code) {
    ensureAudio();
    if (code === 'Space') {
      if (state.screen === 'play' && !state.paused) state.sonar.held = true;
    } else if (code === 'KeyH') useHint();
    else if (code === 'KeyM') state.magnifierOn = !state.magnifierOn;
    else if (code === 'KeyP' || code === 'Escape') {
      if (state.screen === 'play') state.paused = !state.paused;
    } else if (code === 'KeyR') {
      if (state.screen !== 'levels') startLevel(state.levelIndex);
    } else if (code === 'KeyL') state.screen = 'levels';
    else if (code === 'KeyN') toggleMute();
    else if (code === 'Enter') {
      if (state.screen === 'won' && state.levelIndex < LEVELS.length - 1) startLevel(state.levelIndex + 1);
      else if (state.screen === 'won' || state.screen === 'lost') startLevel(state.levelIndex);
      else if (state.screen === 'levels') startLevel(0);
    } else if (code.startsWith('Digit') && state.screen === 'levels') {
      const index = Number(code.slice(5)) - 1;
      if (index >= 0 && index < LEVELS.length) startLevel(index);
    }
  },
  onKeyUp(code) {
    if (code === 'Space' && !state.blinkButtonHeld) state.sonar.held = false;
  },
});

// ---- boot (with optional screenshot staging) ---------------------------

const preset = stagingPreset();
if (preset) {
  state.frozen = true;
  animT = 2.35;
  if (preset.screen === 'levels') {
    state.screen = 'levels';
    state.progress = preset.stars.map((stars) => ({ stars, best: 0 }));
  } else {
    startLevel(preset.levelIndex);
    for (let i = 0; i < preset.foundCount; i++) state.found.set(i, 2);
    state.combo = preset.combo;
    state.score = preset.score;
    state.timeLeft = preset.timeLeft;
    state.message = preset.message ?? '';
    state.messageAge = preset.message ? 0.4 : 99;
    if (preset.blinkHeld) {
      state.sonar.held = true;
      state.sonar.active = true;
      state.sonar.phase = preset.blinkPhase;
      state.sonar.energy = preset.sonarEnergy;
    }
    if (preset.magnifier) {
      state.magnifierOn = true;
      state.mouse.x = PANEL_LEFT_X + preset.magnifier.x;
      state.mouse.y = PANEL_Y + preset.magnifier.y;
    }
    if (preset.hintPulse) {
      const unfound = state.points.filter((p) => !state.found.has(p.index));
      state.hint = { point: unfound[unfound.length - 1], age: 0.55 };
    }
  }
} else {
  startLevel(0);
  state.screen = 'levels';
}

requestAnimationFrame(frame);

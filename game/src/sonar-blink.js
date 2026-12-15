// SONAR BLINK, the signature mechanic: hold Space (or the BLINK
// button) and the two panels swap pictures several times a second.
// Anything that differs appears to flicker and jump, so your eye is
// pulled straight to it — but the sonar meter drains while you hold,
// and each find is what recharges it.

import {
  BLINK_FLIP_MS, SONAR_MAX, SONAR_DRAIN_PER_SEC,
  SONAR_REFILL_PER_SEC, SONAR_FIND_BONUS,
} from './config.js';

export function createSonarBlink() {
  return {
    held: false,
    energy: SONAR_MAX,
    phase: 0,          // 0 = normal sides, 1 = swapped sides
    flipTimer: 0,
    active: false,     // held and still has energy
  };
}

export function updateSonarBlink(sonar, dt) {
  sonar.active = sonar.held && sonar.energy > 0;
  if (sonar.active) {
    sonar.energy = Math.max(0, sonar.energy - SONAR_DRAIN_PER_SEC * dt);
    sonar.flipTimer += dt * 1000;
    if (sonar.flipTimer >= BLINK_FLIP_MS) {
      sonar.flipTimer = 0;
      sonar.phase = sonar.phase === 0 ? 1 : 0;
    }
  } else {
    sonar.phase = 0;
    sonar.flipTimer = 0;
    sonar.energy = Math.min(SONAR_MAX, sonar.energy + SONAR_REFILL_PER_SEC * dt);
  }
}

export function sonarFindBonus(sonar) {
  sonar.energy = Math.min(SONAR_MAX, sonar.energy + SONAR_FIND_BONUS);
}

// Sweep line, expanding sonar rings + cyan wash drawn over a panel
// while blink is active, so the mechanic reads at a glance — in play
// and in a still screenshot alike.
export function drawSonarSweep(ctx, x, y, w, h, t, phase) {
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = phase === 1 ? 'rgba(55,242,226,0.16)' : 'rgba(55,242,226,0.06)';
  ctx.fillRect(x, y, w, h);
  // Sonar rings pulsing out from the panel centre.
  const cx = x + w / 2;
  const cy = y + h / 2;
  for (let i = 0; i < 3; i++) {
    const r = ((t * 190 + i * 150) % 450) + 30;
    const fade = Math.max(0, 1 - r / 480);
    ctx.strokeStyle = `rgba(140,255,244,${(0.55 * fade).toFixed(3)})`;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(190,255,248,0.9)';
  ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();
  const sweepX = x + ((t * 340) % (w + 160)) - 80;
  const grad = ctx.createLinearGradient(sweepX - 70, 0, sweepX + 70, 0);
  grad.addColorStop(0, 'rgba(55,242,226,0)');
  grad.addColorStop(0.5, 'rgba(140,255,244,0.34)');
  grad.addColorStop(1, 'rgba(55,242,226,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(sweepX - 70, y, 140, h);
  ctx.strokeStyle = 'rgba(190,255,248,0.85)';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(sweepX, y); ctx.lineTo(sweepX, y + h); ctx.stroke();
  ctx.restore();
}

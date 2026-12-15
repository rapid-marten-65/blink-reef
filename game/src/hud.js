// Heads-up display: the found counter, timer and combo across the
// top; sonar meter and buttons along the bottom; level map, win and
// pause overlays. Button geometry lives here so input hit-tests the
// exact rectangles that are drawn.

import { VIEW_W, VIEW_H, BOTTOM_BAR_Y, SONAR_MAX } from './config.js';
import { glowDot } from './reef-art.js';

export const BUTTONS = {
  blink: { x: 470, y: BOTTOM_BAR_Y + 34, w: 210, h: 56, label: 'HOLD · SONAR BLINK' },
  hint: { x: 696, y: BOTTOM_BAR_Y + 34, w: 132, h: 56, label: 'HINT  H' },
  magnifier: { x: 842, y: BOTTOM_BAR_Y + 34, w: 170, h: 56, label: 'MAGNIFIER  M' },
  levels: { x: 1026, y: BOTTOM_BAR_Y + 34, w: 140, h: 56, label: 'REEFS' },
  pause: { x: 1180, y: BOTTOM_BAR_Y + 34, w: 64, h: 56, label: '❚❚' },
};

export function buttonAt(x, y) {
  for (const [name, b] of Object.entries(BUTTONS)) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return name;
  }
  return null;
}

function pill(ctx, x, y, w, h, fill, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function drawTopBar(ctx, state) {
  const { level, found, total, timeLeft, combo, score } = state;
  // Title block.
  const grad = ctx.createLinearGradient(36, 0, 330, 0);
  grad.addColorStop(0, '#7df2ff');
  grad.addColorStop(0.6, '#37f2e2');
  grad.addColorStop(1, '#ff8ad8');
  ctx.fillStyle = grad;
  ctx.font = '900 37px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('BLINK REEF', 36, 32);
  ctx.fillStyle = 'rgba(190,235,255,0.85)';
  ctx.font = '600 16.5px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.fillText(`${state.levelIndex + 1} · ${level.name}`, 38, 62);

  // The counter the whole game is about, centre stage.
  const remaining = total - found;
  pill(ctx, 414, 12, 452, 58, 'rgba(4,32,58,0.82)', 'rgba(55,242,226,0.55)');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#eafffb';
  ctx.font = '900 35px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.fillText(`FOUND ${found}/${total}`, 566, 42);
  ctx.fillStyle = remaining > 0 ? '#ffd35c' : '#8affc1';
  ctx.font = '900 27px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.fillText(remaining > 0 ? `· ${remaining} TO FIND` : '· CLEAR!', 762, 43);

  // Timer and combo on the right.
  const urgent = timeLeft <= 30;
  pill(ctx, 892, 12, 168, 58, urgent ? 'rgba(90,16,32,0.88)' : 'rgba(4,32,58,0.82)',
    urgent ? 'rgba(255,92,122,0.8)' : 'rgba(125,242,255,0.4)');
  ctx.fillStyle = urgent ? '#ffb3c2' : '#bdf6ff';
  ctx.font = '900 34px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.fillText(formatClock(timeLeft), 976, 42);
  pill(ctx, 1074, 12, 170, 58, 'rgba(4,32,58,0.82)', 'rgba(255,211,92,0.45)');
  ctx.fillStyle = '#ffd35c';
  ctx.font = '900 25px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.fillText(combo >= 2 ? `COMBO ×${combo}` : `SCORE ${score}`, 1159, 42);
  ctx.textAlign = 'left';
}

export function drawBottomBar(ctx, state) {
  const { sonar, magnifierOn, message, messageAge } = state;
  ctx.fillStyle = 'rgba(190,235,255,0.92)';
  ctx.font = '600 16.5px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('Click a difference on either picture.', 36, BOTTOM_BAR_Y + 30);
  ctx.fillStyle = 'rgba(150,205,235,0.8)';
  ctx.font = '500 15px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.fillText('Hold SPACE to blink-flip the panels —', 36, BOTTOM_BAR_Y + 56);
  ctx.fillText('what changed will flicker.', 36, BOTTOM_BAR_Y + 79);

  // Sonar meter above the blink button.
  const mx = BUTTONS.blink.x, mw = BUTTONS.blink.w;
  ctx.fillStyle = 'rgba(10,44,74,0.9)';
  ctx.beginPath(); ctx.roundRect(mx, BOTTOM_BAR_Y + 16, mw, 11, 6); ctx.fill();
  const frac = sonar.energy / SONAR_MAX;
  const meter = ctx.createLinearGradient(mx, 0, mx + mw, 0);
  meter.addColorStop(0, '#1d9e8f');
  meter.addColorStop(1, '#7df2ff');
  ctx.fillStyle = sonar.active ? '#a8fff4' : meter;
  if (frac > 0.01) {
    ctx.beginPath(); ctx.roundRect(mx, BOTTOM_BAR_Y + 16, mw * frac, 11, 6); ctx.fill();
  }
  ctx.fillStyle = 'rgba(170,240,255,0.85)';
  ctx.font = '700 11.5px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SONAR', mx + mw / 2, BOTTOM_BAR_Y + 8);

  for (const [name, b] of Object.entries(BUTTONS)) {
    const active = (name === 'blink' && sonar.active) || (name === 'magnifier' && magnifierOn);
    pill(ctx, b.x, b.y, b.w, b.h,
      active ? 'rgba(23,120,110,0.95)' : 'rgba(6,42,72,0.92)',
      active ? '#7df2ff' : 'rgba(125,242,255,0.42)');
    ctx.fillStyle = active ? '#eafffb' : '#c9f2ff';
    ctx.font = `800 ${name === 'blink' ? 17.5 : 16.5}px "Trebuchet MS", "Segoe UI", sans-serif`;
    ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  }
  ctx.textAlign = 'left';

  // Transient message ("the whale's eye turned gold") above the bar.
  if (message && messageAge < 2.6) {
    ctx.save();
    ctx.globalAlpha = messageAge > 2.1 ? (2.6 - messageAge) / 0.5 : 1;
    ctx.font = '700 19px "Trebuchet MS", "Segoe UI", sans-serif';
    const w = ctx.measureText(message).width + 44;
    pill(ctx, (VIEW_W - w) / 2, BOTTOM_BAR_Y - 46, w, 38, 'rgba(4,36,54,0.9)', 'rgba(55,242,226,0.6)');
    ctx.fillStyle = '#d9fff8';
    ctx.textAlign = 'center';
    ctx.fillText(message, VIEW_W / 2, BOTTOM_BAR_Y - 26);
    ctx.restore();
    ctx.textAlign = 'left';
  }
}

export function drawStars(ctx, cx, cy, size, earned) {
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * size * 2.3;
    ctx.fillStyle = i < earned ? '#ffd35c' : 'rgba(140,180,210,0.32)';
    if (i < earned) glowDot(ctx, x, cy, size * 1.7, '#ffd35c', 0.55);
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const r = k % 2 === 0 ? size : size * 0.46;
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      const px = x + Math.cos(a) * r, py = cy + Math.sin(a) * r;
      if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  }
}

export const LEVEL_CARD = { w: 384, h: 224, gapX: 24, gapY: 22, x0: 40, y0: 168 };

export function levelCardAt(x, y, count) {
  const { w, h, gapX, gapY, x0, y0 } = LEVEL_CARD;
  for (let i = 0; i < count; i++) {
    const cx = x0 + (i % 3) * (w + gapX);
    const cy = y0 + Math.floor(i / 3) * (h + gapY);
    if (x >= cx && x <= cx + w && y >= cy && y <= cy + h) return i;
  }
  return -1;
}

export function drawLevelSelect(ctx, levels, progress, thumbnails, t) {
  ctx.fillStyle = 'rgba(2,13,28,0.88)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const grad = ctx.createLinearGradient(340, 0, 940, 0);
  grad.addColorStop(0, '#7df2ff'); grad.addColorStop(0.55, '#37f2e2'); grad.addColorStop(1, '#ff8ad8');
  ctx.fillStyle = grad;
  ctx.font = '900 64px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BLINK REEF', VIEW_W / 2, 62);
  ctx.fillStyle = '#d9f4ff';
  ctx.font = '600 21px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.fillText('Spot the differences in the glowing deep — hold SPACE and let SONAR BLINK flip the pictures.', VIEW_W / 2, 116);

  const { w, h, gapX, gapY, x0, y0 } = LEVEL_CARD;
  levels.forEach((level, i) => {
    const cx = x0 + (i % 3) * (w + gapX);
    const cy = y0 + Math.floor(i / 3) * (h + gapY);
    ctx.save();
    ctx.beginPath(); ctx.roundRect(cx, cy, w, h, 16); ctx.clip();
    if (thumbnails[i]) ctx.drawImage(thumbnails[i], cx, cy - 40, w, w * (500 / 560));
    const shadeGrad = ctx.createLinearGradient(0, cy + h - 104, 0, cy + h);
    shadeGrad.addColorStop(0, 'rgba(2,16,34,0)');
    shadeGrad.addColorStop(1, 'rgba(2,16,34,0.94)');
    ctx.fillStyle = shadeGrad;
    ctx.fillRect(cx, cy, w, h);
    ctx.restore();
    ctx.strokeStyle = 'rgba(125,242,255,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(cx, cy, w, h, 16); ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#eafffb';
    ctx.font = '900 25px "Trebuchet MS", "Segoe UI", sans-serif';
    ctx.fillText(`${i + 1}. ${level.name}`, cx + 18, cy + h - 62);
    ctx.fillStyle = 'rgba(190,235,255,0.88)';
    ctx.font = '600 15.5px "Trebuchet MS", "Segoe UI", sans-serif';
    ctx.fillText(`${level.differences.length} differences · ${formatClock(level.time)}`, cx + 18, cy + h - 32);
    drawStars(ctx, cx + w - 66, cy + h - 44, 13, progress[i]?.stars ?? 0);
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(170,220,250,0.85)';
  ctx.font = '600 16.5px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.fillText('Click a reef to dive in · SPACE blink · H hint · M magnifier · P pause', VIEW_W / 2, VIEW_H - 30);
  ctx.textAlign = 'left';
}

export function drawEndOverlay(ctx, state) {
  const { won, level, found, total, score, stars, timeLeft, misses } = state;
  ctx.fillStyle = 'rgba(2,13,28,0.66)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const w = 560, h = 372, x = (VIEW_W - w) / 2, y = (VIEW_H - h) / 2 - 16;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 24);
  ctx.fillStyle = 'rgba(5,34,60,0.96)'; ctx.fill();
  ctx.strokeStyle = won ? 'rgba(138,255,193,0.75)' : 'rgba(255,92,122,0.7)';
  ctx.lineWidth = 2.5; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = won ? '#8affc1' : '#ffb3c2';
  ctx.font = '900 46px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.fillText(won ? 'REEF CLEARED!' : 'THE TIDE TURNED', VIEW_W / 2, y + 58);
  ctx.fillStyle = '#d9f4ff';
  ctx.font = '600 20px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.fillText(won ? `${level.name} — every difference found.` : `${level.name} — ${total - found} still hiding.`, VIEW_W / 2, y + 104);
  if (won) drawStars(ctx, VIEW_W / 2, y + 158, 26, stars);
  ctx.fillStyle = '#eafffb';
  ctx.font = '800 24px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.fillText(`FOUND ${found}/${total}   ·   SCORE ${score}`, VIEW_W / 2, y + (won ? 218 : 168));
  ctx.fillStyle = 'rgba(190,235,255,0.88)';
  ctx.font = '600 18px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.fillText(won
    ? `${formatClock(timeLeft)} to spare · ${misses} miss${misses === 1 ? '' : 'es'}`
    : 'Hold SPACE — SONAR BLINK makes changes flicker.', VIEW_W / 2, y + (won ? 254 : 206));
  const label = won && state.hasNext ? 'NEXT REEF  →' : 'DIVE AGAIN';
  pill(ctx, VIEW_W / 2 - 150, y + h - 82, 300, 56, 'rgba(23,120,110,0.95)', '#7df2ff');
  ctx.fillStyle = '#eafffb';
  ctx.font = '900 22px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.fillText(label, VIEW_W / 2, y + h - 53);
  ctx.textAlign = 'left';
  return { x: VIEW_W / 2 - 150, y: y + h - 82, w: 300, h: 56 };
}

export function drawPauseOverlay(ctx) {
  ctx.fillStyle = 'rgba(2,13,28,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#eafffb';
  ctx.font = '900 52px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.fillText('PAUSED', VIEW_W / 2, VIEW_H / 2 - 30);
  ctx.fillStyle = 'rgba(190,235,255,0.9)';
  ctx.font = '600 20px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.fillText('Press P or click to keep hunting.', VIEW_W / 2, VIEW_H / 2 + 22);
  ctx.textAlign = 'left';
}

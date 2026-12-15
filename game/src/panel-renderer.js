// Renders one reef panel to an offscreen canvas. The main loop keeps
// two of these (original + altered); SONAR BLINK swaps which one each
// side shows, and the magnifier zooms into the same bitmaps.

import { PANEL_W, PANEL_H } from './config.js';
import { drawBackdrop, drawBubbleColumn, drawProp } from './reef-art.js';
import { drawHero } from './hero-art.js';

export function makePanelCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = PANEL_W;
  canvas.height = PANEL_H;
  return canvas;
}

export function renderPanel(canvas, scene, t) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, PANEL_W, PANEL_H);
  drawBackdrop(ctx, scene.palette, scene.seed, t);
  // Background dressing, then the hero, then foreground props.
  for (const prop of scene.props) if (prop.y < 290) drawProp(ctx, prop, t);
  drawHero(ctx, scene.hero, scene.palette, t);
  for (const prop of scene.props) if (prop.y >= 290) drawProp(ctx, prop, t);
  drawBubbleColumn(ctx, 64, scene.seed + 31, t);
  drawBubbleColumn(ctx, 502, scene.seed + 77, t + 4);
  // Soft inner vignette so the panel reads as a picture, not a window.
  const vig = ctx.createRadialGradient(280, 240, 210, 280, 250, 430);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(1,8,20,0.42)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

// A found-difference marker: glowing ring with a tick, drawn on both
// panels at the same spot so the pair reads as one find.
export function drawFoundMarker(ctx, x, y, r, age) {
  const pop = age < 0.35 ? 1 + Math.sin((age / 0.35) * Math.PI) * 0.35 : 1;
  const radius = r * pop;
  ctx.save();
  ctx.shadowColor = '#37f2e2';
  ctx.shadowBlur = 16;
  ctx.strokeStyle = '#37f2e2';
  ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, radius - 5, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#eafffb';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x - radius * 0.42, y + 1);
  ctx.lineTo(x - radius * 0.12, y + radius * 0.34);
  ctx.lineTo(x + radius * 0.46, y - radius * 0.36);
  ctx.stroke();
  ctx.restore();
}

// Expanding sonar rings for the hint pulse and miss ripples.
export function drawSonarRings(ctx, x, y, progress, color) {
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const p = progress - i * 0.22;
    if (p <= 0 || p >= 1) continue;
    ctx.globalAlpha = (1 - p) * 0.9;
    ctx.strokeStyle = color;
    ctx.lineWidth = 4 - p * 2;
    ctx.beginPath(); ctx.arc(x, y, 12 + p * 58, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

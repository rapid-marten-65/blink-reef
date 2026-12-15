// Twin magnifier: one lens follows the cursor, its mirror sits at the
// same spot on the other panel, both zoomed — compare fine detail
// without moving your eyes back and forth.

import { MAGNIFIER_RADIUS, MAGNIFIER_ZOOM, PANEL_W, PANEL_H } from './config.js';

export function drawMagnifierLens(ctx, panelCanvas, panelX, panelY, localX, localY) {
  const r = MAGNIFIER_RADIUS;
  const cx = panelX + localX;
  const cy = panelY + localY;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  const srcW = (r * 2) / MAGNIFIER_ZOOM;
  const srcH = (r * 2) / MAGNIFIER_ZOOM;
  ctx.drawImage(
    panelCanvas,
    localX - srcW / 2, localY - srcH / 2, srcW, srcH,
    cx - r, cy - r, r * 2, r * 2,
  );
  ctx.fillStyle = 'rgba(140,240,255,0.07)';
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.restore();
  ctx.save();
  ctx.shadowColor = 'rgba(55,242,226,0.8)';
  ctx.shadowBlur = 14;
  ctx.strokeStyle = '#bdf6ff';
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(cx, cy, r - 5, 0, Math.PI * 2); ctx.stroke();
  // Crosshair tick at the exact compared point.
  ctx.strokeStyle = 'rgba(255,211,92,0.95)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(cx - 10, cy); ctx.lineTo(cx - 3, cy);
  ctx.moveTo(cx + 3, cy); ctx.lineTo(cx + 10, cy);
  ctx.moveTo(cx, cy - 10); ctx.lineTo(cx, cy - 3);
  ctx.moveTo(cx, cy + 3); ctx.lineTo(cx, cy + 10);
  ctx.stroke();
  ctx.restore();
}

export function clampToPanel(localX, localY) {
  return {
    x: Math.max(0, Math.min(PANEL_W, localX)),
    y: Math.max(0, Math.min(PANEL_H, localY)),
  };
}

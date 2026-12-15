// Procedural reef painting: backdrop, light rays, sand and every prop
// kind. All art is vector shapes drawn fresh each frame — no images,
// no fonts, no network — so both panels stay perfectly in sync.

import { PANEL_W, PANEL_H } from './config.js';
import { mulberry32 } from './seeded-random.js';

export function glowDot(ctx, x, y, r, color, alpha = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, (n >> 16) + amt));
  const g = Math.min(255, Math.max(0, ((n >> 8) & 255) + amt));
  const b = Math.min(255, Math.max(0, (n & 255) + amt));
  return `rgb(${r},${g},${b})`;
}

export function drawBackdrop(ctx, palette, seed, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  grad.addColorStop(0, palette.shallow);
  grad.addColorStop(0.35, palette.mid);
  grad.addColorStop(1, palette.deep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  // Sun shafts slanting through the water.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) {
    const x = 40 + i * 118 + Math.sin(t * 0.24 + i * 1.7) * 9;
    const ray = ctx.createLinearGradient(x, 0, x + 90, PANEL_H);
    ray.addColorStop(0, 'rgba(160,240,255,0.10)');
    ray.addColorStop(1, 'rgba(160,240,255,0)');
    ctx.fillStyle = ray;
    ctx.beginPath();
    ctx.moveTo(x, 0); ctx.lineTo(x + 44, 0);
    ctx.lineTo(x + 150, PANEL_H); ctx.lineTo(x + 60, PANEL_H);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  // Distant rock arches and a far-off reef silhouette.
  const rng = mulberry32(seed * 7 + 13);
  ctx.fillStyle = 'rgba(2,16,34,0.55)';
  ctx.beginPath();
  ctx.moveTo(0, 430);
  for (let x = 0; x <= PANEL_W; x += 40) ctx.lineTo(x, 408 - rng() * 58);
  ctx.lineTo(PANEL_W, PANEL_H); ctx.lineTo(0, PANEL_H);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(2,16,34,0.7)';
  ctx.lineWidth = 26;
  ctx.beginPath(); ctx.arc(96, 452, 88, Math.PI, Math.PI * 1.72); ctx.stroke();
  ctx.beginPath(); ctx.arc(486, 462, 74, Math.PI * 1.25, Math.PI * 2); ctx.stroke();

  // Plankton sparkles drifting up.
  for (let i = 0; i < 46; i++) {
    const px = rng() * PANEL_W;
    const py = (rng() * PANEL_H + PANEL_H - ((t * (4 + rng() * 7)) % PANEL_H)) % PANEL_H;
    const tw = 0.25 + 0.55 * Math.abs(Math.sin(t * 1.4 + i * 2.3));
    ctx.fillStyle = `rgba(170,245,255,${(tw * 0.5).toFixed(3)})`;
    ctx.beginPath(); ctx.arc(px, py, 1.3 + rng() * 1.6, 0, Math.PI * 2); ctx.fill();
  }

  // Sandy floor with glowing speckles.
  const sand = ctx.createLinearGradient(0, 428, 0, PANEL_H);
  sand.addColorStop(0, palette.sand);
  sand.addColorStop(1, palette.deep);
  ctx.fillStyle = sand;
  ctx.beginPath();
  ctx.moveTo(0, 452);
  ctx.bezierCurveTo(140, 428, 300, 446, PANEL_W, 436);
  ctx.lineTo(PANEL_W, PANEL_H); ctx.lineTo(0, PANEL_H);
  ctx.closePath(); ctx.fill();
  const speck = mulberry32(seed * 3 + 5);
  for (let i = 0; i < 70; i++) {
    const sx = speck() * PANEL_W;
    const sy = 442 + speck() * 54;
    ctx.fillStyle = speck() > 0.72 ? palette.glow : 'rgba(190,230,255,0.35)';
    ctx.globalAlpha = 0.25 + speck() * 0.5;
    ctx.beginPath(); ctx.arc(sx, sy, 1 + speck() * 1.8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function branch(ctx, x, y, len, angle, width, color, depth) {
  if (depth === 0 || len < 4) {
    glowDot(ctx, x, y, width * 2.6, color, 0.5);
    ctx.fillStyle = shade(color, 46);
    ctx.beginPath(); ctx.arc(x, y, width * 0.85, 0, Math.PI * 2); ctx.fill();
    return;
  }
  const nx = x + Math.cos(angle) * len;
  const ny = y + Math.sin(angle) * len;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(nx, ny); ctx.stroke();
  branch(ctx, nx, ny, len * 0.76, angle - 0.42, width * 0.72, color, depth - 1);
  branch(ctx, nx, ny, len * 0.8, angle + 0.36, width * 0.72, color, depth - 1);
  if (depth > 2) branch(ctx, nx, ny, len * 0.62, angle + 0.02, width * 0.6, color, depth - 1);
}

const PROP_PAINTERS = {
  coral(ctx, p, t) {
    const sway = Math.sin(t * 0.9 + p.phase) * 0.03;
    branch(ctx, p.x, p.y + 16 * p.s, 34 * p.s, -Math.PI / 2 + sway, 9 * p.s, p.color, 4);
    branch(ctx, p.x - 14 * p.s, p.y + 18 * p.s, 24 * p.s, -Math.PI / 2 - 0.5 + sway, 7 * p.s, shade(p.color, -24), 3);
    branch(ctx, p.x + 14 * p.s, p.y + 18 * p.s, 24 * p.s, -Math.PI / 2 + 0.5 + sway, 7 * p.s, shade(p.color, -12), 3);
  },

  fanCoral(ctx, p, t) {
    const sway = Math.sin(t * 0.8 + p.phase) * 3;
    ctx.save();
    ctx.translate(p.x, p.y + 18 * p.s);
    ctx.strokeStyle = p.color;
    ctx.globalAlpha = 0.9;
    for (let i = -6; i <= 6; i++) {
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(i * 4.4 * p.s + sway * 0.4, -30 * p.s, i * 7.4 * p.s + sway, -58 * p.s + Math.abs(i) * 3.4 * p.s);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.55;
    const rings = p.pattern ? [16, 30, 44] : [22, 40];
    for (const r of rings) {
      ctx.beginPath();
      ctx.ellipse(sway * 0.6, -6 * p.s, r * 1.05 * p.s, r * 1.25 * p.s, 0, Math.PI, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  },

  mushroomCoral(ctx, p) {
    ctx.fillStyle = shade(p.color, -30);
    ctx.fillRect(p.x - 5 * p.s, p.y - 6 * p.s, 10 * p.s, 20 * p.s);
    const cap = ctx.createRadialGradient(p.x, p.y - 14 * p.s, 2, p.x, p.y - 8 * p.s, 30 * p.s);
    cap.addColorStop(0, shade(p.color, 52));
    cap.addColorStop(1, p.color);
    ctx.fillStyle = cap;
    ctx.beginPath(); ctx.ellipse(p.x, p.y - 8 * p.s, 30 * p.s, 15 * p.s, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (const [dx, dy] of [[-14, -16], [2, -21], [15, -14]]) {
      ctx.beginPath(); ctx.arc(p.x + dx * p.s, p.y + dy * p.s, 3 * p.s, 0, Math.PI * 2); ctx.fill();
    }
  },

  kelp(ctx, p, t) {
    for (let blade = -1; blade <= 1; blade++) {
      const bx = p.x + blade * 9 * p.s;
      const h = (128 - Math.abs(blade) * 26) * p.s;
      ctx.strokeStyle = blade === 0 ? p.color : shade(p.color, -34);
      ctx.globalAlpha = blade === 0 ? 0.85 : 0.6;
      ctx.lineWidth = 7 * p.s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx, p.y + 60 * p.s);
      for (let i = 1; i <= 5; i++) {
        const yy = p.y + 60 * p.s - (h * i) / 5;
        const xx = bx + Math.sin(t * 1.1 + p.phase + i * 0.9 + blade) * 7 * p.s * (i / 5);
        ctx.lineTo(xx, yy);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  },

  anemone(ctx, p, t) {
    glowDot(ctx, p.x, p.y, 40 * p.s, p.color, 0.35);
    ctx.fillStyle = shade(p.color, -44);
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 12 * p.s, 24 * p.s, 13 * p.s, 0, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 17; i++) {
      const a = Math.PI + (i / 16) * Math.PI;
      const len = (24 + (i % 3) * 6) * p.s;
      const sway = Math.sin(t * 2 + p.phase + i * 0.8) * 4;
      const tx = p.x + Math.cos(a) * len + sway;
      const ty = p.y + 8 * p.s + Math.sin(a) * len * 0.82;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 4.4 * p.s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p.x + Math.cos(a) * 8 * p.s, p.y + 10 * p.s);
      ctx.quadraticCurveTo(p.x + Math.cos(a) * len * 0.6, p.y - 4 * p.s, tx, ty);
      ctx.stroke();
      ctx.fillStyle = shade(p.color, 60);
      ctx.beginPath(); ctx.arc(tx, ty, 3.2 * p.s, 0, Math.PI * 2); ctx.fill();
    }
  },

  jelly(ctx, p, t) {
    const bob = Math.sin(t * 1.5 + p.phase) * 5;
    const pulse = 1 + Math.sin(t * 2.6 + p.phase) * 0.05;
    const x = p.x, y = p.y + bob, s = p.s * pulse;
    glowDot(ctx, x, y, 52 * s, p.color, 0.4);
    // Tentacles first, dome over them.
    for (let i = -3; i <= 3; i++) {
      ctx.strokeStyle = p.color;
      ctx.globalAlpha = 0.65;
      ctx.lineWidth = 3 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + i * 8 * s, y + 8 * s);
      for (let k = 1; k <= 4; k++) {
        ctx.lineTo(
          x + i * 8 * s + Math.sin(t * 2.2 + p.phase + k * 1.2 + i) * 6 * s,
          y + 8 * s + k * 13 * s,
        );
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    const dome = ctx.createRadialGradient(x - 10 * s, y - 16 * s, 4, x, y, 38 * s);
    dome.addColorStop(0, shade(p.color, 74));
    dome.addColorStop(0.65, p.color);
    dome.addColorStop(1, shade(p.color, -36));
    ctx.fillStyle = dome;
    ctx.beginPath();
    ctx.ellipse(x, y + 6 * s, 34 * s, 30 * s, 0, Math.PI, Math.PI * 2);
    ctx.quadraticCurveTo(x, y + 16 * s, x - 34 * s, y + 6 * s);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (const [dx, dy, r] of [[-16, -12, 4], [4, -20, 5], [18, -8, 3.4]]) {
      ctx.globalAlpha = 0.55;
      ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // A sleepy face sells the garden.
    ctx.fillStyle = '#06203a';
    ctx.beginPath(); ctx.arc(x - 9 * s, y - 2 * s, 2.6 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 9 * s, y - 2 * s, 2.6 * s, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#06203a';
    ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.arc(x, y + 3 * s, 5 * s, 0.25, Math.PI - 0.25); ctx.stroke();
  },

  lantern(ctx, p, t) {
    const sway = Math.sin(t * 1.3 + p.phase) * 4;
    ctx.strokeStyle = 'rgba(120,220,200,0.7)';
    ctx.lineWidth = 3 * p.s;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 52 * p.s);
    ctx.quadraticCurveTo(p.x + sway, p.y - 26 * p.s, p.x + sway, p.y - 12 * p.s);
    ctx.stroke();
    const x = p.x + sway, y = p.y;
    if (p.lit) glowDot(ctx, x, y, 46 * p.s, p.color, 0.75);
    const bulb = ctx.createRadialGradient(x - 4 * p.s, y - 6 * p.s, 2, x, y, 20 * p.s);
    bulb.addColorStop(0, p.lit ? '#ffffff' : '#5a6b7a');
    bulb.addColorStop(0.5, p.lit ? p.color : '#33424f');
    bulb.addColorStop(1, p.lit ? shade(p.color, -50) : '#1c2833');
    ctx.fillStyle = bulb;
    ctx.beginPath();
    ctx.moveTo(x, y - 20 * p.s);
    ctx.bezierCurveTo(x + 17 * p.s, y - 8 * p.s, x + 15 * p.s, y + 14 * p.s, x, y + 20 * p.s);
    ctx.bezierCurveTo(x - 15 * p.s, y + 14 * p.s, x - 17 * p.s, y - 8 * p.s, x, y - 20 * p.s);
    ctx.fill();
    ctx.strokeStyle = 'rgba(10,40,60,0.55)';
    ctx.lineWidth = 1.6 * p.s;
    for (const off of [-9, 0, 9]) {
      ctx.beginPath();
      ctx.moveTo(x + off * p.s, y - 17 * p.s);
      ctx.quadraticCurveTo(x + off * 1.5 * p.s, y, x + off * 0.6 * p.s, y + 18 * p.s);
      ctx.stroke();
    }
  },

  fish(ctx, p, t) {
    const swim = Math.sin(t * 2.4 + p.phase) * 4;
    const x = p.x + swim, y = p.y + Math.sin(t * 1.8 + p.phase) * 3, s = p.s;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(p.flip, 1);
    const wag = Math.sin(t * 9 + p.phase) * 5;
    ctx.fillStyle = shade(p.color, -26);
    ctx.beginPath();
    ctx.moveTo(-16 * s, 0);
    ctx.lineTo(-30 * s, -11 * s + wag);
    ctx.lineTo(-27 * s, 0);
    ctx.lineTo(-30 * s, 11 * s + wag);
    ctx.closePath(); ctx.fill();
    const body = ctx.createLinearGradient(0, -12 * s, 0, 12 * s);
    body.addColorStop(0, shade(p.color, 44));
    body.addColorStop(1, shade(p.color, -30));
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(0, 0, 21 * s, 11.5 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.ellipse(-2 * s, 0, 4.4 * s, 10.6 * s, 0.16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = shade(p.color, 20);
    ctx.beginPath(); ctx.ellipse(1 * s, -11 * s, 8 * s, 4.6 * s, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#06203a';
    ctx.beginPath(); ctx.arc(13 * s, -2.4 * s, 2.7 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(14 * s, -3.4 * s, 1 * s, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },

  turtleSmall(ctx, p, t) {
    const x = p.x, y = p.y + Math.sin(t * 1.6 + p.phase) * 4, s = p.s;
    ctx.save(); ctx.translate(x, y); ctx.scale(p.flip, 1);
    ctx.fillStyle = '#2e8f6e';
    for (const [fx, fy, rot] of [[-16, 14, 0.7], [18, 15, -0.6], [-20, -10, -0.8]]) {
      ctx.save(); ctx.translate(fx * s, fy * s); ctx.rotate(rot + Math.sin(t * 3 + p.phase) * 0.18);
      ctx.beginPath(); ctx.ellipse(0, 0, 13 * s, 5.6 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    const shell = ctx.createRadialGradient(-6 * s, -10 * s, 4, 0, 0, 34 * s);
    shell.addColorStop(0, '#57c98d'); shell.addColorStop(1, '#1d6b4c');
    ctx.fillStyle = shell;
    ctx.beginPath(); ctx.ellipse(0, 0, 30 * s, 21 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(8,60,40,0.65)'; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.ellipse(0, 0, 19 * s, 12.5 * s, 0, 0, Math.PI * 2); ctx.stroke();
    if (p.pattern) {
      ctx.fillStyle = '#ffd35c';
      for (const [dx, dy] of [[-13, -6], [0, -11], [13, -6], [-7, 5], [8, 5]]) {
        ctx.beginPath(); ctx.arc(dx * s, dy * s, 3.4 * s, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.fillStyle = '#3fae7c';
    ctx.beginPath(); ctx.arc(33 * s, -4 * s, 9.5 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#06203a';
    ctx.beginPath(); ctx.arc(36 * s, -6 * s, 2.2 * s, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },

  seahorse(ctx, p, t) {
    const x = p.x, y = p.y + Math.sin(t * 1.7 + p.phase) * 4, s = p.s;
    ctx.save(); ctx.translate(x, y); ctx.scale(p.flip, 1);
    const body = ctx.createLinearGradient(0, -40 * s, 0, 44 * s);
    body.addColorStop(0, shade(p.color, 40)); body.addColorStop(1, shade(p.color, -34));
    ctx.strokeStyle = body; ctx.lineCap = 'round';
    ctx.lineWidth = 12 * s;
    ctx.beginPath();
    ctx.moveTo(4 * s, -34 * s);
    ctx.bezierCurveTo(-12 * s, -12 * s, -8 * s, 10 * s, 6 * s, 24 * s);
    ctx.bezierCurveTo(18 * s, 36 * s, 8 * s, 50 * s, -4 * s, 44 * s);
    ctx.stroke();
    if (p.pattern) {
      ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2.4 * s;
      for (let i = 0; i < 5; i++) {
        const yy = (-22 + i * 13) * s;
        ctx.beginPath(); ctx.moveTo(-11 * s, yy); ctx.quadraticCurveTo(0, yy + 5 * s, 10 * s, yy); ctx.stroke();
      }
    }
    // Dorsal fin, coronet, snout.
    ctx.fillStyle = shade(p.color, 26);
    ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.ellipse(-15 * s, -4 * s, 12 * s, 6 * s, -0.7 + Math.sin(t * 8 + p.phase) * 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.arc(6 * s, -38 * s, 10.5 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(12 * s, -42 * s, 17 * s, 6.5 * s);
    ctx.fillStyle = shade(p.color, 30);
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.arc((-2 + i * 5) * s, (-50 - (i % 2) * 4) * s, 3.4 * s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#06203a';
    ctx.beginPath(); ctx.arc(9 * s, -40 * s, 2.4 * s, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },

  chest(ctx, p, t) {
    const x = p.x, y = p.y, s = p.s;
    glowDot(ctx, x, y - 8 * s, 52 * s, '#ffd35c', 0.4);
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(x - 30 * s, y - 6 * s, 60 * s, 30 * s);
    ctx.fillStyle = '#7d5229';
    ctx.beginPath(); ctx.ellipse(x, y - 6 * s, 30 * s, 15 * s, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(40,22,8,0.7)'; ctx.lineWidth = 2 * s;
    for (const off of [-18, 0, 18]) {
      ctx.beginPath(); ctx.moveTo(x + off * s, y - 20 * s); ctx.lineTo(x + off * s, y + 24 * s); ctx.stroke();
    }
    // Gems spilling over the rim — the pattern difference swaps the set.
    const gems = p.pattern
      ? ['#ff5c7a', '#37f2e2', '#ffd35c', '#9a7bff', '#8affc1']
      : ['#37f2e2', '#ffd35c', '#ff5c7a', '#8affc1', '#9a7bff'];
    gems.forEach((c, i) => {
      const gx = x + (-22 + i * 11) * s;
      const gy = y - 16 * s - Math.abs(Math.sin(t * 2 + i * 1.9)) * 3;
      glowDot(ctx, gx, gy, 13 * s, c, 0.65);
      ctx.fillStyle = c;
      ctx.save(); ctx.translate(gx, gy); ctx.rotate(Math.PI / 4);
      ctx.fillRect(-4.6 * s, -4.6 * s, 9.2 * s, 9.2 * s); ctx.restore();
    });
    ctx.fillStyle = '#ffd35c';
    ctx.fillRect(x - 6 * s, y - 8 * s, 12 * s, 15 * s);
    ctx.fillStyle = '#6b4423';
    ctx.beginPath(); ctx.arc(x, y - 1 * s, 3 * s, 0, Math.PI * 2); ctx.fill();
  },

  star(ctx, p) {
    const x = p.x, y = p.y, s = p.s;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = (i % 2 === 0 ? 19 : 8.4) * s;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.82;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (const [dx, dy] of [[0, -9], [-8, 2], [8, 2], [0, 3]]) {
      ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, 2 * s, 0, Math.PI * 2); ctx.fill();
    }
  },

  rock(ctx, p) {
    const x = p.x, y = p.y, s = p.s;
    const g = ctx.createLinearGradient(x, y - 30 * s, x, y + 22 * s);
    g.addColorStop(0, '#3d5a73'); g.addColorStop(1, '#16283a');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - 34 * s, y + 20 * s);
    ctx.lineTo(x - 24 * s, y - 14 * s);
    ctx.lineTo(x - 4 * s, y - 30 * s);
    ctx.lineTo(x + 22 * s, y - 18 * s);
    ctx.lineTo(x + 34 * s, y + 20 * s);
    ctx.closePath(); ctx.fill();
    if (!p.pattern) {
      // Glowing runes appear in the altered panel.
      ctx.strokeStyle = '#37f2e2'; ctx.lineWidth = 2.4 * s; ctx.lineCap = 'round';
      glowDot(ctx, x, y - 4 * s, 26 * s, '#37f2e2', 0.4);
      ctx.beginPath();
      ctx.moveTo(x - 12 * s, y + 8 * s); ctx.lineTo(x - 4 * s, y - 12 * s); ctx.lineTo(x + 4 * s, y + 8 * s);
      ctx.moveTo(x - 8 * s, y - 2 * s); ctx.lineTo(x, y - 2 * s);
      ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(140,200,230,0.35)'; ctx.lineWidth = 2 * s;
      ctx.beginPath(); ctx.moveTo(x - 20 * s, y + 6 * s); ctx.lineTo(x - 2 * s, y - 20 * s); ctx.stroke();
    }
  },

  clam(ctx, p, t) {
    const x = p.x, y = p.y, s = p.s;
    const open = 0.5 + Math.sin(t * 1.1 + p.phase) * 0.07;
    ctx.fillStyle = '#8a6bc9';
    ctx.beginPath(); ctx.ellipse(x, y + 8 * s, 27 * s, 13 * s, 0, 0, Math.PI); ctx.fill();
    ctx.save(); ctx.translate(x - 24 * s, y + 6 * s); ctx.rotate(-open);
    ctx.fillStyle = '#a884dd';
    ctx.beginPath(); ctx.ellipse(24 * s, 0, 27 * s, 13 * s, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(60,36,110,0.6)'; ctx.lineWidth = 2 * s;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.arc(24 * s, 0, (8 + i * 6) * s, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    }
    ctx.restore();
    const pearl = p.pattern ? '#ffffff' : '#ffd35c';
    glowDot(ctx, x + 4 * s, y - 2 * s, 20 * s, pearl, 0.8);
    const pg = ctx.createRadialGradient(x + 1 * s, y - 6 * s, 1, x + 4 * s, y - 2 * s, 10 * s);
    pg.addColorStop(0, '#ffffff'); pg.addColorStop(1, pearl);
    ctx.fillStyle = pg;
    ctx.beginPath(); ctx.arc(x + 4 * s, y - 2 * s, 9.5 * s, 0, Math.PI * 2); ctx.fill();
  },

  crab(ctx, p, t) {
    const x = p.x, y = p.y, s = p.s;
    ctx.strokeStyle = shade(p.color, -26); ctx.lineWidth = 3.4 * s; ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const wig = Math.sin(t * 6 + p.phase + i * 1.4 + side) * 2.4;
        ctx.beginPath();
        ctx.moveTo(x + side * 13 * s, y + 4 * s);
        ctx.lineTo(x + side * (24 + i * 3) * s, y + (2 + i * 5) * s + wig);
        ctx.lineTo(x + side * (30 + i * 4) * s, y + (12 + i * 3) * s);
        ctx.stroke();
      }
      // Claws up.
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(x + side * 24 * s, y - 14 * s, 9 * s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0a2c4d';
      ctx.beginPath();
      ctx.moveTo(x + side * 24 * s, y - 14 * s);
      ctx.lineTo(x + side * 34 * s, y - 20 * s);
      ctx.lineTo(x + side * 33 * s, y - 8 * s);
      ctx.closePath(); ctx.fill();
    }
    const shell = ctx.createRadialGradient(x - 6 * s, y - 10 * s, 3, x, y, 26 * s);
    shell.addColorStop(0, shade(p.color, 42)); shell.addColorStop(1, shade(p.color, -28));
    ctx.fillStyle = shell;
    ctx.beginPath(); ctx.ellipse(x, y, 21 * s, 14 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#06203a'; ctx.lineWidth = 2.4 * s;
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(x + side * 6 * s, y - 12 * s); ctx.lineTo(x + side * 7 * s, y - 20 * s); ctx.stroke();
      ctx.fillStyle = '#06203a';
      ctx.beginPath(); ctx.arc(x + side * 7 * s, y - 21 * s, 3 * s, 0, Math.PI * 2); ctx.fill();
    }
  },

  shell(ctx, p) {
    const x = p.x, y = p.y, s = p.s;
    const g = ctx.createRadialGradient(x - 6 * s, y - 8 * s, 3, x, y, 24 * s);
    g.addColorStop(0, shade(p.color, 56)); g.addColorStop(1, shade(p.color, -26));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x, y + 12 * s);
    for (let i = 0; i <= 6; i++) {
      const a = Math.PI + (i / 6) * Math.PI;
      ctx.lineTo(x + Math.cos(a) * 21 * s, y + 12 * s + Math.sin(a) * 24 * s);
    }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,40,70,0.5)'; ctx.lineWidth = 2 * s;
    for (let i = 1; i < 6; i++) {
      const a = Math.PI + (i / 6) * Math.PI;
      ctx.beginPath(); ctx.moveTo(x, y + 12 * s);
      ctx.lineTo(x + Math.cos(a) * 20 * s, y + 12 * s + Math.sin(a) * 23 * s); ctx.stroke();
    }
  },

  urchin(ctx, p, t) {
    const x = p.x, y = p.y, s = p.s;
    ctx.strokeStyle = '#241a3d'; ctx.lineWidth = 2.6 * s; ctx.lineCap = 'round';
    for (let i = 0; i < 15; i++) {
      const a = Math.PI + (i / 14) * Math.PI;
      const len = (20 + (i % 3) * 5) * s;
      ctx.beginPath(); ctx.moveTo(x, y + 6 * s);
      ctx.lineTo(x + Math.cos(a) * len, y + 6 * s + Math.sin(a) * len); ctx.stroke();
    }
    ctx.fillStyle = '#372a5c';
    ctx.beginPath(); ctx.ellipse(x, y + 4 * s, 15 * s, 11 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff5c7a';
    ctx.globalAlpha = 0.65 + Math.sin(t * 3 + p.phase) * 0.3;
    ctx.beginPath(); ctx.arc(x, y, 3.4 * s, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  },

  bubbleRing(ctx, p, t) {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + t * 0.35;
      const bx = p.x + Math.cos(a) * 26 * p.s;
      const by = p.y + Math.sin(a) * 20 * p.s;
      ctx.strokeStyle = 'rgba(200,245,255,0.9)';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(bx, by, 6.5 * p.s, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.arc(bx - 2 * p.s, by - 2 * p.s, 1.7 * p.s, 0, Math.PI * 2); ctx.fill();
    }
  },
};

export function drawProp(ctx, prop, t) {
  const painter = PROP_PAINTERS[prop.kind];
  if (painter) painter(ctx, prop, t);
}

// A column of rising bubbles at a fixed x — pure dressing.
export function drawBubbleColumn(ctx, x, seed, t) {
  const rng = mulberry32(seed);
  for (let i = 0; i < 7; i++) {
    const speed = 16 + rng() * 22;
    const y = PANEL_H - ((rng() * PANEL_H + t * speed) % (PANEL_H + 30));
    const bx = x + Math.sin(t * 1.6 + i * 2.1) * 6 + jitterSeed(rng);
    const r = 2.6 + rng() * 4.6;
    ctx.strokeStyle = 'rgba(190,240,255,0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(bx, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath(); ctx.arc(bx - r * 0.35, y - r * 0.35, r * 0.26, 0, Math.PI * 2); ctx.fill();
  }
}

function jitterSeed(rng) {
  return (rng() * 2 - 1) * 9;
}

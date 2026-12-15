// The six reef heroes, one per level, drawn big and glowing at the
// centre of each panel. Each reads the same hero details (eye colour,
// glow-spot count, belly stripe, accent, crown) so a difference can
// quietly change any one of them.

import { glowDot, shade } from './reef-art.js';

function glowSpots(ctx, spots, count, color, t) {
  spots.slice(0, count).forEach(([x, y, r], i) => {
    const pulse = 0.75 + Math.sin(t * 2.4 + i * 1.6) * 0.25;
    glowDot(ctx, x, y, r * 3.1, color, 0.55 * pulse);
    ctx.fillStyle = '#eafffb';
    ctx.globalAlpha = pulse;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  });
}

function heroEye(ctx, x, y, r, color) {
  glowDot(ctx, x, y, r * 3.4, color, 0.8);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#04182e';
  ctx.beginPath(); ctx.arc(x + r * 0.18, y, r * 0.52, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.34, r * 0.3, 0, Math.PI * 2); ctx.fill();
}

function flowerCrown(ctx, x, y, accent) {
  for (let i = 0; i < 5; i++) {
    const fx = x + (i - 2) * 17;
    const fy = y - Math.abs(i - 2) * -4 - 6 + Math.abs(i - 2) * 3;
    for (let petal = 0; petal < 5; petal++) {
      const a = (petal / 5) * Math.PI * 2;
      ctx.fillStyle = i % 2 ? accent : '#ff8ad8';
      ctx.beginPath();
      ctx.arc(fx + Math.cos(a) * 6, fy + Math.sin(a) * 6, 5.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffd35c';
    ctx.beginPath(); ctx.arc(fx, fy, 3.6, 0, Math.PI * 2); ctx.fill();
  }
}

const HERO_PAINTERS = {
  whale(ctx, hero, palette, t) {
    const bob = Math.sin(t * 0.9) * 6;
    const cx = 278, cy = 212 + bob;
    glowDot(ctx, cx, cy, 215, palette.glow, 0.22);
    // Tail fluke sweeping behind.
    const sweep = Math.sin(t * 1.5) * 13;
    ctx.fillStyle = shade(palette.shallow, 52);
    ctx.beginPath();
    ctx.moveTo(cx - 150, cy - 8);
    ctx.bezierCurveTo(cx - 196, cy - 52 + sweep, cx - 224, cy - 58 + sweep, cx - 232, cy - 30 + sweep);
    ctx.bezierCurveTo(cx - 206, cy - 16 + sweep, cx - 198, cy - 6 + sweep, cx - 196, cy + 2 + sweep);
    ctx.bezierCurveTo(cx - 204, cy + 22 + sweep, cx - 220, cy + 40 + sweep, cx - 228, cy + 52 + sweep);
    ctx.bezierCurveTo(cx - 196, cy + 44 + sweep, cx - 168, cy + 26, cx - 148, cy + 14);
    ctx.closePath(); ctx.fill();
    // Body.
    const body = ctx.createLinearGradient(cx, cy - 86, cx, cy + 86);
    body.addColorStop(0, shade(palette.shallow, 66));
    body.addColorStop(0.55, shade(palette.shallow, 8));
    body.addColorStop(1, shade(palette.mid, 6));
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(cx - 162, cy - 4);
    ctx.bezierCurveTo(cx - 120, cy - 78, cx - 20, cy - 96, cx + 74, cy - 80);
    ctx.bezierCurveTo(cx + 152, cy - 66, cx + 178, cy - 22, cx + 172, cy + 16);
    ctx.bezierCurveTo(cx + 164, cy + 62, cx + 96, cy + 84, cx + 8, cy + 82);
    ctx.bezierCurveTo(cx - 84, cy + 80, cx - 150, cy + 44, cx - 162, cy - 4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(160,240,255,0.5)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cx - 150, cy - 22);
    ctx.bezierCurveTo(cx - 104, cy - 76, cx - 16, cy - 94, cx + 74, cy - 79);
    ctx.bezierCurveTo(cx + 140, cy - 66, cx + 172, cy - 30, cx + 172, cy + 8);
    ctx.stroke();
    // Pale belly with throat grooves; the stripe difference erases them.
    ctx.fillStyle = 'rgba(214,246,255,0.88)';
    ctx.beginPath();
    ctx.moveTo(cx - 96, cy + 52);
    ctx.bezierCurveTo(cx - 10, cy + 84, cx + 110, cy + 80, cx + 164, cy + 26);
    ctx.bezierCurveTo(cx + 110, cy + 56, cx - 20, cy + 62, cx - 96, cy + 52);
    ctx.fill();
    if (hero.stripe) {
      ctx.strokeStyle = 'rgba(70,140,180,0.55)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(cx - 60 + i * 44, cy + 66 - i * 3);
        ctx.quadraticCurveTo(cx - 30 + i * 44, cy + 50 - i * 4, cx + 6 + i * 42, cy + 40 - i * 6);
        ctx.stroke();
      }
    }
    // Pectoral fin in the accent colour.
    ctx.save();
    ctx.translate(cx + 52, cy + 56);
    ctx.rotate(0.62 + Math.sin(t * 1.5) * 0.1);
    const fin = ctx.createLinearGradient(0, 0, 0, 74);
    fin.addColorStop(0, hero.accent); fin.addColorStop(1, shade(hero.accent, -46));
    ctx.fillStyle = fin;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(26, 18, 30, 52, 8, 78);
    ctx.bezierCurveTo(-12, 52, -14, 20, 0, 0);
    ctx.fill();
    ctx.restore();
    glowSpots(ctx, [
      [cx - 118, cy - 34, 5], [cx - 74, cy - 52, 6], [cx - 28, cy - 40, 5],
      [cx - 92, cy + 4, 4.4], [cx - 44, cy - 8, 4.8], [cx + 2, cy - 56, 4.2],
      [cx - 128, cy + 16, 4], [cx + 40, cy - 34, 4],
    ], hero.spots + 3, palette.glow, t);
    // Smile, cheek blush, eye, spout bubbles.
    ctx.strokeStyle = 'rgba(4,32,58,0.75)';
    ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx + 128, cy + 6, 26, 0.35, Math.PI * 0.62); ctx.stroke();
    ctx.fillStyle = 'rgba(255,138,190,0.5)';
    ctx.beginPath(); ctx.ellipse(cx + 104, cy + 22, 15, 9, 0, 0, Math.PI * 2); ctx.fill();
    heroEye(ctx, cx + 116, cy - 18, 9.5, hero.eye);
    for (let i = 0; i < 6; i++) {
      const rise = ((t * 26 + i * 23) % 92);
      const bx = cx + 84 + Math.sin(t * 2 + i * 2.2) * 9 + i * 3;
      const by = cy - 84 - rise;
      ctx.strokeStyle = 'rgba(200,245,255,0.8)';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(bx, by, 3.4 + i * 0.9, 0, Math.PI * 2); ctx.stroke();
    }
    if (hero.crown) flowerCrown(ctx, cx + 84, cy - 82, hero.accent);
  },

  jellyQueen(ctx, hero, palette, t) {
    const bob = Math.sin(t * 1.2) * 7;
    const cx = 280, cy = 196 + bob;
    const pulse = 1 + Math.sin(t * 2.2) * 0.035;
    glowDot(ctx, cx, cy, 205, palette.accent, 0.26);
    // Long tentacles.
    for (let i = -5; i <= 5; i++) {
      ctx.strokeStyle = i % 2 ? palette.violet : palette.accent;
      ctx.globalAlpha = 0.62;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + i * 17 * pulse, cy + 34);
      for (let k = 1; k <= 5; k++) {
        ctx.lineTo(
          cx + i * 17 + Math.sin(t * 1.9 + k * 1.15 + i * 0.9) * 13,
          cy + 34 + k * 27,
        );
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // Ribbon oral arms in the accent colour.
    for (let i = -1; i <= 1; i++) {
      ctx.strokeStyle = hero.accent;
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.moveTo(cx + i * 24, cy + 26);
      ctx.bezierCurveTo(
        cx + i * 34 + Math.sin(t * 2 + i) * 10, cy + 74,
        cx + i * 16 - Math.sin(t * 2 + i) * 12, cy + 112,
        cx + i * 28, cy + 142,
      );
      ctx.stroke();
    }
    // Dome.
    const dome = ctx.createRadialGradient(cx - 34, cy - 58, 10, cx, cy, 118 * pulse);
    dome.addColorStop(0, shade(palette.accent, 78));
    dome.addColorStop(0.6, palette.accent);
    dome.addColorStop(1, shade(palette.violet, -18));
    ctx.fillStyle = dome;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 22, 104 * pulse, 92 * pulse, 0, Math.PI, Math.PI * 2);
    ctx.bezierCurveTo(cx + 66, cy + 52, cx - 66, cy + 52, cx - 104 * pulse, cy + 22);
    ctx.fill();
    glowSpots(ctx, [
      [cx - 58, cy - 34, 6], [cx - 14, cy - 58, 7], [cx + 36, cy - 44, 6],
      [cx + 66, cy - 12, 5], [cx - 74, cy + 2, 5], [cx + 8, cy - 18, 5.4],
      [cx - 34, cy - 8, 4.6], [cx + 52, cy - 62, 4.4],
    ], hero.spots + 2, palette.glow, t);
    if (hero.stripe) {
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 16, 88 * pulse, 74 * pulse, 0, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    }
    heroEye(ctx, cx - 30, cy + 2, 8.5, hero.eye);
    heroEye(ctx, cx + 30, cy + 2, 8.5, hero.eye);
    ctx.strokeStyle = 'rgba(20,8,50,0.8)';
    ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx, cy + 14, 14, 0.3, Math.PI - 0.3); ctx.stroke();
    ctx.fillStyle = 'rgba(255,160,220,0.55)';
    ctx.beginPath(); ctx.ellipse(cx - 54, cy + 16, 14, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 54, cy + 16, 14, 8, 0, 0, Math.PI * 2); ctx.fill();
    // Crown of glow pearls, always worn; flower crown is the difference.
    for (let i = 0; i < 7; i++) {
      const a = Math.PI + (i / 6) * Math.PI;
      glowDot(ctx, cx + Math.cos(a) * 62, cy - 66 + Math.sin(a) * 22, 13, palette.glow, 0.8);
    }
    if (hero.crown) flowerCrown(ctx, cx, cy - 96, hero.accent);
  },

  turtle(ctx, hero, palette, t) {
    const bob = Math.sin(t * 1.0) * 5;
    const cx = 272, cy = 214 + bob;
    glowDot(ctx, cx, cy, 205, palette.glow, 0.2);
    ctx.fillStyle = '#2e8f6e';
    const paddle = Math.sin(t * 2.2) * 0.16;
    for (const [fx, fy, rot, len] of [[-96, 52, 0.75, 58], [96, 58, -0.55, 62], [-110, -38, -0.85, 48]]) {
      ctx.save(); ctx.translate(cx + fx, cy + fy); ctx.rotate(rot + paddle);
      ctx.beginPath(); ctx.ellipse(0, 0, len / 2, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    // Front flipper carries the accent.
    ctx.save(); ctx.translate(cx + 78, cy + 58); ctx.rotate(-0.5 - paddle);
    ctx.fillStyle = hero.accent;
    ctx.beginPath(); ctx.ellipse(16, 0, 34, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    const shell = ctx.createRadialGradient(cx - 30, cy - 44, 12, cx, cy, 150);
    shell.addColorStop(0, '#63d69b'); shell.addColorStop(0.65, '#2f9e6e'); shell.addColorStop(1, '#175c40');
    ctx.fillStyle = shell;
    ctx.beginPath(); ctx.ellipse(cx, cy, 128, 84, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(7,54,36,0.7)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(cx, cy, 92, 57, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, cy, 48, 30, 0, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.4;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 48, cy + Math.sin(a) * 30);
      ctx.lineTo(cx + Math.cos(a) * 92, cy + Math.sin(a) * 57);
      ctx.stroke();
    }
    if (hero.stripe) {
      ctx.strokeStyle = '#ffd35c'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.ellipse(cx, cy, 116, 73, 0, Math.PI * 0.08, Math.PI * 0.92); ctx.stroke();
    }
    glowSpots(ctx, [
      [cx - 66, cy - 30, 6], [cx - 16, cy - 46, 6.6], [cx + 38, cy - 34, 6],
      [cx - 42, cy + 18, 5.4], [cx + 22, cy + 24, 5.4], [cx + 70, cy + 6, 5],
      [cx - 88, cy + 8, 4.6], [cx + 4, cy - 6, 5],
    ], hero.spots + 2, palette.glow, t);
    // Head.
    ctx.fillStyle = '#3fae7c';
    ctx.beginPath(); ctx.ellipse(cx + 140, cy - 18, 34, 27, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,170,150,0.55)';
    ctx.beginPath(); ctx.ellipse(cx + 150, cy - 2, 12, 7.5, 0, 0, Math.PI * 2); ctx.fill();
    heroEye(ctx, cx + 150, cy - 26, 8.5, hero.eye);
    ctx.strokeStyle = 'rgba(6,44,30,0.8)'; ctx.lineWidth = 3.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx + 152, cy - 8, 12, 0.3, Math.PI * 0.66); ctx.stroke();
    if (hero.crown) flowerCrown(ctx, cx + 138, cy - 52, hero.accent);
  },

  manta(ctx, hero, palette, t) {
    const bob = Math.sin(t * 1.1) * 6;
    const cx = 280, cy = 206 + bob;
    const flap = Math.sin(t * 1.7) * 22;
    glowDot(ctx, cx, cy, 215, palette.glow, 0.2);
    // Tail with accent tip.
    ctx.strokeStyle = shade(palette.shallow, 26);
    ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy + 62);
    ctx.bezierCurveTo(cx + 16, cy + 96, cx - 14, cy + 118, cx + 4, cy + 140);
    ctx.stroke();
    glowDot(ctx, cx + 4, cy + 142, 22, hero.accent, 0.9);
    ctx.fillStyle = hero.accent;
    ctx.beginPath(); ctx.arc(cx + 4, cy + 142, 7, 0, Math.PI * 2); ctx.fill();
    // Wings.
    const wing = ctx.createLinearGradient(cx, cy - 70, cx, cy + 80);
    wing.addColorStop(0, shade(palette.shallow, 72));
    wing.addColorStop(0.6, shade(palette.shallow, 14));
    wing.addColorStop(1, shade(palette.mid, 10));
    ctx.fillStyle = wing;
    ctx.beginPath();
    ctx.moveTo(cx - 208, cy - 6 - flap);
    ctx.bezierCurveTo(cx - 130, cy - 66, cx - 40, cy - 78, cx, cy - 72);
    ctx.bezierCurveTo(cx + 40, cy - 78, cx + 130, cy - 66, cx + 208, cy - 6 - flap);
    ctx.bezierCurveTo(cx + 140, cy + 34, cx + 62, cy + 66, cx, cy + 70);
    ctx.bezierCurveTo(cx - 62, cy + 66, cx - 140, cy + 34, cx - 208, cy - 6 - flap);
    ctx.fill();
    // Pale belly.
    ctx.fillStyle = 'rgba(220,246,255,0.9)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 34, 74, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    if (hero.stripe) {
      ctx.strokeStyle = 'rgba(80,150,200,0.6)'; ctx.lineWidth = 4;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.ellipse(cx, cy + 30 + i * 10, 52 - i * 10, 20 - i * 4, 0, Math.PI * 0.1, Math.PI * 0.9);
        ctx.stroke();
      }
    }
    glowSpots(ctx, [
      [cx - 150, cy - 26 - flap * 0.6, 5.6], [cx - 98, cy - 44, 6.2], [cx - 44, cy - 52, 5.6],
      [cx + 44, cy - 52, 5.6], [cx + 98, cy - 44, 6.2], [cx + 150, cy - 26 - flap * 0.6, 5.6],
      [cx - 122, cy + 2, 4.8], [cx + 122, cy + 2, 4.8], [cx, cy - 58, 5],
    ], hero.spots + 3, palette.glow, t);
    heroEye(ctx, cx - 44, cy + 6, 8, hero.eye);
    heroEye(ctx, cx + 44, cy + 6, 8, hero.eye);
    ctx.strokeStyle = 'rgba(6,34,64,0.8)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx, cy + 22, 17, 0.35, Math.PI - 0.35); ctx.stroke();
    ctx.fillStyle = 'rgba(255,150,190,0.5)';
    ctx.beginPath(); ctx.ellipse(cx - 68, cy + 20, 13, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 68, cy + 20, 13, 8, 0, 0, Math.PI * 2); ctx.fill();
    if (hero.crown) flowerCrown(ctx, cx, cy - 80, hero.accent);
  },

  seahorse(ctx, hero, palette, t) {
    const bob = Math.sin(t * 1.2) * 6;
    const cx = 278, cy = 222 + bob;
    glowDot(ctx, cx, cy, 195, palette.glow, 0.22);
    const body = ctx.createLinearGradient(cx, cy - 140, cx, cy + 150);
    body.addColorStop(0, shade(palette.accent2, 34));
    body.addColorStop(0.55, palette.accent2);
    body.addColorStop(1, shade(palette.accent, -8));
    ctx.strokeStyle = body;
    ctx.lineCap = 'round';
    ctx.lineWidth = 52;
    ctx.beginPath();
    ctx.moveTo(cx + 16, cy - 108);
    ctx.bezierCurveTo(cx - 44, cy - 44, cx - 30, cy + 34, cx + 22, cy + 78);
    ctx.bezierCurveTo(cx + 66, cy + 114, cx + 34, cy + 158, cx - 16, cy + 138);
    ctx.stroke();
    // Belly rings; the stripe difference removes them.
    if (hero.stripe) {
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 6;
      for (let i = 0; i < 6; i++) {
        const yy = cy - 72 + i * 34;
        const xx = cx - 16 + Math.sin(i * 0.9) * 12;
        ctx.beginPath();
        ctx.moveTo(xx - 26, yy);
        ctx.quadraticCurveTo(xx, yy + 13, xx + 26, yy);
        ctx.stroke();
      }
    }
    // Dorsal fin fluttering.
    ctx.save();
    ctx.translate(cx - 46, cy - 6);
    ctx.rotate(-0.6 + Math.sin(t * 7) * 0.22);
    ctx.fillStyle = hero.accent;
    ctx.globalAlpha = 0.88;
    ctx.beginPath(); ctx.ellipse(0, 0, 40, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
    glowSpots(ctx, [
      [cx - 22, cy - 58, 5.4], [cx - 26, cy - 8, 6], [cx - 6, cy + 42, 5.4],
      [cx + 26, cy + 84, 5], [cx + 8, cy - 88, 4.6], [cx - 34, cy + 30, 4.6],
      [cx + 40, cy + 118, 4.4], [cx - 2, cy + 108, 4.2],
    ], hero.spots + 2, palette.glow, t);
    // Head, snout, coronet.
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(cx + 24, cy - 118, 36, 30, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(cx + 48, cy - 128, 52, 17);
    ctx.beginPath(); ctx.ellipse(cx + 100, cy - 119, 8, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = hero.accent;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(cx - 2 + i * 13, cy - 152 - (i % 2) * 9, 8.5, 0, Math.PI * 2);
      ctx.fill();
    }
    heroEye(ctx, cx + 38, cy - 124, 9, hero.eye);
    ctx.fillStyle = 'rgba(255,150,190,0.5)';
    ctx.beginPath(); ctx.ellipse(cx + 30, cy - 100, 13, 8, 0, 0, Math.PI * 2); ctx.fill();
    if (hero.crown) flowerCrown(ctx, cx + 22, cy - 162, hero.accent);
  },

  angler(ctx, hero, palette, t) {
    const bob = Math.sin(t * 0.95) * 6;
    const cx = 272, cy = 218 + bob;
    glowDot(ctx, cx, cy, 205, palette.violet, 0.24);
    // Tail.
    const sweep = Math.sin(t * 1.6) * 12;
    ctx.fillStyle = shade(palette.mid, 44);
    ctx.beginPath();
    ctx.moveTo(cx - 128, cy);
    ctx.lineTo(cx - 196, cy - 52 + sweep);
    ctx.lineTo(cx - 182, cy + sweep * 0.5);
    ctx.lineTo(cx - 196, cy + 56 + sweep);
    ctx.closePath(); ctx.fill();
    // Round body.
    const body = ctx.createRadialGradient(cx - 30, cy - 52, 16, cx, cy, 160);
    body.addColorStop(0, shade(palette.violet, 30));
    body.addColorStop(0.6, shade(palette.mid, 52));
    body.addColorStop(1, shade(palette.deep, 26));
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(cx, cy, 142, 102, 0, 0, Math.PI * 2); ctx.fill();
    // Belly stripe.
    if (hero.stripe) {
      ctx.strokeStyle = palette.glow;
      ctx.globalAlpha = 0.75;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.ellipse(cx + 6, cy + 18, 116, 76, 0, Math.PI * 0.12, Math.PI * 0.88);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    // Fin.
    ctx.save();
    ctx.translate(cx - 6, cy + 44);
    ctx.rotate(0.7 + Math.sin(t * 1.6) * 0.12);
    ctx.fillStyle = shade(palette.violet, 8);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(30, 14, 36, 48, 12, 72);
    ctx.bezierCurveTo(-14, 46, -16, 16, 0, 0);
    ctx.fill();
    ctx.restore();
    glowSpots(ctx, [
      [cx - 92, cy - 42, 5.4], [cx - 44, cy - 64, 6], [cx + 8, cy - 70, 5.4],
      [cx - 70, cy + 6, 4.8], [cx - 20, cy - 22, 5.2], [cx - 108, cy + 18, 4.4],
      [cx + 44, cy - 52, 4.6], [cx - 52, cy + 44, 4.4],
    ], hero.spots + 2, palette.glow, t);
    // Big grin with friendly teeth.
    ctx.fillStyle = 'rgba(3,14,30,0.92)';
    ctx.beginPath();
    ctx.ellipse(cx + 82, cy + 30, 58, 34, 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 6; i++) {
      const tx = cx + 38 + i * 17;
      ctx.beginPath();
      ctx.moveTo(tx, cy + 4 + Math.abs(i - 2.5) * 3);
      ctx.lineTo(tx + 8, cy + 26);
      ctx.lineTo(tx + 16, cy + 4 + Math.abs(i - 2.5) * 3);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(tx + 3, cy + 56 - Math.abs(i - 2.5) * 3);
      ctx.lineTo(tx + 11, cy + 38);
      ctx.lineTo(tx + 19, cy + 56 - Math.abs(i - 2.5) * 3);
      ctx.closePath(); ctx.fill();
    }
    heroEye(ctx, cx + 92, cy - 34, 10, hero.eye);
    // The lure: stalk plus glowing orb in the accent colour.
    const sway = Math.sin(t * 1.8) * 9;
    ctx.strokeStyle = shade(palette.violet, 36);
    ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + 52, cy - 88);
    ctx.quadraticCurveTo(cx + 96, cy - 140, cx + 148 + sway, cy - 104);
    ctx.stroke();
    glowDot(ctx, cx + 152 + sway, cy - 100, 52, hero.accent, 0.95);
    const orb = ctx.createRadialGradient(cx + 146 + sway, cy - 108, 2, cx + 152 + sway, cy - 100, 19);
    orb.addColorStop(0, '#ffffff'); orb.addColorStop(0.55, hero.accent); orb.addColorStop(1, shade(hero.accent, -40));
    ctx.fillStyle = orb;
    ctx.beginPath(); ctx.arc(cx + 152 + sway, cy - 100, 17, 0, Math.PI * 2); ctx.fill();
    if (hero.crown) flowerCrown(ctx, cx - 20, cy - 108, hero.accent);
  },
};

export function drawHero(ctx, hero, palette, t) {
  const painter = HERO_PAINTERS[hero.kind];
  if (painter) painter(ctx, hero, palette, t);
}

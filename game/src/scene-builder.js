// Builds one reef scene from a level definition, then derives the
// altered twin by applying the level's difference list. Both panels
// share the same seeded layout; only the listed changes differ.

import { PALETTES } from './config.js';
import { mulberry32, pick, jitter } from './seeded-random.js';

// Fixed composition slots: every reef is dressed from the same stage,
// recoloured and nudged by its seed, with a different hero centre-stage.
const SLOTS = [
  { id: 'kelp-1', kind: 'kelp', x: 26, y: 396, s: 1.12 },
  { id: 'kelp-2', kind: 'kelp', x: 536, y: 388, s: 1.05 },
  { id: 'jelly-1', kind: 'jelly', x: 92, y: 98, s: 1.05 },
  { id: 'jelly-2', kind: 'jelly', x: 470, y: 84, s: 0.85 },
  { id: 'jelly-3', kind: 'jelly', x: 396, y: 142, s: 0.55 },
  { id: 'lantern-1', kind: 'lantern', x: 198, y: 104, s: 0.95 },
  { id: 'lantern-2', kind: 'lantern', x: 494, y: 214, s: 0.8 },
  { id: 'turtle-pal', kind: 'turtleSmall', x: 88, y: 294, s: 0.8 },
  { id: 'seahorse-pal', kind: 'seahorse', x: 486, y: 324, s: 0.8 },
  { id: 'fish-1', kind: 'fish', x: 118, y: 300, s: 0.9 },
  { id: 'fish-2', kind: 'fish', x: 170, y: 322, s: 0.82 },
  { id: 'fish-3', kind: 'fish', x: 224, y: 336, s: 0.88 },
  { id: 'fish-4', kind: 'fish', x: 336, y: 336, s: 0.88 },
  { id: 'fish-5', kind: 'fish', x: 390, y: 322, s: 0.82 },
  { id: 'fish-6', kind: 'fish', x: 442, y: 300, s: 0.9 },
  { id: 'rock-1', kind: 'rock', x: 82, y: 442, s: 0.95 },
  { id: 'kelp-3', kind: 'kelp', x: 304, y: 442, s: 0.62 },
  { id: 'coral-1', kind: 'coral', x: 56, y: 460, s: 1.28 },
  { id: 'coral-2', kind: 'coral', x: 158, y: 474, s: 0.95 },
  { id: 'coral-3', kind: 'coral', x: 404, y: 470, s: 1.0 },
  { id: 'coral-4', kind: 'coral', x: 516, y: 456, s: 1.22 },
  { id: 'fan-1', kind: 'fanCoral', x: 256, y: 472, s: 0.92 },
  { id: 'anemone-1', kind: 'anemone', x: 210, y: 464, s: 1.0 },
  { id: 'anemone-2', kind: 'anemone', x: 346, y: 468, s: 0.9 },
  { id: 'chest', kind: 'chest', x: 454, y: 438, s: 1.0 },
  { id: 'star-1', kind: 'star', x: 104, y: 476, s: 1.0 },
  { id: 'star-2', kind: 'star', x: 466, y: 478, s: 0.9 },
  { id: 'urchin-1', kind: 'urchin', x: 140, y: 478, s: 0.8 },
  { id: 'crab-1', kind: 'crab', x: 196, y: 480, s: 0.85 },
  { id: 'clam-1', kind: 'clam', x: 274, y: 478, s: 1.0 },
  { id: 'shell-1', kind: 'shell', x: 372, y: 482, s: 0.8 },
  { id: 'mushroom-1', kind: 'mushroomCoral', x: 502, y: 472, s: 0.82 },
];

const COLOR_FAMILIES = {
  jelly: ['accent', 'violet', 'glow', 'accent2'],
  coral: ['accent', 'accent2', 'violet'],
  fanCoral: ['violet', 'accent'],
  anemone: ['accent2', 'accent', 'glow'],
  fish: ['accent2', 'glow', 'accent'],
  star: ['accent2', 'accent'],
  kelp: ['glow'],
  lantern: ['glow', 'accent2'],
  mushroomCoral: ['accent', 'violet'],
};

export function buildScene(level) {
  const palette = PALETTES[level.palette];
  const rng = mulberry32(level.seed);
  const props = SLOTS.map((slot) => {
    const family = COLOR_FAMILIES[slot.kind];
    return {
      ...slot,
      x: slot.x + jitter(rng, 5),
      y: slot.y + jitter(rng, 4),
      color: family ? palette[pick(rng, family)] : palette.accent,
      pattern: true,
      lit: true,
      flip: slot.x > 280 ? -1 : 1,
      phase: rng() * Math.PI * 2,
    };
  });
  // The school swims one way; companions face the hero.
  for (const p of props) if (p.kind === 'fish') p.flip = 1;
  const hero = {
    kind: level.hero,
    eye: palette.glow,
    spots: 5,
    stripe: true,
    accent: palette.accent,
    crown: false,
  };
  return { palette, props, hero, seed: level.seed };
}

function cloneScene(scene) {
  return {
    palette: scene.palette,
    seed: scene.seed,
    props: scene.props.map((p) => ({ ...p })),
    hero: { ...scene.hero },
  };
}

// Returns { scene, points } — the altered twin plus one clickable point
// per difference (two for a colour swap, either end counts).
export function applyDifferences(baseScene, level) {
  const scene = cloneScene(baseScene);
  const byId = new Map(scene.props.map((p) => [p.id, p]));
  const points = level.differences.map((diff, index) => {
    const point = { index, label: diff.label, spots: [] };
    const target = diff.target ? byId.get(diff.target) : null;
    switch (diff.type) {
      case 'hero':
        scene.hero[diff.field] = diff.value;
        point.spots.push({ x: diff.x, y: diff.y, r: 40 });
        break;
      case 'recolor':
        // Guard: a recolour that lands on the colour already there
        // would be an invisible, unfair difference.
        if (target.color === diff.color) {
          target.color = [scene.palette.accent2, scene.palette.accent, scene.palette.violet]
            .find((c) => c !== diff.color);
        } else {
          target.color = diff.color;
        }
        point.spots.push({ x: target.x, y: target.y, r: 38 });
        break;
      case 'remove':
        scene.props = scene.props.filter((p) => p.id !== diff.target);
        point.spots.push({ x: target.x, y: target.y, r: 38 });
        break;
      case 'add': {
        const added = {
          id: `added-${index}`, pattern: true, lit: true, flip: 1, phase: index,
          ...diff.prop,
        };
        scene.props.push(added);
        point.spots.push({ x: added.x, y: added.y, r: 38 });
        break;
      }
      case 'resize':
        target.s *= diff.scale;
        point.spots.push({ x: target.x, y: target.y, r: 42 });
        break;
      case 'pattern':
        target.pattern = !target.pattern;
        point.spots.push({ x: target.x, y: target.y, r: 40 });
        break;
      case 'glowOff':
        target.lit = false;
        point.spots.push({ x: target.x, y: target.y, r: 40 });
        break;
      case 'shift': {
        const from = { x: target.x, y: target.y };
        target.x += diff.dx; target.y += diff.dy;
        point.spots.push({ x: (from.x + target.x) / 2, y: (from.y + target.y) / 2, r: 46 });
        break;
      }
      case 'swap': {
        const other = byId.get(diff.other);
        [target.color, other.color] = [other.color, target.color];
        if (target.color === other.color) {
          // Same-colour swap would be invisible; repaint one end.
          other.color = other.color === scene.palette.glow
            ? scene.palette.accent2 : scene.palette.glow;
        }
        point.spots.push({ x: target.x, y: target.y, r: 40 });
        point.spots.push({ x: other.x, y: other.y, r: 40 });
        break;
      }
      default:
        break;
    }
    return point;
  });
  return { scene, points };
}

// 36 hand-authored scenes in 6 worlds. Each scene is generated from a seed:
// a backdrop (sky, far hills/sea/dunes, ground) plus ~34 painted props placed
// without overlap, then N of them are mutated in the right-hand picture using
// seven difference types — missing, colour swap, size, moved, extra, pattern
// and mirrored. Same seed, same picture, on every machine.
import { makeRng, hashSeed } from './rng.js';

export const PANEL_W = 740;
export const PANEL_H = 640;

const prop = (kind, zone, s, colors) => ({ kind, zone, s, colors });

export const WORLDS = [
  {
    id: 'harbor', name: 'Harbor Dawn', backdrop: 'sea',
    sky: ['#ffd9a0', '#ff9e7d'], far: '#e2703a', ground: '#2a9d8f', ground2: '#1d7268',
    scenes: ['First Light Pier', 'Fishing Fleet', 'Lighthouse Point', 'Market Quay', 'Storm Lanterns', 'Regatta Morning'],
    props: [
      prop('sun', 'sky', [38, 52], [['#ffd34d', '#f59e0b']]),
      prop('cloud', 'sky', [34, 50], [['#ffffff', '#ffe3c2'], ['#fff1e0', '#ffd9a0']]),
      prop('bird', 'sky', [26, 36], [['#f7f3ea', '#cbd5e1'], ['#4361ee', '#90e0ef']]),
      prop('kite', 'sky', [30, 40], [['#e63946', '#ffd34d'], ['#4361ee', '#ff70a6']]),
      prop('balloon', 'sky', [28, 38], [['#ff5964', '#ffd34d'], ['#06d6a0', '#118ab2']]),
      prop('lighthouse', 'mid', [52, 66], [['#e63946', '#33404f'], ['#118ab2', '#e63946']]),
      prop('boat', 'mid', [44, 60], [['#e63946', '#ffffff'], ['#118ab2', '#ffd34d'], ['#06d6a0', '#ffffff']]),
      prop('house', 'mid', [44, 58], [['#ffe5d9', '#e2703a'], ['#d8f3dc', '#2a9d8f'], ['#caf0f8', '#4361ee']]),
      prop('lamp', 'mid', [34, 44], [['#ffd34d', '#33404f']]),
      prop('anchor', 'ground', [30, 42], [['#5b6b7c', '#ffd34d'], ['#8a5a2b', '#ffd34d']]),
      prop('crab', 'ground', [30, 42], [['#ef476f', '#ffd166'], ['#f78c6b', '#ffe5d9']]),
      prop('shell', 'ground', [28, 40], [['#ffb4a2', '#e5989b'], ['#ffc8dd', '#ff70a6']]),
      prop('chest', 'ground', [36, 48], [['#8a5a2b', '#5b3a24'], ['#6b3f22', '#33404f']]),
      prop('umbrella', 'ground', [40, 52], [['#e63946', '#ffffff'], ['#118ab2', '#ffd34d']]),
      prop('cat', 'ground', [32, 42], [['#f4a261', '#ffffff'], ['#6c757d', '#ffd34d']]),
      prop('key', 'ground', [28, 38], [['#f2c14e', '#e63946']]),
    ],
  },
  {
    id: 'pinewood', name: 'Pinewood Village', backdrop: 'hills',
    sky: ['#aee7ff', '#e8fbff'], far: '#74c69d', ground: '#40916c', ground2: '#2d6a4f',
    scenes: ['Cottage Lane', 'Mushroom Hollow', 'Owl Watch', 'Bee Meadow', 'Foxglove Path', 'Village Fete'],
    props: [
      prop('sun', 'sky', [38, 50], [['#ffd34d', '#f59e0b']]),
      prop('cloud', 'sky', [34, 50], [['#ffffff', '#dbeafe']]),
      prop('bird', 'sky', [26, 36], [['#ef476f', '#ffd166'], ['#4361ee', '#90e0ef']]),
      prop('butterfly', 'sky', [28, 38], [['#ff70a6', '#ffd34d'], ['#9b5de5', '#00f5d4'], ['#f15bb5', '#fee440']]),
      prop('bee', 'sky', [26, 34], [['#ffd34d', '#2b2b2b']]),
      prop('house', 'mid', [46, 60], [['#fff3dc', '#b5651d'], ['#ffe5d9', '#e63946'], ['#e0fbfc', '#3d5a80']]),
      prop('tree', 'mid', [48, 64], [['#2d6a4f', '#e63946'], ['#40916c', '#ffd34d'], ['#74c69d', '#ef476f']]),
      prop('pine', 'mid', [46, 62], [['#1b4332', '#ffd34d'], ['#2d6a4f', '#ff70a6']]),
      prop('owl', 'mid', [34, 44], [['#8a5a2b', '#5b3a24'], ['#6c757d', '#33404f']]),
      prop('lamp', 'mid', [32, 42], [['#ffd34d', '#2d6a4f']]),
      prop('flower', 'ground', [28, 40], [['#ff70a6', '#ffd34d'], ['#9b5de5', '#fee440'], ['#ef476f', '#ffffff']]),
      prop('mushroom', 'ground', [30, 42], [['#e63946', '#ffffff'], ['#9b5de5', '#ffffff']]),
      prop('fox', 'ground', [36, 48], [['#f4842c', '#ffffff']]),
      prop('cat', 'ground', [32, 42], [['#343a40', '#ffd34d'], ['#f4a261', '#ffffff']]),
      prop('snail', 'ground', [32, 42], [['#ff70a6', '#ffd34d'], ['#06d6a0', '#118ab2']]),
      prop('bicycle', 'ground', [40, 52], [['#e63946', '#ffd34d'], ['#118ab2', '#ffffff']]),
      prop('leaf', 'ground', [26, 36], [['#f4842c', '#b5651d'], ['#e63946', '#8a2b2b'], ['#ffd34d', '#f59e0b']]),
    ],
  },
  {
    id: 'reef', name: 'Coral Reef', backdrop: 'reef',
    sky: ['#0b5e8a', '#073b5c'], far: '#0a4d73', ground: '#e9d8a6', ground2: '#d4b978',
    scenes: ['Turtle Cove', 'Anemone Garden', 'Sunken Chest', 'Octopus Grotto', 'School of Sparks', 'Pearl Lagoon'],
    props: [
      prop('fish', 'sky', [30, 44], [['#ff9f1c', '#ffffff'], ['#ff70a6', '#ffd34d'], ['#00c2a8', '#caf0f8'], ['#4361ee', '#ffd34d']]),
      prop('turtle', 'sky', [40, 54], [['#2a9d8f', '#e9c46a']]),
      prop('octopus', 'mid', [40, 54], [['#9b5de5', '#f15bb5'], ['#ef476f', '#ffd166']]),
      prop('fish', 'mid', [30, 44], [['#00c2a8', '#caf0f8'], ['#ffd166', '#ef476f']]),
      prop('turtle', 'mid', [40, 54], [['#2a9d8f', '#e9c46a']]),
      prop('jellyfish', 'mid', [30, 42], [['#cdb4f6', '#ffc8dd']]),
      prop('jellyfish', 'sky', [30, 42], [['#ff8fab', '#ffc8dd']]),
      prop('coral', 'ground', [40, 56], [['#ff6b6b', '#ffd166'], ['#ff70a6', '#ffffff'], ['#f4842c', '#ffd34d']]),
      prop('shell', 'ground', [28, 40], [['#ffb4a2', '#e5989b'], ['#caf0f8', '#4361ee']]),
      prop('star', 'ground', [28, 40], [['#ffb703', '#fb8500'], ['#ff70a6', '#ffd34d']]),
      prop('chest', 'ground', [38, 50], [['#8a5a2b', '#5b3a24']]),
      prop('anchor', 'ground', [32, 44], [['#5b6b7c', '#ffd34d']]),
      prop('crab', 'ground', [30, 42], [['#ef476f', '#ffd166']]),
      prop('gem', 'ground', [26, 36], [['#00f5d4', '#90e0ef'], ['#f15bb5', '#ffd34d']]),
      prop('key', 'mid', [26, 36], [['#f2c14e', '#e63946']]),
      prop('potion', 'ground', [28, 38], [['#06d6a0', '#ffd34d'], ['#9b5de5', '#00f5d4']]),
    ],
  },
  {
    id: 'desert', name: 'Desert Caravan', backdrop: 'dunes',
    sky: ['#ffe8c2', '#ffc98b'], far: '#e0a458', ground: '#f2c14e', ground2: '#dd9b3a',
    scenes: ['Oasis Rest', 'Dune Crossing', 'Night Market', 'Pyramid Shadow', 'Caravan Camp', 'Mirage Lake'],
    props: [
      prop('sun', 'sky', [42, 56], [['#ff9f1c', '#e63946']]),
      prop('cloud', 'sky', [32, 46], [['#fff7e6', '#ffe0b2']]),
      prop('bird', 'sky', [26, 36], [['#8a5a2b', '#f2c14e'], ['#33404f', '#ffffff']]),
      prop('balloon', 'sky', [28, 38], [['#e63946', '#ffd34d'], ['#9b5de5', '#00f5d4']]),
      prop('camel', 'mid', [48, 62], [['#d9a05b', '#e63946'], ['#c98d4b', '#118ab2']]),
      prop('tent', 'mid', [48, 62], [['#e63946', '#ffd34d'], ['#118ab2', '#ffffff'], ['#9b5de5', '#ffd34d']]),
      prop('cactus', 'mid', [40, 54], [['#2a9d5c', '#ff70a6'], ['#40916c', '#ffd34d']]),
      prop('palm', 'mid', [46, 60], [['#2a9d5c', '#8a5a2b']]),
      prop('lantern', 'ground', [30, 42], [['#e63946', '#ffd34d'], ['#f4842c', '#8a2b2b'], ['#118ab2', '#ffd34d']]),
      prop('teapot', 'ground', [34, 46], [['#c0c8d4', '#e63946'], ['#f2c14e', '#8a5a00']]),
      prop('chest', 'ground', [36, 48], [['#8a5a2b', '#5b3a24']]),
      prop('gem', 'ground', [26, 36], [['#e63946', '#ffb4a2'], ['#06d6a0', '#caf0f8']]),
      prop('cat', 'ground', [30, 40], [['#f4a261', '#ffffff'], ['#343a40', '#ffd34d']]),
      prop('flower', 'ground', [26, 36], [['#ff70a6', '#ffd34d'], ['#ffffff', '#ffd34d']]),
      prop('key', 'ground', [26, 36], [['#f2c14e', '#118ab2']]),
    ],
  },
  {
    id: 'starport', name: 'Starport Orbit', backdrop: 'space',
    sky: ['#141b3d', '#090d24'], far: '#232c5c', ground: '#2b3566', ground2: '#1c2450',
    scenes: ['Launch Pad 9', 'Ring Station', 'Comet Chase', 'Alien Welcome', 'Moon Base', 'Nebula Dock'],
    props: [
      prop('planet', 'sky', [42, 58], [['#9b5de5', '#f15bb5'], ['#118ab2', '#90e0ef'], ['#f4842c', '#ffd34d']]),
      prop('moon', 'sky', [34, 46], [['#f7f3ea', '#ffd34d']]),
      prop('star', 'sky', [22, 34], [['#ffd34d', '#ffffff'], ['#90e0ef', '#ffffff']]),
      prop('rocket', 'mid', [46, 60], [['#f7f3ea', '#e63946'], ['#caf0f8', '#4361ee']]),
      prop('satellite', 'sky', [38, 50], [['#c0c8d4', '#4361ee'], ['#f2c14e', '#33404f']]),
      prop('alien', 'ground', [38, 50], [['#7be495', '#4361ee'], ['#a8dadc', '#9b5de5']]),
      prop('ufo', 'mid', [44, 58], [['#90e0ef', '#ff70a6']]),
      prop('gem', 'ground', [26, 36], [['#00f5d4', '#ffffff'], ['#f15bb5', '#ffd34d']]),
      prop('potion', 'ground', [28, 38], [['#9b5de5', '#00f5d4'], ['#06d6a0', '#ffd34d']]),
      prop('lamp', 'ground', [32, 42], [['#90e0ef', '#33404f']]),
      prop('cat', 'ground', [30, 40], [['#f7f3ea', '#e63946']]),
      prop('chest', 'ground', [36, 48], [['#5b6b7c', '#ffd34d']]),
      prop('wand', 'ground', [30, 40], [['#ffd34d', '#ff70a6']]),
      prop('hat', 'ground', [32, 42], [['#232c5c', '#ffd34d'], ['#9b5de5', '#ffffff']]),
    ],
  },
  {
    id: 'carnival', name: 'Candy Carnival', backdrop: 'fair',
    sky: ['#ffd6ec', '#fff0f7'], far: '#ff8fab', ground: '#ffe5ec', ground2: '#ffc2d4',
    scenes: ['Ferris Lights', 'Cupcake Row', 'Balloon Parade', 'Prize Booths', 'Carousel Corner', 'Firework Finale'],
    props: [
      prop('balloon', 'sky', [30, 42], [['#ff5964', '#ffd34d'], ['#06d6a0', '#118ab2'], ['#9b5de5', '#f15bb5'], ['#ffd34d', '#e63946']]),
      prop('cloud', 'sky', [32, 46], [['#ffffff', '#ffd6ec']]),
      prop('kite', 'sky', [30, 40], [['#06d6a0', '#ffd34d'], ['#ff70a6', '#4361ee']]),
      prop('ferris', 'mid', [62, 80], [['#9b5de5', '#ff70a6'], ['#4361ee', '#ffd34d']]),
      prop('tent', 'mid', [48, 62], [['#ff5964', '#ffffff'], ['#118ab2', '#ffffff']]),
      prop('train', 'mid', [48, 62], [['#e63946', '#ffd34d'], ['#06d6a0', '#118ab2']]),
      prop('balloon', 'mid', [28, 38], [['#ffd34d', '#e63946'], ['#06d6a0', '#118ab2']]),
      prop('lamp', 'mid', [32, 42], [['#ffd34d', '#9b5de5']]),
      prop('gift', 'mid', [32, 42], [['#ff5964', '#ffffff']]),
      prop('cupcake', 'ground', [34, 46], [['#ff8fab', '#9b5de5'], ['#90e0ef', '#ff70a6'], ['#ffd34d', '#e63946']]),
      prop('icecream', 'ground', [32, 44], [['#ff70a6', '#e63946'], ['#a8dadc', '#4361ee'], ['#ffe5a8', '#f4842c']]),
      prop('gift', 'ground', [34, 46], [['#06d6a0', '#ffd34d'], ['#9b5de5', '#ffffff'], ['#e63946', '#ffd34d']]),
      prop('drum', 'ground', [36, 48], [['#4361ee', '#ffd34d'], ['#e63946', '#ffffff']]),
      prop('guitar', 'ground', [36, 48], [['#f4842c', '#8a2b2b'], ['#9b5de5', '#ffd34d']]),
      prop('clock', 'ground', [32, 42], [['#e63946', '#ffd34d'], ['#118ab2', '#ffffff']]),
      prop('cat', 'ground', [30, 40], [['#ffffff', '#ff70a6'], ['#343a40', '#ffd34d']]),
      prop('flower', 'ground', [26, 36], [['#ff70a6', '#ffd34d'], ['#9b5de5', '#ffffff']]),
      prop('book', 'ground', [32, 42], [['#4361ee', '#ffd34d'], ['#e63946', '#ffffff']]),
    ],
  },
];

export const SCENE_COUNT = WORLDS.reduce((n, w) => n + w.scenes.length, 0);
export const DIFF_TYPES = ['missing', 'color', 'size', 'moved', 'extra', 'pattern', 'mirrored'];
export const DIFF_LABELS = {
  missing: 'something vanished', color: 'a colour changed', size: 'a size changed',
  moved: 'something shifted', extra: 'something extra appeared',
  pattern: 'a pattern changed', mirrored: 'something flipped',
};

const ZONES = {
  sky: { y: [78, 215], count: 8 },
  mid: { y: [245, 415], count: 12 },
  ground: { y: [445, 585], count: 14 },
};
const SWAP_COLORS = ['#e63946', '#4361ee', '#06d6a0', '#ffd34d', '#9b5de5', '#ff70a6', '#118ab2', '#f4842c'];

function placeObjects(world, rng) {
  const placed = [];
  for (const [zone, spec] of Object.entries(ZONES)) {
    const pool = world.props.filter((p) => p.zone === zone);
    let tries = 0, made = 0;
    while (made < spec.count && tries < 600) {
      tries++;
      const def = rng.pick(pool);
      const s = rng.range(def.s[0], def.s[1]);
      const x = rng.range(76, PANEL_W - 76);
      const y = rng.range(spec.y[0], spec.y[1]);
      if (placed.some((o) => Math.hypot(o.x - x, o.y - y) < (o.s + s) * 0.92)) continue;
      const [c, c2] = rng.pick(def.colors);
      placed.push({ kind: def.kind, x, y, s, c, c2, flip: rng.chance(0.3), pattern: rng.chance(0.22), zone });
      made++;
    }
  }
  return placed.sort((a, b) => a.y - b.y);
}

export function buildScene(worldIdx, sceneIdx, seedText, diffCount) {
  const world = WORLDS[worldIdx % WORLDS.length];
  const rng = makeRng(hashSeed(`${world.id}|${sceneIdx}|${seedText}`));
  const left = placeObjects(world, rng);
  const right = left.map((o) => ({ ...o }));

  // Choose spread-out targets so differences never pile on one corner.
  const order = rng.shuffle(left.map((_, i) => i));
  const chosen = [];
  for (const i of order) {
    if (chosen.length >= diffCount) break;
    if (chosen.some((j) => Math.hypot(left[i].x - left[j].x, left[i].y - left[j].y) < 128)) continue;
    chosen.push(i);
  }
  for (const i of order) { // top up if the spread rule starved us
    if (chosen.length >= diffCount) break;
    if (!chosen.includes(i)) chosen.push(i);
  }

  const types = rng.shuffle(DIFF_TYPES.slice());
  const diffs = [];
  chosen.forEach((idx, n) => {
    const type = types[n % types.length];
    const base = left[idx];
    const twin = right[idx];
    let cx = base.x, cy = base.y;
    if (type === 'missing') {
      twin.gone = true;
    } else if (type === 'color') {
      twin.c = rng.pick(SWAP_COLORS.filter((c) => c !== base.c));
    } else if (type === 'size') {
      twin.s = base.s * (rng.chance(0.5) ? 1.5 : 0.6);
    } else if (type === 'moved') {
      const dx = rng.chance(0.5) ? 52 : -52, dy = rng.range(-26, 26);
      twin.x = Math.min(PANEL_W - 50, Math.max(50, base.x + dx));
      twin.y = Math.min(PANEL_H - 45, Math.max(55, base.y + dy));
      cx = (base.x + twin.x) / 2; cy = (base.y + twin.y) / 2;
    } else if (type === 'pattern') {
      twin.pattern = !base.pattern;
    } else if (type === 'mirrored') {
      twin.flip = !base.flip;
    } else if (type === 'extra') {
      // A brand-new prop appears only in the right picture, near the target.
      const pool = world.props.filter((p) => p.zone === base.zone);
      const def = rng.pick(pool);
      const [c, c2] = rng.pick(def.colors);
      const ex = Math.min(PANEL_W - 55, Math.max(55, base.x + (rng.chance(0.5) ? 88 : -88)));
      const ey = Math.min(PANEL_H - 50, Math.max(60, base.y + rng.range(-40, 40)));
      right.push({ kind: def.kind, x: ex, y: ey, s: rng.range(def.s[0], def.s[1]), c, c2, flip: rng.chance(0.4), pattern: rng.chance(0.3), zone: base.zone, extra: true });
      cx = ex; cy = ey;
    }
    diffs.push({ x: cx, y: cy, r: Math.max(42, base.s * 1.25), type, found: false, hinted: false });
  });

  return {
    world, worldIdx, sceneIdx,
    name: world.scenes[sceneIdx % world.scenes.length],
    seedText, left, right: right.filter((o) => !o.gone), diffs,
    backdropSeed: rng.int(1, 1e9),
  };
}

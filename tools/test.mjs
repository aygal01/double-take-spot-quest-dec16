// Logic tests for scene generation: node tools/test.mjs
import { WORLDS, SCENE_COUNT, buildScene, DIFF_TYPES } from '../game/src/scenes.js';
import { KINDS } from '../game/src/art.js';

let failures = 0;
const check = (name, ok) => { console.log(`${ok ? 'ok' : 'FAIL'}  ${name}`); if (!ok) failures++; };

check('36 scenes in 6 worlds', SCENE_COUNT === 36 && WORLDS.length === 6);
check('at least 40 prop painters', KINDS.length >= 40);
for (const world of WORLDS) {
  for (const p of world.props) {
    if (!KINDS.includes(p.kind)) check(`${world.id} prop ${p.kind} has a painter`, false);
  }
}

const seenTypes = new Set();
let minObjects = Infinity;
for (let w = 0; w < 6; w++) {
  for (let s = 0; s < 6; s++) {
    for (const count of [5, 7, 10]) {
      const scene = buildScene(w, s, `test-${count}`, count);
      if (scene.diffs.length !== count) check(`w${w}s${s} diff count ${count}`, false);
      minObjects = Math.min(minObjects, scene.left.length);
      for (const d of scene.diffs) {
        seenTypes.add(d.type);
        if (!(d.x > 0 && d.x < 740 && d.y > 0 && d.y < 640 && d.r >= 42)) {
          check(`w${w}s${s} diff in panel`, false);
        }
      }
    }
  }
}
check(`every scene has >=28 props (min ${minObjects})`, minObjects >= 28);
check('all 7 difference types occur', DIFF_TYPES.every((t) => seenTypes.has(t)));

const a = buildScene(2, 3, 'same-seed', 8);
const b = buildScene(2, 3, 'same-seed', 8);
check('same seed builds the same scene', JSON.stringify(a.left) === JSON.stringify(b.left)
  && JSON.stringify(a.diffs) === JSON.stringify(b.diffs));
const c = buildScene(2, 3, 'other-seed', 8);
check('different seed builds a different scene', JSON.stringify(a.left) !== JSON.stringify(c.left));

console.log(failures ? `${failures} FAILURES` : 'all tests passed');
process.exit(failures ? 1 : 0);

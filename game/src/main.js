// Double Take: Spot Quest — a spot-the-difference adventure.
// 36 scenes in 6 worlds, 6 modes (Classic, Zen, Blitz, Daily, Versus hotseat,
// Memory), 7 difference types, hints, streaks, stars, a level map,
// achievements and localStorage saves. Mouse and keyboard both play.
// Everything is drawn on one canvas; sounds are synthesized; no network.
import { WORLDS, SCENE_COUNT, buildScene, DIFF_LABELS, PANEL_W, PANEL_H } from './scenes.js';
import { drawObject } from './art.js';
import { drawBackdrop } from './backdrop.js';
import { sfx, setMuted, isMuted } from './audio.js';

const W = 1600, H = 900;
const PANEL_Y = 138, LEFT_X = 36, RIGHT_X = 824;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const MODES = [
  { id: 'classic', name: 'Classic Quest', icon: '◎', blurb: 'Beat the clock, earn stars, unlock the map.', color: '#4361ee' },
  { id: 'zen', name: 'Zen Garden', icon: '❀', blurb: 'No timer, no penalties. Just looking.', color: '#06d6a0' },
  { id: 'blitz', name: 'Blitz Chain', icon: '⚡', blurb: '75 seconds, scene after scene, +6s per find.', color: '#f4842c' },
  { id: 'daily', name: 'Daily Double', icon: '☀', blurb: 'One seeded puzzle for everyone, today only.', color: '#e63946' },
  { id: 'versus', name: 'Versus Hotseat', icon: '⚔', blurb: 'Two players, one mouse, alternate clicks.', color: '#9b5de5' },
  { id: 'memory', name: 'Memory Peek', icon: '◐', blurb: 'Study the picture, then spot from memory.', color: '#118ab2' },
];
const DIFFS = [
  { id: 'easy', name: 'Easy', count: 5, radius: 20, time: 260 },
  { id: 'normal', name: 'Normal', count: 7, radius: 6, time: 200 },
  { id: 'hard', name: 'Hard', count: 10, radius: -8, time: 170 },
];

const ACHIEVEMENTS = [
  { id: 'first', name: 'First Spot', desc: 'Find your first difference', test: (s) => s.totalFound >= 1 },
  { id: 'clear1', name: 'Scene Cleared', desc: 'Finish any scene', test: (s) => s.scenesCleared >= 1 },
  { id: 'clear10', name: 'Keen Eye', desc: 'Clear 10 scenes', test: (s) => s.scenesCleared >= 10 },
  { id: 'clear36', name: 'Grand Tour', desc: 'Clear all 36 scenes', test: (s) => Object.keys(s.stars).length >= 36 },
  { id: 'stars50', name: 'Star Collector', desc: 'Earn 50 stars', test: (s) => Object.values(s.stars).reduce((a, b) => a + b, 0) >= 50 },
  { id: 'streak5', name: 'On Fire', desc: 'Reach a 5-find streak', test: (s) => s.bestStreak >= 5 },
  { id: 'nohint', name: 'Unaided', desc: 'Clear a scene without hints', test: (s) => s.noHintClears >= 1 },
  { id: 'blitz15', name: 'Blitz Runner', desc: 'Find 15 in one Blitz Chain', test: (s) => s.blitzBest >= 15 },
  { id: 'daily', name: 'Daily Devotee', desc: 'Finish a Daily Double', test: (s) => s.dailyDone >= 1 },
  { id: 'versus', name: 'Duel Winner', desc: 'Win a Versus Hotseat match', test: (s) => s.versusWins >= 1 },
  { id: 'memory', name: 'Photographic', desc: 'Clear a Memory Peek scene', test: (s) => s.memoryClears >= 1 },
  { id: 'hard', name: 'Eagle Eyes', desc: 'Clear a scene on Hard', test: (s) => s.hardClears >= 1 },
  { id: 'worlds', name: 'World Traveller', desc: 'Play in all 6 worlds', test: (s) => s.worldsVisited.length >= 6 },
  { id: 'found250', name: 'Difference Hunter', desc: 'Find 250 differences in total', test: (s) => s.totalFound >= 250 },
];

function defaultSave() {
  return {
    stars: {}, unlocked: 1, achievements: [], muted: false, difficulty: 'normal',
    totalFound: 0, scenesCleared: 0, bestStreak: 0, noHintClears: 0, blitzBest: 0,
    dailyDone: 0, dailyLast: '', versusWins: 0, memoryClears: 0, hardClears: 0,
    worldsVisited: [], bestClassic: 0,
  };
}
let save = defaultSave();
try {
  const raw = localStorage.getItem('double-take-spot-quest');
  if (raw) save = { ...defaultSave(), ...JSON.parse(raw) };
} catch { /* private mode: play unsaved */ }
setMuted(save.muted);
function persist() {
  try { localStorage.setItem('double-take-spot-quest', JSON.stringify(save)); } catch { /* ignore */ }
}

const state = {
  screen: 'menu', // menu | map | play | help | trophies
  mode: 'classic',
  scene: null, sceneIndex: 0, // 0..35 across worlds for classic/zen
  found: 0, score: 0, streak: 0, bestRunStreak: 0, mistakes: 0,
  hintsLeft: 3, hintsUsed: 0, timeLeft: 0, elapsed: 0, paused: false,
  phase: 'play', // play | study | done
  studyLeft: 0, result: null, message: '', messageAt: 0,
  turn: 0, versusScore: [0, 0], blitzFinds: 0, blitzScenes: 0,
  cursor: { x: W / 2, y: H / 2, panel: 1, visible: false },
  particles: [], floaters: [], misses: [], hintPulse: null,
  toast: '', toastAt: 0, runSeed: 1,
};
let buttons = [];
let hover = null;

const difficulty = () => DIFFS.find((d) => d.id === save.difficulty) || DIFFS[1];
const remaining = () => (state.scene ? state.scene.diffs.filter((d) => !d.found).length : 0);
const starTotal = () => Object.values(save.stars).reduce((a, b) => a + b, 0);

function announce(text) { if (statusEl) statusEl.textContent = text; }
function toast(text) { state.toast = text; state.toastAt = performance.now(); }
function say(text) { state.message = text; state.messageAt = performance.now(); announce(text); }

function checkAchievements() {
  for (const a of ACHIEVEMENTS) {
    if (!save.achievements.includes(a.id) && a.test(save)) {
      save.achievements.push(a.id);
      toast(`🏆 Achievement: ${a.name}`);
      sfx.star(2);
    }
  }
  persist();
}

// ---------- run setup ----------
function startRun(mode, sceneIndex = state.sceneIndex) {
  state.mode = mode;
  state.sceneIndex = sceneIndex;
  state.score = 0; state.streak = 0; state.bestRunStreak = 0; state.mistakes = 0;
  state.hintsUsed = 0; state.elapsed = 0; state.paused = false; state.result = null;
  state.turn = 0; state.versusScore = [0, 0]; state.blitzFinds = 0; state.blitzScenes = 0;
  state.runSeed = (Date.now() % 100000) + 1;
  state.hintsLeft = mode === 'zen' ? 6 : 3;
  if (mode === 'blitz') state.timeLeft = 75;
  else if (mode === 'zen') state.timeLeft = Infinity;
  else if (mode === 'versus') state.timeLeft = 300;
  else if (mode === 'memory') state.timeLeft = 200;
  else if (mode === 'daily') state.timeLeft = 260;
  else state.timeLeft = difficulty().time;
  loadSceneForMode();
  state.screen = 'play';
}

function loadSceneForMode() {
  const d = difficulty();
  let worldIdx, sceneIdx, seed, count = d.count;
  if (state.mode === 'daily') {
    const today = new Date();
    const key = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
    const n = [...key].reduce((a, c) => a * 31 + c.charCodeAt(0), 7);
    worldIdx = Math.abs(n) % 6; sceneIdx = Math.abs(n >> 3) % 6;
    seed = `daily-${key}`; count = 8;
    state.sceneIndex = worldIdx * 6 + sceneIdx;
  } else if (state.mode === 'blitz') {
    const n = state.runSeed + state.blitzScenes * 977;
    worldIdx = n % 6; sceneIdx = (n >> 4) % 6;
    seed = `blitz-${n}`; count = 5;
  } else {
    worldIdx = Math.floor(state.sceneIndex / 6); sceneIdx = state.sceneIndex % 6;
    seed = `${state.mode}-${state.runSeed}-${state.sceneIndex}`;
    if (state.mode === 'versus') count = 8;
    if (state.mode === 'memory') count = 7;
  }
  state.scene = buildScene(worldIdx, sceneIdx, seed, count);
  for (const diff of state.scene.diffs) diff.r += d.radius;
  state.found = 0;
  state.misses = []; state.hintPulse = null;
  if (!save.worldsVisited.includes(state.scene.world.id)) {
    save.worldsVisited.push(state.scene.world.id); persist();
  }
  if (state.mode === 'memory') {
    state.phase = 'study'; state.studyLeft = 12;
    say('Memorise the left picture…');
  } else {
    state.phase = 'play';
    say(`${state.scene.world.name} — ${state.scene.name}. Find ${count} differences!`);
  }
}

function finishRun(won) {
  state.phase = 'done';
  const scene = state.scene;
  let stars = 0;
  if (won && state.mode !== 'blitz') {
    stars = 1;
    if (state.mistakes <= 2 && state.hintsUsed <= 1) stars = 2;
    if (state.mistakes === 0 && state.hintsUsed === 0) stars = 3;
    const key = `${scene.worldIdx}-${scene.sceneIdx}`;
    if ((save.stars[key] || 0) < stars) save.stars[key] = stars;
    if (state.mode === 'classic') {
      save.unlocked = Math.max(save.unlocked, Math.min(SCENE_COUNT, state.sceneIndex + 2));
      save.bestClassic = Math.max(save.bestClassic, state.score);
    }
    save.scenesCleared++;
    if (state.hintsUsed === 0) save.noHintClears++;
    if (save.difficulty === 'hard') save.hardClears++;
    if (state.mode === 'daily') { save.dailyDone++; save.dailyLast = new Date().toDateString(); }
    if (state.mode === 'memory') save.memoryClears++;
    if (state.mode === 'versus' && state.versusScore[0] !== state.versusScore[1]) save.versusWins++;
  }
  if (state.mode === 'blitz') save.blitzBest = Math.max(save.blitzBest, state.blitzFinds);
  state.result = { won, stars };
  if (won) sfx.win(); else sfx.lose();
  checkAchievements();
  persist();
  announce(won ? 'Scene cleared!' : 'Time up.');
}

// ---------- interaction ----------
function panelAt(x, y) {
  if (y < PANEL_Y || y > PANEL_Y + PANEL_H) return null;
  if (x >= LEFT_X && x <= LEFT_X + PANEL_W) return { panel: 0, x: x - LEFT_X, y: y - PANEL_Y };
  if (x >= RIGHT_X && x <= RIGHT_X + PANEL_W) return { panel: 1, x: x - RIGHT_X, y: y - PANEL_Y };
  return null;
}

function burst(x, y, colors) {
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2, sp = 90 + Math.random() * 190;
    state.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 70,
      life: 0.75, max: 0.75, r: 3 + Math.random() * 5,
      color: colors[i % colors.length],
    });
  }
}

function attempt(x, y) {
  if (state.screen !== 'play' || state.phase !== 'play' || state.paused) return;
  const hit = panelAt(x, y);
  if (!hit) return;
  sfx.unlock();
  const diff = state.scene.diffs.find(
    (d) => !d.found && Math.hypot(d.x - hit.x, d.y - hit.y) <= d.r,
  );
  const px = (hit.panel ? RIGHT_X : LEFT_X) + hit.x;
  const py = PANEL_Y + hit.y;
  if (diff) {
    diff.found = true;
    state.found++;
    state.streak++;
    state.bestRunStreak = Math.max(state.bestRunStreak, state.streak);
    save.bestStreak = Math.max(save.bestStreak, state.streak);
    save.totalFound++;
    const points = 100 + Math.min(200, state.streak * 25);
    state.score += points;
    if (state.mode === 'versus') state.versusScore[state.turn] += points;
    if (state.mode === 'blitz') { state.blitzFinds++; state.timeLeft += 6; }
    sfx.find(state.streak - 1);
    burst(px, py, ['#2ecc71', '#ffd34d', '#ffffff', '#ff70a6']);
    state.floaters.push({ x: px, y: py - 30, text: `+${points}`, life: 1, color: '#1e9e57' });
    say(`Found it — ${DIFF_LABELS[diff.type]}! ${remaining()} to go.`);
    persist(); checkAchievements();
    if (remaining() === 0) {
      if (state.mode === 'blitz') {
        state.blitzScenes++;
        state.score += 250;
        toast('Scene cleared! +250 — next picture…');
        loadSceneForMode();
      } else {
        state.score += Math.max(0, Math.round(state.timeLeft === Infinity ? 0 : state.timeLeft)) * 2;
        finishRun(true);
      }
    }
  } else {
    state.mistakes++;
    state.streak = 0;
    state.misses.push({ x: px, y: py, at: performance.now() });
    sfx.miss();
    if (state.mode === 'classic' || state.mode === 'daily') state.timeLeft = Math.max(0, state.timeLeft - 5);
    if (state.mode !== 'zen') state.score = Math.max(0, state.score - 30);
    say(state.mode === 'zen' ? 'Not there — keep looking.' : 'Not there! −30 points.');
  }
  if (state.mode === 'versus' && state.phase === 'play') state.turn = 1 - state.turn;
}

function useHint() {
  if (state.screen !== 'play' || state.phase !== 'play' || state.paused) return;
  if (state.hintsLeft <= 0) { say('No hints left!'); return; }
  const left = state.scene.diffs.filter((d) => !d.found);
  if (!left.length) return;
  const diff = left[Math.floor(Math.random() * left.length)];
  diff.hinted = true;
  state.hintsLeft--; state.hintsUsed++;
  state.hintPulse = { x: diff.x, y: diff.y, at: performance.now() };
  state.score = Math.max(0, state.score - 50);
  sfx.hint();
  say(`Hint: look near the ${diff.y < 220 ? 'top' : diff.y > 440 ? 'bottom' : 'middle'} ${diff.x < PANEL_W / 2 ? 'left' : 'right'}.`);
}

// ---------- drawing helpers ----------
function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function text(str, x, y, size, color = '#1c2430', align = 'left', weight = 700) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function button(x, y, w, h, label, action, opts = {}) {
  const isHover = hover && hover.x >= x && hover.x <= x + w && hover.y >= y && hover.y <= y + h;
  ctx.save();
  if (opts.shadow !== false) {
    rr(x, y + 4, w, h, 16); ctx.fillStyle = 'rgba(20,24,60,0.25)'; ctx.fill();
  }
  rr(x, y, w, h, 16);
  ctx.fillStyle = opts.disabled ? '#c9ced9' : isHover ? (opts.hover || '#ffd34d') : (opts.color || '#ffffff');
  ctx.fill();
  if (opts.border) { ctx.strokeStyle = opts.border; ctx.lineWidth = 3; ctx.stroke(); }
  text(label, x + w / 2, y + h / 2 + 1, opts.size || 24, opts.textColor || '#1c2430', 'center', 800);
  ctx.restore();
  if (!opts.disabled) buttons.push({ x, y, w, h, action });
}
function pill(x, y, w, h, label, fill, color = '#fff', size = 26) {
  rr(x, y, w, h, h / 2); ctx.fillStyle = fill; ctx.fill();
  text(label, x + w / 2, y + h / 2 + 1, size, color, 'center', 900);
}
function starShape(x, y, r, fill) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function fmtTime(sec) {
  if (!Number.isFinite(sec)) return '∞';
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function drawPanel(scene, ox, objects, label) {
  ctx.save();
  rr(ox - 8, PANEL_Y - 8, PANEL_W + 16, PANEL_H + 16, 22);
  ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.shadowColor = 'rgba(20,24,60,0.35)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  rr(ox - 8, PANEL_Y - 8, PANEL_W + 16, PANEL_H + 16, 22);
  ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.restore();

  ctx.save();
  rr(ox, PANEL_Y, PANEL_W, PANEL_H, 16); ctx.clip();
  drawBackdrop(ctx, scene, ox, PANEL_Y);
  for (const o of objects) drawObject(ctx, { ...o, x: o.x + ox, y: o.y + PANEL_Y, sky: scene.world.sky[0] });
  ctx.restore();

  pill(ox + 16, PANEL_Y + 14, 168, 40, label, 'rgba(20,24,60,0.72)', '#fff', 21);
}

function drawMarkers(now) {
  for (const diff of state.scene.diffs) {
    if (!diff.found) continue;
    for (const ox of [LEFT_X, RIGHT_X]) {
      const x = ox + diff.x, y = PANEL_Y + diff.y, r = Math.max(34, diff.r * 0.82);
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.strokeStyle = '#17b26a'; ctx.lineWidth = 7; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, r + 6, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3; ctx.stroke();
      const bx = x + r * 0.72, by = y - r * 0.72;
      ctx.beginPath(); ctx.arc(bx, by, 17, 0, Math.PI * 2);
      ctx.fillStyle = '#17b26a'; ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(bx - 8, by); ctx.lineTo(bx - 2, by + 6); ctx.lineTo(bx + 9, by - 7);
      ctx.stroke();
    }
  }
  if (state.hintPulse) {
    const age = (now - state.hintPulse.at) / 1000;
    if (age < 2.4) {
      for (const ox of [LEFT_X, RIGHT_X]) {
        const x = ox + state.hintPulse.x, y = PANEL_Y + state.hintPulse.y;
        const r = 30 + Math.sin(age * 7) * 12 + age * 14;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,170,0,${Math.max(0, 1 - age / 2.4)})`;
        ctx.lineWidth = 6; ctx.setLineDash([12, 9]); ctx.stroke(); ctx.setLineDash([]);
      }
    } else state.hintPulse = null;
  }
  state.misses = state.misses.filter((m) => now - m.at < 900);
  for (const m of state.misses) {
    const a = 1 - (now - m.at) / 900;
    ctx.strokeStyle = `rgba(230,57,70,${a})`; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(m.x - 20, m.y - 20); ctx.lineTo(m.x + 20, m.y + 20);
    ctx.moveTo(m.x + 20, m.y - 20); ctx.lineTo(m.x - 20, m.y + 20);
    ctx.stroke();
  }
}

// ---------- screens ----------
function drawBackground() {
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#2b2d6e'); g.addColorStop(0.55, '#4361ee'); g.addColorStop(1, '#118ab2');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  for (let i = 0; i < 26; i++) {
    const x = (i * 173) % W, y = (i * 269) % H, r = 24 + ((i * 37) % 70);
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
}

function drawMenu() {
  drawBackground();
  text('DOUBLE TAKE', 90, 108, 92, '#ffffff', 'left', 900);
  text('S P O T   Q U E S T', 94, 178, 44, '#ffd34d', 'left', 900);
  text('Two pictures. Seven sneaky tricks. 36 scenes in 6 worlds — how sharp are your eyes?', 94, 228, 26, '#dbe7ff', 'left', 600);
  pill(94, 258, 330, 48, `★ ${starTotal()} stars   ·   ${Object.keys(save.stars).length}/36 scenes`, 'rgba(255,255,255,0.16)', '#fff', 24);
  pill(442, 258, 300, 48, `🏆 ${save.achievements.length}/${ACHIEVEMENTS.length} trophies`, 'rgba(255,255,255,0.16)', '#fff', 24);

  MODES.forEach((mode, i) => {
    const x = 90 + (i % 3) * 482, y = 340 + Math.floor(i / 3) * 196;
    const isHover = hover && hover.x >= x && hover.x <= x + 452 && hover.y >= y && hover.y <= y + 168;
    rr(x, y + 6, 452, 168, 24); ctx.fillStyle = 'rgba(10,14,50,0.35)'; ctx.fill();
    rr(x, y, 452, 168, 24); ctx.fillStyle = isHover ? '#fff7dd' : '#ffffff'; ctx.fill();
    ctx.beginPath(); ctx.arc(x + 62, y + 62, 40, 0, Math.PI * 2);
    ctx.fillStyle = mode.color; ctx.fill();
    text(mode.icon, x + 62, y + 64, 42, '#ffffff', 'center', 900);
    text(mode.name, x + 122, y + 52, 34, '#1c2430', 'left', 900);
    text(mode.blurb, x + 30, y + 122, 23, '#5b6577', 'left', 600);
    buttons.push({ x, y, w: 452, h: 168, action: () => { sfx.click(); startRun(mode.id, Math.min(state.sceneIndex, save.unlocked - 1)); } });
  });

  text('Difficulty:', 94, 788, 26, '#ffffff', 'left', 800);
  DIFFS.forEach((d, i) => {
    const active = save.difficulty === d.id;
    button(250 + i * 196, 760, 180, 56, `${d.name} · ${d.count}`, () => {
      save.difficulty = d.id; persist(); sfx.click();
    }, { color: active ? '#ffd34d' : 'rgba(255,255,255,0.18)', textColor: active ? '#1c2430' : '#ffffff', size: 24 });
  });
  button(884, 760, 210, 56, '🗺  World Map', () => { state.screen = 'map'; sfx.click(); }, { size: 24 });
  button(1110, 760, 210, 56, '🏆  Trophies', () => { state.screen = 'trophies'; sfx.click(); }, { size: 24 });
  button(1336, 760, 174, 56, isMuted() ? '🔇 Sound' : '🔊 Sound', () => {
    setMuted(!isMuted()); save.muted = isMuted(); persist();
  }, { size: 24 });
  text('Click either picture where they differ · H = hint · P = pause · Arrows + Enter also play', 800, 862, 22, 'rgba(255,255,255,0.75)', 'center', 600);
}

function drawMap() {
  drawBackground();
  text('WORLD MAP', 90, 84, 64, '#ffffff', 'left', 900);
  text('Clear a scene to unlock the next. Stars: finish clean, without hints or misses, for three.', 92, 138, 25, '#dbe7ff', 'left', 600);
  pill(1180, 52, 330, 54, `★ ${starTotal()} / 108 stars`, 'rgba(255,255,255,0.16)', '#fff', 27);
  WORLDS.forEach((world, wi) => {
    const y = 196 + wi * 104;
    rr(70, y, 1460, 88, 20); ctx.fillStyle = 'rgba(255,255,255,0.13)'; ctx.fill();
    text(world.name, 100, y + 30, 30, '#ffffff', 'left', 900);
    text(world.scenes[0] + ' → ' + world.scenes[5], 100, y + 64, 19, 'rgba(219,231,255,0.8)', 'left', 600);
    world.scenes.forEach((name, si) => {
      const idx = wi * 6 + si;
      const x = 560 + si * 158;
      const locked = idx >= save.unlocked;
      const stars = save.stars[`${wi}-${si}`] || 0;
      const isHover = !locked && hover && hover.x >= x && hover.x <= x + 138 && hover.y >= y + 10 && hover.y <= y + 78;
      rr(x, y + 10, 138, 68, 16);
      ctx.fillStyle = locked ? 'rgba(20,24,60,0.45)' : isHover ? '#ffd34d' : '#ffffff';
      ctx.fill();
      if (locked) {
        text('🔒', x + 69, y + 44, 30, '#fff', 'center', 900);
      } else {
        text(String(si + 1), x + 69, y + 32, 30, '#1c2430', 'center', 900);
        for (let s = 0; s < 3; s++) starShape(x + 42 + s * 27, y + 62, 11, s < stars ? '#ffb703' : '#d5dae6');
        buttons.push({ x, y: y + 10, w: 138, h: 68, action: () => { sfx.click(); startRun('classic', idx); } });
      }
    });
  });
  button(90, 824, 220, 56, '← Menu', () => { state.screen = 'menu'; sfx.click(); }, { size: 25 });
  text('Pick any unlocked scene — Classic rules apply. Other modes live on the menu.', 800, 852, 22, 'rgba(255,255,255,0.75)', 'center', 600);
}

function drawTrophies() {
  drawBackground();
  text('TROPHIES', 90, 84, 64, '#ffffff', 'left', 900);
  text(`${save.achievements.length} of ${ACHIEVEMENTS.length} earned · ${save.totalFound} differences found all-time · best streak ${save.bestStreak}`, 92, 138, 25, '#dbe7ff', 'left', 600);
  ACHIEVEMENTS.forEach((a, i) => {
    const x = 90 + (i % 2) * 730, y = 186 + Math.floor(i / 2) * 86;
    const got = save.achievements.includes(a.id);
    rr(x, y, 700, 70, 18); ctx.fillStyle = got ? '#ffffff' : 'rgba(255,255,255,0.14)'; ctx.fill();
    text(got ? '🏆' : '☆', x + 44, y + 36, 36, got ? '#ffb703' : 'rgba(255,255,255,0.6)', 'center', 900);
    text(a.name, x + 92, y + 26, 27, got ? '#1c2430' : 'rgba(255,255,255,0.75)', 'left', 900);
    text(a.desc, x + 92, y + 52, 21, got ? '#5b6577' : 'rgba(219,231,255,0.65)', 'left', 600);
  });
  button(90, 824, 220, 56, '← Menu', () => { state.screen = 'menu'; sfx.click(); }, { size: 25 });
}

function drawPlay(now) {
  drawBackground();
  const scene = state.scene;
  const mode = MODES.find((m) => m.id === state.mode);

  // HUD
  text('DOUBLE TAKE', 40, 42, 34, '#ffffff', 'left', 900);
  text(`${mode.name} · ${difficulty().name}`, 40, 80, 22, '#ffd34d', 'left', 800);
  text(`${scene.world.name} — ${scene.name}`, 40, 112, 22, '#dbe7ff', 'left', 600);

  const total = scene.diffs.length;
  pill(560, 22, 480, 66, `FOUND ${state.found}/${total}   ·   ${remaining()} TO GO`, '#ffffff', '#1c2430', 34);
  // progress dots
  scene.diffs.forEach((d, i) => {
    const x = 800 + (i - (total - 1) / 2) * 34;
    ctx.beginPath(); ctx.arc(x, 112, 11, 0, Math.PI * 2);
    ctx.fillStyle = d.found ? '#2ecc71' : 'rgba(255,255,255,0.35)'; ctx.fill();
    if (d.found) {
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - 5, 112); ctx.lineTo(x - 1, 116); ctx.lineTo(x + 6, 107); ctx.stroke();
    }
  });

  const lowTime = Number.isFinite(state.timeLeft) && state.timeLeft <= 15 && state.phase === 'play';
  pill(1090, 22, 210, 66, `⏱ ${fmtTime(state.timeLeft)}`, lowTime ? '#e63946' : 'rgba(255,255,255,0.16)', '#fff', 34);
  pill(1320, 22, 240, 66, `Score ${state.score}`, 'rgba(255,255,255,0.16)', '#fff', 30);
  if (state.mode === 'versus') {
    pill(1090, 94, 210, 40, `P1 ${state.versusScore[0]}`, state.turn === 0 ? '#ffd34d' : 'rgba(255,255,255,0.16)', state.turn === 0 ? '#1c2430' : '#fff', 24);
    pill(1320, 94, 240, 40, `P2 ${state.versusScore[1]}`, state.turn === 1 ? '#ffd34d' : 'rgba(255,255,255,0.16)', state.turn === 1 ? '#1c2430' : '#fff', 24);
  } else if (state.streak >= 2) {
    pill(1180, 94, 380, 40, `Streak ×${state.streak} — bonus points!`, '#f4842c', '#fff', 24);
  } else if (state.mode === 'blitz') {
    pill(1180, 94, 380, 40, `Blitz: ${state.blitzFinds} found · scene ${state.blitzScenes + 1}`, 'rgba(255,255,255,0.16)', '#fff', 24);
  }

  drawPanel(scene, LEFT_X, scene.left, '◀  ORIGINAL');
  drawPanel(scene, RIGHT_X, scene.right, 'CHANGED  ▶');
  drawMarkers(now);

  if (state.phase === 'study') {
    rr(RIGHT_X, PANEL_Y, PANEL_W, PANEL_H, 16);
    ctx.fillStyle = 'rgba(20,24,60,0.93)'; ctx.fill();
    text('◐', RIGHT_X + PANEL_W / 2, PANEL_Y + 210, 110, '#ffd34d', 'center', 900);
    text('MEMORISE THE LEFT PICTURE', RIGHT_X + PANEL_W / 2, PANEL_Y + 320, 40, '#ffffff', 'center', 900);
    text('The changed picture appears when the countdown ends.', RIGHT_X + PANEL_W / 2, PANEL_Y + 368, 25, '#dbe7ff', 'center', 600);
    pill(RIGHT_X + PANEL_W / 2 - 90, PANEL_Y + 410, 180, 70, String(Math.ceil(state.studyLeft)), '#ffd34d', '#1c2430', 44);
  }

  // particles + floaters
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.color; ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of state.floaters) text(f.text, f.x, f.y, 34, f.color, 'center', 900);

  if (state.cursor.visible && state.phase === 'play') {
    const { x, y } = state.cursor;
    ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 38, y); ctx.lineTo(x - 14, y); ctx.moveTo(x + 14, y); ctx.lineTo(x + 38, y);
    ctx.moveTo(x, y - 38); ctx.lineTo(x, y - 14); ctx.moveTo(x, y + 14); ctx.lineTo(x, y + 38);
    ctx.stroke();
  }

  // bottom bar
  const by = 806;
  button(40, by, 200, 62, `💡 Hint ×${state.hintsLeft}`, useHint, { size: 26, disabled: state.hintsLeft <= 0 || state.phase !== 'play' });
  button(258, by, 200, 62, state.paused ? '▶ Resume' : '⏸ Pause', () => { state.paused = !state.paused; sfx.click(); }, { size: 26 });
  button(476, by, 220, 62, '↻ Restart', () => { sfx.click(); startRun(state.mode, state.sceneIndex); }, { size: 26 });
  const msgAge = (now - state.messageAt) / 1000;
  if (state.message && msgAge < 6) {
    text(state.message, 730, by + 31, 25, '#ffffff', 'left', 700);
  }
  button(1360, by, 200, 62, '✕ Menu', () => { state.screen = 'menu'; sfx.click(); }, { size: 26 });

  if (state.paused && state.phase !== 'done') {
    ctx.fillStyle = 'rgba(10,14,50,0.72)'; ctx.fillRect(0, 0, W, H);
    text('⏸ PAUSED', W / 2, 380, 76, '#ffffff', 'center', 900);
    text('The pictures are hidden while you rest your eyes.', W / 2, 448, 27, '#dbe7ff', 'center', 600);
    button(W / 2 - 170, 500, 340, 72, '▶ Resume', () => { state.paused = false; }, { size: 30, color: '#ffd34d' });
  }

  if (state.phase === 'done' && state.result) drawResult();
}

function drawResult() {
  const { won, stars } = state.result;
  ctx.fillStyle = 'rgba(10,14,50,0.66)'; ctx.fillRect(0, 0, W, H);
  const x = W / 2 - 380, y = 190;
  rr(x, y + 8, 760, 500, 30); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
  rr(x, y, 760, 500, 30); ctx.fillStyle = '#ffffff'; ctx.fill();
  if (state.mode === 'versus') {
    const [a, b] = state.versusScore;
    text(a === b ? '🤝 IT’S A DRAW!' : `🏆 PLAYER ${a > b ? 1 : 2} WINS!`, W / 2, y + 84, 52, '#1c2430', 'center', 900);
    text(`Player 1  ${a} pts      ·      Player 2  ${b} pts`, W / 2, y + 152, 32, '#5b6577', 'center', 800);
  } else if (state.mode === 'blitz') {
    text('⚡ TIME! BLITZ OVER', W / 2, y + 84, 52, '#1c2430', 'center', 900);
    text(`${state.blitzFinds} differences across ${state.blitzScenes + 1} scenes · best ${save.blitzBest}`, W / 2, y + 152, 30, '#5b6577', 'center', 800);
  } else {
    text(won ? '🎉 SCENE CLEARED!' : '⏰ TIME UP!', W / 2, y + 84, 54, '#1c2430', 'center', 900);
    for (let i = 0; i < 3; i++) {
      const big = i === 1;
      starShape(W / 2 + (i - 1) * 120, y + 190, big ? 58 : 46, i < stars ? '#ffb703' : '#dfe4ee');
    }
    text(won ? `${state.scene.world.name} — ${state.scene.name}` : `${remaining()} difference${remaining() === 1 ? '' : 's'} stayed hidden.`, W / 2, y + 268, 28, '#5b6577', 'center', 700);
  }
  text(`Score ${state.score}   ·   Mistakes ${state.mistakes}   ·   Hints used ${state.hintsUsed}   ·   Best streak ${state.bestRunStreak}`, W / 2, y + 330, 26, '#1c2430', 'center', 800);
  const hasNext = state.mode === 'classic' && state.sceneIndex < SCENE_COUNT - 1;
  if (hasNext && won) {
    button(W / 2 - 350, y + 382, 330, 70, 'Next scene ▶', () => { sfx.click(); startRun('classic', state.sceneIndex + 1); }, { size: 29, color: '#2ecc71', textColor: '#ffffff', hover: '#27ae60' });
  } else {
    button(W / 2 - 350, y + 382, 330, 70, '↻ Play again', () => { sfx.click(); startRun(state.mode, state.sceneIndex); }, { size: 29, color: '#2ecc71', textColor: '#ffffff', hover: '#27ae60' });
  }
  button(W / 2 + 20, y + 382, 330, 70, '🗺 World Map', () => { state.screen = 'map'; sfx.click(); }, { size: 29 });
}

function drawToast(now) {
  if (!state.toast) return;
  const age = (now - state.toastAt) / 1000;
  if (age > 3.6) { state.toast = ''; return; }
  const slide = Math.min(1, age * 4) * (age > 3.1 ? Math.max(0, (3.6 - age) * 2) : 1);
  ctx.save();
  ctx.globalAlpha = slide;
  pill(W / 2 - 320, 18, 640, 58, state.toast, '#1c2430', '#ffd34d', 27);
  ctx.restore();
}

// ---------- loop ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (state.screen === 'play' && !state.paused) {
    if (state.phase === 'study') {
      state.studyLeft -= dt;
      if (state.studyLeft <= 0) { state.phase = 'play'; say('Now spot the differences — from memory!'); sfx.hint(); }
    } else if (state.phase === 'play') {
      state.elapsed += dt;
      if (Number.isFinite(state.timeLeft)) {
        const before = Math.ceil(state.timeLeft);
        state.timeLeft -= dt;
        if (state.timeLeft <= 5.5 && Math.ceil(state.timeLeft) !== before && state.timeLeft > 0) sfx.tick();
        if (state.timeLeft <= 0) { state.timeLeft = 0; finishRun(state.mode === 'versus' ? true : false); }
      }
    }
  }
  for (const p of state.particles) {
    p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const f of state.floaters) { f.life -= dt; f.y -= 55 * dt; }
  state.floaters = state.floaters.filter((f) => f.life > 0);

  buttons = [];
  if (state.screen === 'menu') drawMenu();
  else if (state.screen === 'map') drawMap();
  else if (state.screen === 'trophies') drawTrophies();
  else drawPlay(now);
  drawToast(now);
  requestAnimationFrame(frame);
}

// ---------- input ----------
function toGame(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * W,
    y: ((ev.clientY - rect.top) / rect.height) * H,
  };
}
canvas.addEventListener('pointermove', (ev) => { hover = toGame(ev); });
canvas.addEventListener('pointerdown', (ev) => {
  const p = toGame(ev);
  hover = p;
  sfx.unlock();
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { b.action(); return; }
  }
  attempt(p.x, p.y);
});
window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === 'h') useHint();
  else if (k === 'p' || k === ' ') { if (state.screen === 'play') { state.paused = !state.paused; ev.preventDefault(); } }
  else if (k === 'm') { setMuted(!isMuted()); save.muted = isMuted(); persist(); }
  else if (k === 'escape') { state.screen = 'menu'; }
  else if (k.startsWith('arrow')) {
    ev.preventDefault();
    state.cursor.visible = true;
    const step = ev.shiftKey ? 10 : 34;
    if (k === 'arrowleft') state.cursor.x -= step;
    if (k === 'arrowright') state.cursor.x += step;
    if (k === 'arrowup') state.cursor.y -= step;
    if (k === 'arrowdown') state.cursor.y += step;
    state.cursor.x = Math.max(20, Math.min(W - 20, state.cursor.x));
    state.cursor.y = Math.max(20, Math.min(H - 20, state.cursor.y));
  } else if (k === 'enter') {
    if (state.screen === 'play') attempt(state.cursor.x, state.cursor.y);
  } else if (k === 'tab') {
    ev.preventDefault();
    state.cursor.visible = true;
    state.cursor.x = state.cursor.x < W / 2 ? RIGHT_X + PANEL_W / 2 : LEFT_X + PANEL_W / 2;
    state.cursor.y = PANEL_Y + PANEL_H / 2;
  }
});

function resize() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.width = W; canvas.height = H;
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', resize);
resize();

// ---------- screenshot / demo states (?shot=play|map|blitz|versus|menu) ----------
const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'play' || shot === 'blitz' || shot === 'versus') {
  const worldIdx = shot === 'play' ? 0 : shot === 'blitz' ? 5 : 2;
  const sceneIdx = shot === 'play' ? 2 : shot === 'blitz' ? 0 : 3;
  startRun(shot === 'play' ? 'classic' : shot, worldIdx * 6 + sceneIdx);
  state.runSeed = 20261216;
  state.scene = buildScene(worldIdx, sceneIdx, `shot-${shot}-20261216`, shot === 'versus' ? 8 : 7);
  for (const diff of state.scene.diffs) diff.r += difficulty().radius;
  state.scene.diffs.slice(0, 3).forEach((d) => { d.found = true; });
  state.found = 3; state.streak = 3; state.score = 475;
  state.timeLeft = shot === 'blitz' ? 58 : shot === 'versus' ? 214 : 142;
  if (shot === 'versus') { state.versusScore = [350, 250]; state.turn = 1; }
  if (shot === 'blitz') { state.blitzFinds = 11; state.blitzScenes = 2; }
  say(shot === 'versus' ? 'Player 2 to click — 5 differences still hiding!' : 'Found it — a colour changed! 4 to go.');
} else if (shot === 'map') {
  for (let i = 0; i < 21; i++) save.stars[`${Math.floor(i / 6)}-${i % 6}`] = (i % 3) + 1;
  save.unlocked = 24;
  save.achievements = ACHIEVEMENTS.slice(0, 6).map((a) => a.id);
  state.screen = 'map';
} else if (shot === 'menu') {
  save.stars = { '0-0': 3, '0-1': 2, '0-2': 3, '1-0': 2 };
  state.screen = 'menu';
}

window.__doubleTake = { state, save, startRun, attempt, useHint };
requestAnimationFrame(frame);

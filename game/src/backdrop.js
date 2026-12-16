// Scene backdrops: sky gradient, a far silhouette band per world (sea, hills,
// reef rocks, dunes, a planet horizon, fairground tents), the ground, and a
// scatter of tiny details (sparkles, grass tufts, bubbles, bunting) seeded so
// both pictures share them exactly.
import { makeRng } from './rng.js';
import { PANEL_W, PANEL_H } from './scenes.js';

function hills(ctx, world, rng, baseY, amp, color) {
  ctx.beginPath();
  ctx.moveTo(0, PANEL_H);
  ctx.lineTo(0, baseY);
  const steps = 6;
  for (let i = 1; i <= steps; i++) {
    const x = (PANEL_W / steps) * i;
    const y = baseY + rng.range(-amp, amp);
    ctx.quadraticCurveTo(x - PANEL_W / steps / 2, y - amp, x, y);
  }
  ctx.lineTo(PANEL_W, PANEL_H);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

export function drawBackdrop(ctx, scene, ox, oy) {
  const { world } = scene;
  const rng = makeRng(scene.backdropSeed);
  ctx.save();
  ctx.translate(ox, oy);
  ctx.beginPath();
  ctx.rect(0, 0, PANEL_W, PANEL_H);
  ctx.clip();

  const sky = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  sky.addColorStop(0, world.sky[0]);
  sky.addColorStop(1, world.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  if (world.backdrop === 'space' || world.backdrop === 'reef') {
    for (let i = 0; i < 90; i++) {
      const x = rng.range(0, PANEL_W), y = rng.range(0, PANEL_H * 0.75), r = rng.range(1, 3.2);
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = world.backdrop === 'space' ? 'rgba(255,255,255,0.85)' : 'rgba(190,240,255,0.5)';
      ctx.fill();
    }
  }
  if (world.backdrop === 'reef') {
    ctx.strokeStyle = 'rgba(160,225,255,0.35)';
    ctx.lineWidth = 26;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(90 + i * 180, -20);
      ctx.lineTo(30 + i * 180, PANEL_H * 0.8);
      ctx.stroke();
    }
  }

  // Far band, then ground.
  if (world.backdrop === 'sea') {
    ctx.fillStyle = world.far;
    ctx.globalAlpha = 0.55;
    ctx.fillRect(0, 300, PANEL_W, 130);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 16; i++) {
      const x = rng.range(20, PANEL_W - 70), y = rng.range(318, 415);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 22, y - 9, x + 46, y); ctx.stroke();
    }
  } else if (world.backdrop === 'space') {
    ctx.beginPath();
    ctx.ellipse(PANEL_W * 0.82, 150, 190, 190, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(120,90,220,0.35)';
    ctx.fill();
    hills(ctx, world, rng, 470, 34, world.far);
  } else if (world.backdrop === 'fair') {
    for (let i = 0; i < 5; i++) {
      const x = 40 + i * 160, w = 150;
      ctx.beginPath();
      ctx.moveTo(x, 430); ctx.lineTo(x + w / 2, 300); ctx.lineTo(x + w, 430);
      ctx.closePath();
      ctx.fillStyle = i % 2 ? 'rgba(255,112,166,0.5)' : 'rgba(255,255,255,0.55)';
      ctx.fill();
    }
    // Bunting across the top.
    for (let row = 0; row < 2; row++) {
      const y0 = 26 + row * 44;
      ctx.strokeStyle = 'rgba(90,40,80,0.45)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, y0);
      ctx.quadraticCurveTo(PANEL_W / 2, y0 + 70, PANEL_W, y0); ctx.stroke();
      const cols = ['#ff5964', '#ffd34d', '#06d6a0', '#4361ee', '#ff70a6'];
      for (let i = 0; i < 14; i++) {
        const t = (i + 0.5) / 14;
        const x = t * PANEL_W;
        const y = y0 + Math.sin(t * Math.PI) * 36;
        ctx.beginPath();
        ctx.moveTo(x - 13, y); ctx.lineTo(x + 13, y); ctx.lineTo(x, y + 28);
        ctx.closePath(); ctx.fillStyle = cols[i % cols.length]; ctx.fill();
      }
    }
  } else {
    hills(ctx, world, rng, world.backdrop === 'dunes' ? 420 : 400, world.backdrop === 'dunes' ? 46 : 60, world.far);
    if (world.backdrop === 'hills') hills(ctx, world, rng, 460, 40, 'rgba(45,106,79,0.55)');
  }

  const ground = ctx.createLinearGradient(0, 430, 0, PANEL_H);
  ground.addColorStop(0, world.ground);
  ground.addColorStop(1, world.ground2);
  ctx.fillStyle = ground;
  ctx.beginPath();
  ctx.moveTo(0, PANEL_H);
  ctx.lineTo(0, 452);
  ctx.quadraticCurveTo(PANEL_W * 0.3, 428, PANEL_W * 0.55, 450);
  ctx.quadraticCurveTo(PANEL_W * 0.8, 470, PANEL_W, 448);
  ctx.lineTo(PANEL_W, PANEL_H);
  ctx.closePath();
  ctx.fill();

  // Ground speckle: grass, sand ripples, moon dust, confetti.
  for (let i = 0; i < 70; i++) {
    const x = rng.range(8, PANEL_W - 8), y = rng.range(462, PANEL_H - 10);
    if (world.backdrop === 'fair') {
      ctx.fillStyle = ['#ff5964', '#ffd34d', '#06d6a0', '#4361ee'][i % 4];
      ctx.save(); ctx.translate(x, y); ctx.rotate(rng.range(0, 3));
      ctx.fillRect(-5, -2, 10, 4); ctx.restore();
    } else if (world.backdrop === 'space' || world.backdrop === 'reef') {
      ctx.beginPath(); ctx.arc(x, y, rng.range(2, 6), 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y - 11);
      ctx.moveTo(x + 5, y); ctx.lineTo(x + 8, y - 12); ctx.stroke();
    }
  }
  ctx.restore();
}

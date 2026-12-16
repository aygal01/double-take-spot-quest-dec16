// Procedural picture-book art: every prop in every scene is painted here with
// canvas paths — no images, no fonts, no network. Each painter draws one object
// centred on (o.x, o.y) with radius o.s, main colour o.c, accent o.c2, an
// optional mirror (o.flip) and an optional stripe pattern (o.pattern).
// Difference types lean on these knobs: colour swap changes c, pattern toggles
// stripes, mirrored flips the drawing, size scales s, moved shifts x/y.

function path(ctx, pts) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
}
function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function rect(ctx, x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
function stripes(ctx, o, clip) {
  if (!o.pattern) return;
  ctx.save(); clip(); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (let i = -3; i < 4; i++) ctx.fillRect(o.x + i * o.s * 0.42 - o.s * 0.11, o.y - o.s * 1.3, o.s * 0.22, o.s * 2.6);
  ctx.restore();
}
function dots(ctx, o, clip) {
  if (!o.pattern) return;
  ctx.save(); clip(); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  for (let r = -2; r <= 2; r++) for (let c = -2; c <= 2; c++)
    circle(ctx, o.x + c * o.s * 0.45 + (r % 2) * o.s * 0.2, o.y + r * o.s * 0.45, o.s * 0.11, 'rgba(255,255,255,0.65)');
  ctx.restore();
}

const P = {
  sun(ctx, o) {
    ctx.strokeStyle = o.c; ctx.lineWidth = o.s * 0.16; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.4;
      ctx.beginPath();
      ctx.moveTo(o.x + Math.cos(a) * o.s * 0.72, o.y + Math.sin(a) * o.s * 0.72);
      ctx.lineTo(o.x + Math.cos(a) * o.s * 1.05, o.y + Math.sin(a) * o.s * 1.05);
      ctx.stroke();
    }
    circle(ctx, o.x, o.y, o.s * 0.62, o.c);
    circle(ctx, o.x - o.s * 0.2, o.y - o.s * 0.08, o.s * 0.07, '#7a4a12');
    circle(ctx, o.x + o.s * 0.2, o.y - o.s * 0.08, o.s * 0.07, '#7a4a12');
    ctx.strokeStyle = '#7a4a12'; ctx.lineWidth = o.s * 0.07;
    ctx.beginPath(); ctx.arc(o.x, o.y + o.s * 0.05, o.s * 0.3, 0.25, Math.PI - 0.25); ctx.stroke();
  },
  moon(ctx, o) {
    circle(ctx, o.x, o.y, o.s * 0.8, o.c);
    circle(ctx, o.x + o.s * 0.42, o.y - o.s * 0.25, o.s * 0.68, o.sky || '#223');
    circle(ctx, o.x - o.s * 0.35, o.y + o.s * 0.3, o.s * 0.12, 'rgba(0,0,0,0.12)');
  },
  cloud(ctx, o) {
    ellipse(ctx, o.x, o.y + o.s * 0.18, o.s * 0.95, o.s * 0.42, o.c);
    circle(ctx, o.x - o.s * 0.45, o.y, o.s * 0.45, o.c);
    circle(ctx, o.x + o.s * 0.1, o.y - o.s * 0.28, o.s * 0.55, o.c);
    circle(ctx, o.x + o.s * 0.55, o.y + o.s * 0.02, o.s * 0.4, o.c);
  },
  star(ctx, o) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? o.s * 0.45 : o.s;
      pts.push([o.x + Math.cos(a) * r, o.y + Math.sin(a) * r]);
    }
    path(ctx, pts); ctx.fillStyle = o.c; ctx.fill();
    circle(ctx, o.x, o.y, o.s * 0.16, o.c2);
  },
  tree(ctx, o) {
    rect(ctx, o.x - o.s * 0.12, o.y + o.s * 0.25, o.s * 0.24, o.s * 0.75, '#7a4a2b');
    circle(ctx, o.x, o.y - o.s * 0.35, o.s * 0.72, o.c);
    circle(ctx, o.x - o.s * 0.5, o.y, o.s * 0.48, o.c);
    circle(ctx, o.x + o.s * 0.5, o.y, o.s * 0.48, o.c);
    dots(ctx, o, () => { ctx.beginPath(); ctx.arc(o.x, o.y - o.s * 0.2, o.s * 0.95, 0, Math.PI * 2); });
    circle(ctx, o.x - o.s * 0.3, o.y - o.s * 0.45, o.s * 0.11, o.c2);
    circle(ctx, o.x + o.s * 0.35, o.y - o.s * 0.1, o.s * 0.11, o.c2);
    circle(ctx, o.x + o.s * 0.05, o.y + o.s * 0.18, o.s * 0.11, o.c2);
  },
  pine(ctx, o) {
    rect(ctx, o.x - o.s * 0.1, o.y + o.s * 0.55, o.s * 0.2, o.s * 0.45, '#6b3f22');
    for (let i = 0; i < 3; i++) {
      const w = o.s * (1.05 - i * 0.28), top = o.y - o.s * (1.05 - i * 0.42), bot = top + o.s * 0.72;
      path(ctx, [[o.x - w / 2, bot], [o.x + w / 2, bot], [o.x, top]]);
      ctx.fillStyle = o.c; ctx.fill();
    }
    circle(ctx, o.x, o.y - o.s * 1.08, o.s * 0.1, o.c2);
  },
  house(ctx, o) {
    rect(ctx, o.x - o.s * 0.7, o.y - o.s * 0.05, o.s * 1.4, o.s * 0.95, o.c);
    stripes(ctx, o, () => { ctx.beginPath(); ctx.rect(o.x - o.s * 0.7, o.y - o.s * 0.05, o.s * 1.4, o.s * 0.95); });
    path(ctx, [[o.x - o.s * 0.88, o.y - o.s * 0.02], [o.x + o.s * 0.88, o.y - o.s * 0.02], [o.x, o.y - o.s * 0.85]]);
    ctx.fillStyle = o.c2; ctx.fill();
    rect(ctx, o.x + o.s * 0.38, o.y - o.s * 0.78, o.s * 0.22, o.s * 0.42, '#8a8f98');
    rect(ctx, o.x - o.s * 0.16, o.y + o.s * 0.32, o.s * 0.34, o.s * 0.58, '#5b3a24');
    circle(ctx, o.x + o.s * 0.1, o.y + o.s * 0.62, o.s * 0.045, '#ffd34d');
    rect(ctx, o.x - o.s * 0.58, o.y + o.s * 0.18, o.s * 0.3, o.s * 0.3, '#ffe9a8');
    rect(ctx, o.x + o.s * 0.3, o.y + o.s * 0.18, o.s * 0.3, o.s * 0.3, '#ffe9a8');
  },
  lamp(ctx, o) {
    rect(ctx, o.x - o.s * 0.06, o.y - o.s * 0.35, o.s * 0.12, o.s * 1.3, '#3c4450');
    rect(ctx, o.x - o.s * 0.3, o.y + o.s * 0.9, o.s * 0.6, o.s * 0.12, '#3c4450');
    circle(ctx, o.x, o.y - o.s * 0.62, o.s * 0.42, 'rgba(255,214,90,0.35)');
    circle(ctx, o.x, o.y - o.s * 0.62, o.s * 0.26, o.c);
    path(ctx, [[o.x - o.s * 0.34, o.y - o.s * 0.82], [o.x + o.s * 0.34, o.y - o.s * 0.82], [o.x, o.y - o.s * 1.12]]);
    ctx.fillStyle = o.c2; ctx.fill();
  },
  flower(ctx, o) {
    ctx.strokeStyle = '#2e8b57'; ctx.lineWidth = o.s * 0.12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(o.x, o.y + o.s * 0.95); ctx.quadraticCurveTo(o.x + o.s * 0.15, o.y + o.s * 0.4, o.x, o.y); ctx.stroke();
    ellipse(ctx, o.x + o.s * 0.3, o.y + o.s * 0.55, o.s * 0.3, o.s * 0.14, '#3fae6a', -0.6);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ellipse(ctx, o.x + Math.cos(a) * o.s * 0.42, o.y - o.s * 0.25 + Math.sin(a) * o.s * 0.42, o.s * 0.34, o.s * 0.22, o.c, a);
    }
    circle(ctx, o.x, o.y - o.s * 0.25, o.s * 0.3, o.c2);
    dots(ctx, o, () => { ctx.beginPath(); ctx.arc(o.x, o.y - o.s * 0.25, o.s * 0.3, 0, Math.PI * 2); });
  },
  mushroom(ctx, o) {
    path(ctx, [[o.x - o.s * 0.3, o.y + o.s * 0.85], [o.x - o.s * 0.2, o.y + o.s * 0.05], [o.x + o.s * 0.2, o.y + o.s * 0.05], [o.x + o.s * 0.3, o.y + o.s * 0.85]]);
    ctx.fillStyle = '#f3e5cf'; ctx.fill();
    ctx.beginPath(); ctx.arc(o.x, o.y + o.s * 0.1, o.s * 0.85, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = o.c; ctx.fill();
    circle(ctx, o.x - o.s * 0.4, o.y - o.s * 0.35, o.s * 0.14, '#fff');
    circle(ctx, o.x + o.s * 0.25, o.y - o.s * 0.5, o.s * 0.17, '#fff');
    circle(ctx, o.x + o.s * 0.55, o.y - o.s * 0.12, o.s * 0.1, '#fff');
  },
  butterfly(ctx, o) {
    ellipse(ctx, o.x - o.s * 0.48, o.y - o.s * 0.3, o.s * 0.5, o.s * 0.34, o.c, -0.7);
    ellipse(ctx, o.x + o.s * 0.48, o.y - o.s * 0.3, o.s * 0.5, o.s * 0.34, o.c, 0.7);
    ellipse(ctx, o.x - o.s * 0.42, o.y + o.s * 0.32, o.s * 0.4, o.s * 0.28, o.c2, 0.6);
    ellipse(ctx, o.x + o.s * 0.42, o.y + o.s * 0.32, o.s * 0.4, o.s * 0.28, o.c2, -0.6);
    ellipse(ctx, o.x, o.y, o.s * 0.13, o.s * 0.55, '#333a45');
    circle(ctx, o.x, o.y - o.s * 0.6, o.s * 0.17, '#333a45');
    ctx.strokeStyle = '#333a45'; ctx.lineWidth = o.s * 0.06;
    ctx.beginPath(); ctx.moveTo(o.x, o.y - o.s * 0.7); ctx.quadraticCurveTo(o.x - o.s * 0.4, o.y - o.s * 1.05, o.x - o.s * 0.55, o.y - o.s * 0.95); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(o.x, o.y - o.s * 0.7); ctx.quadraticCurveTo(o.x + o.s * 0.4, o.y - o.s * 1.05, o.x + o.s * 0.55, o.y - o.s * 0.95); ctx.stroke();
  },
  bird(ctx, o) {
    ellipse(ctx, o.x, o.y, o.s * 0.72, o.s * 0.5, o.c, -0.25);
    circle(ctx, o.x + o.s * 0.58, o.y - o.s * 0.42, o.s * 0.36, o.c);
    ellipse(ctx, o.x - o.s * 0.12, o.y - o.s * 0.05, o.s * 0.42, o.s * 0.24, o.c2, -0.5);
    path(ctx, [[o.x - o.s * 0.62, o.y - o.s * 0.1], [o.x - o.s * 1.1, o.y - o.s * 0.42], [o.x - o.s * 0.95, o.y + o.s * 0.22]]);
    ctx.fillStyle = o.c2; ctx.fill();
    path(ctx, [[o.x + o.s * 0.88, o.y - o.s * 0.42], [o.x + o.s * 1.22, o.y - o.s * 0.3], [o.x + o.s * 0.86, o.y - o.s * 0.2]]);
    ctx.fillStyle = '#f59e0b'; ctx.fill();
    circle(ctx, o.x + o.s * 0.66, o.y - o.s * 0.5, o.s * 0.07, '#1c2430');
    ellipse(ctx, o.x + o.s * 0.15, o.y + o.s * 0.32, o.s * 0.4, o.s * 0.22, 'rgba(255,255,255,0.75)', -0.2);
  },
  cat(ctx, o) {
    ellipse(ctx, o.x, o.y + o.s * 0.35, o.s * 0.62, o.s * 0.48, o.c);
    circle(ctx, o.x - o.s * 0.15, o.y - o.s * 0.35, o.s * 0.48, o.c);
    path(ctx, [[o.x - o.s * 0.55, o.y - o.s * 0.62], [o.x - o.s * 0.5, o.y - o.s * 1.05], [o.x - o.s * 0.18, o.y - o.s * 0.75]]);
    ctx.fillStyle = o.c; ctx.fill();
    path(ctx, [[o.x + o.s * 0.02, o.y - o.s * 0.78], [o.x + o.s * 0.3, o.y - o.s * 1.05], [o.x + o.s * 0.3, o.y - o.s * 0.55]]);
    ctx.fillStyle = o.c; ctx.fill();
    ctx.strokeStyle = o.c; ctx.lineWidth = o.s * 0.18; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(o.x + o.s * 0.55, o.y + o.s * 0.6);
    ctx.quadraticCurveTo(o.x + o.s * 1.1, o.y + o.s * 0.5, o.x + o.s * 0.95, o.y - o.s * 0.25); ctx.stroke();
    stripes(ctx, o, () => { ctx.beginPath(); ctx.ellipse(o.x, o.y + o.s * 0.35, o.s * 0.62, o.s * 0.48, 0, 0, Math.PI * 2); });
    circle(ctx, o.x - o.s * 0.32, o.y - o.s * 0.4, o.s * 0.06, '#1c2430');
    circle(ctx, o.x + o.s * 0.02, o.y - o.s * 0.4, o.s * 0.06, '#1c2430');
    path(ctx, [[o.x - o.s * 0.2, o.y - o.s * 0.24], [o.x - o.s * 0.08, o.y - o.s * 0.24], [o.x - o.s * 0.14, o.y - o.s * 0.14]]);
    ctx.fillStyle = '#e56b8c'; ctx.fill();
  },
  boat(ctx, o) {
    path(ctx, [[o.x - o.s * 0.95, o.y + o.s * 0.25], [o.x + o.s * 0.95, o.y + o.s * 0.25], [o.x + o.s * 0.62, o.y + o.s * 0.78], [o.x - o.s * 0.62, o.y + o.s * 0.78]]);
    ctx.fillStyle = o.c; ctx.fill();
    stripes(ctx, o, () => { ctx.beginPath(); ctx.rect(o.x - o.s, o.y + o.s * 0.2, o.s * 2, o.s * 0.65); });
    rect(ctx, o.x - o.s * 0.05, o.y - o.s * 1.05, o.s * 0.1, o.s * 1.32, '#6b3f22');
    path(ctx, [[o.x + o.s * 0.08, o.y - o.s * 1.0], [o.x + o.s * 0.08, o.y + o.s * 0.15], [o.x + o.s * 0.72, o.y + o.s * 0.15]]);
    ctx.fillStyle = o.c2; ctx.fill();
    path(ctx, [[o.x - o.s * 0.1, o.y - o.s * 0.9], [o.x - o.s * 0.1, o.y + o.s * 0.15], [o.x - o.s * 0.58, o.y + o.s * 0.15]]);
    ctx.fillStyle = '#ffffff'; ctx.fill();
    path(ctx, [[o.x, o.y - o.s * 1.05], [o.x + o.s * 0.42, o.y - o.s * 0.94], [o.x, o.y - o.s * 0.82]]);
    ctx.fillStyle = '#e63946'; ctx.fill();
  },
  lighthouse(ctx, o) {
    path(ctx, [[o.x - o.s * 0.42, o.y + o.s * 0.95], [o.x - o.s * 0.28, o.y - o.s * 0.55], [o.x + o.s * 0.28, o.y - o.s * 0.55], [o.x + o.s * 0.42, o.y + o.s * 0.95]]);
    ctx.fillStyle = '#f7f3ea'; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = o.c;
    ctx.fillRect(o.x - o.s * 0.5, o.y - o.s * 0.35, o.s, o.s * 0.34);
    ctx.fillRect(o.x - o.s * 0.5, o.y + o.s * 0.32, o.s, o.s * 0.36);
    ctx.restore();
    rect(ctx, o.x - o.s * 0.34, o.y - o.s * 0.92, o.s * 0.68, o.s * 0.4, '#ffe9a8');
    path(ctx, [[o.x - o.s * 0.45, o.y - o.s * 0.9], [o.x + o.s * 0.45, o.y - o.s * 0.9], [o.x, o.y - o.s * 1.28]]);
    ctx.fillStyle = o.c2; ctx.fill();
    rect(ctx, o.x - o.s * 0.13, o.y + o.s * 0.5, o.s * 0.26, o.s * 0.45, '#33404f');
  },
  fish(ctx, o) {
    ellipse(ctx, o.x, o.y, o.s * 0.78, o.s * 0.46, o.c);
    path(ctx, [[o.x - o.s * 0.68, o.y], [o.x - o.s * 1.18, o.y - o.s * 0.48], [o.x - o.s * 1.18, o.y + o.s * 0.48]]);
    ctx.fillStyle = o.c2; ctx.fill();
    stripes(ctx, o, () => { ctx.beginPath(); ctx.ellipse(o.x, o.y, o.s * 0.78, o.s * 0.46, 0, 0, Math.PI * 2); });
    path(ctx, [[o.x - o.s * 0.1, o.y - o.s * 0.42], [o.x + o.s * 0.3, o.y - o.s * 0.78], [o.x + o.s * 0.42, o.y - o.s * 0.35]]);
    ctx.fillStyle = o.c2; ctx.fill();
    circle(ctx, o.x + o.s * 0.45, o.y - o.s * 0.12, o.s * 0.09, '#fff');
    circle(ctx, o.x + o.s * 0.48, o.y - o.s * 0.12, o.s * 0.05, '#1c2430');
  },
  crab(ctx, o) {
    ellipse(ctx, o.x, o.y + o.s * 0.15, o.s * 0.62, o.s * 0.44, o.c);
    circle(ctx, o.x - o.s * 0.82, o.y - o.s * 0.35, o.s * 0.3, o.c);
    circle(ctx, o.x + o.s * 0.82, o.y - o.s * 0.35, o.s * 0.3, o.c);
    circle(ctx, o.x - o.s * 0.82, o.y - o.s * 0.35, o.s * 0.15, o.c2);
    circle(ctx, o.x + o.s * 0.82, o.y - o.s * 0.35, o.s * 0.15, o.c2);
    ctx.strokeStyle = o.c; ctx.lineWidth = o.s * 0.11; ctx.lineCap = 'round';
    for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(o.x + side * o.s * 0.5, o.y + o.s * (0.25 + i * 0.16));
      ctx.lineTo(o.x + side * o.s * (0.95 + i * 0.08), o.y + o.s * (0.55 + i * 0.2));
      ctx.stroke();
    }
    circle(ctx, o.x - o.s * 0.2, o.y - o.s * 0.32, o.s * 0.11, '#fff');
    circle(ctx, o.x + o.s * 0.2, o.y - o.s * 0.32, o.s * 0.11, '#fff');
    circle(ctx, o.x - o.s * 0.2, o.y - o.s * 0.32, o.s * 0.055, '#1c2430');
    circle(ctx, o.x + o.s * 0.2, o.y - o.s * 0.32, o.s * 0.055, '#1c2430');
  },
  shell(ctx, o) {
    ctx.beginPath(); ctx.arc(o.x, o.y + o.s * 0.35, o.s * 0.8, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = o.c; ctx.fill();
    ctx.strokeStyle = o.c2; ctx.lineWidth = o.s * 0.07;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(o.x, o.y + o.s * 0.38);
      ctx.lineTo(o.x + i * o.s * 0.36, o.y - o.s * (0.42 - Math.abs(i) * 0.1)); ctx.stroke();
    }
    ellipse(ctx, o.x, o.y + o.s * 0.42, o.s * 0.55, o.s * 0.16, o.c2);
  },
  coral(ctx, o) {
    ctx.strokeStyle = o.c; ctx.lineWidth = o.s * 0.2; ctx.lineCap = 'round';
    const branch = (x, y, len, ang, w, depth) => {
      if (!depth) { circle(ctx, x, y, w * 0.9, o.c2); return; }
      const nx = x + Math.cos(ang) * len, ny = y + Math.sin(ang) * len;
      ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(nx, ny); ctx.stroke();
      branch(nx, ny, len * 0.72, ang - 0.55, w * 0.72, depth - 1);
      branch(nx, ny, len * 0.72, ang + 0.5, w * 0.72, depth - 1);
    };
    branch(o.x, o.y + o.s * 0.9, o.s * 0.62, -Math.PI / 2, o.s * 0.2, 3);
  },
  turtle(ctx, o) {
    ellipse(ctx, o.x, o.y, o.s * 0.78, o.s * 0.55, o.c);
    ellipse(ctx, o.x, o.y - o.s * 0.05, o.s * 0.55, o.s * 0.38, o.c2);
    circle(ctx, o.x - o.s * 0.25, o.y - o.s * 0.12, o.s * 0.16, o.c);
    circle(ctx, o.x + o.s * 0.22, o.y + o.s * 0.1, o.s * 0.16, o.c);
    circle(ctx, o.x + o.s * 0.88, o.y - o.s * 0.18, o.s * 0.26, '#7fb069');
    circle(ctx, o.x + o.s * 0.95, o.y - o.s * 0.26, o.s * 0.05, '#1c2430');
    ellipse(ctx, o.x - o.s * 0.55, o.y + o.s * 0.55, o.s * 0.3, o.s * 0.15, '#7fb069', 0.7);
    ellipse(ctx, o.x + o.s * 0.5, o.y + o.s * 0.55, o.s * 0.3, o.s * 0.15, '#7fb069', -0.7);
  },
  octopus(ctx, o) {
    ctx.beginPath(); ctx.arc(o.x, o.y - o.s * 0.1, o.s * 0.62, Math.PI, 0);
    ctx.lineTo(o.x + o.s * 0.62, o.y + o.s * 0.35);
    for (let i = 0; i < 4; i++) {
      const x = o.x + o.s * (0.45 - i * 0.3);
      ctx.quadraticCurveTo(x, o.y + o.s * 0.85, x - o.s * 0.15, o.y + o.s * 0.4);
    }
    ctx.closePath(); ctx.fillStyle = o.c; ctx.fill();
    dots(ctx, o, () => { ctx.beginPath(); ctx.arc(o.x, o.y - o.s * 0.1, o.s * 0.62, 0, Math.PI * 2); });
    circle(ctx, o.x - o.s * 0.24, o.y - o.s * 0.18, o.s * 0.11, '#fff');
    circle(ctx, o.x + o.s * 0.24, o.y - o.s * 0.18, o.s * 0.11, '#fff');
    circle(ctx, o.x - o.s * 0.24, o.y - o.s * 0.18, o.s * 0.055, '#1c2430');
    circle(ctx, o.x + o.s * 0.24, o.y - o.s * 0.18, o.s * 0.055, '#1c2430');
    circle(ctx, o.x - o.s * 0.42, o.y + o.s * 0.08, o.s * 0.1, 'rgba(255,120,160,0.7)');
    circle(ctx, o.x + o.s * 0.42, o.y + o.s * 0.08, o.s * 0.1, 'rgba(255,120,160,0.7)');
  },
  cactus(ctx, o) {
    ctx.fillStyle = o.c;
    const rr = (x, y, w, h) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, w / 2); ctx.fill(); };
    rr(o.x - o.s * 0.22, o.y - o.s * 1.0, o.s * 0.44, o.s * 1.95);
    rr(o.x - o.s * 0.78, o.y - o.s * 0.55, o.s * 0.32, o.s * 0.75);
    rr(o.x - o.s * 0.78, o.y - o.s * 0.12, o.s * 0.6, o.s * 0.3);
    rr(o.x + o.s * 0.48, o.y - o.s * 0.8, o.s * 0.32, o.s * 0.8);
    rr(o.x + o.s * 0.18, o.y - o.s * 0.28, o.s * 0.6, o.s * 0.3);
    circle(ctx, o.x, o.y - o.s * 1.08, o.s * 0.17, o.c2);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = o.s * 0.05;
    ctx.beginPath(); ctx.moveTo(o.x, o.y - o.s * 0.85); ctx.lineTo(o.x, o.y + o.s * 0.8); ctx.stroke();
  },
  camel(ctx, o) {
    ellipse(ctx, o.x, o.y + o.s * 0.05, o.s * 0.78, o.s * 0.42, o.c);
    circle(ctx, o.x - o.s * 0.25, o.y - o.s * 0.38, o.s * 0.3, o.c);
    circle(ctx, o.x + o.s * 0.28, o.y - o.s * 0.38, o.s * 0.3, o.c);
    rect(ctx, o.x - o.s * 0.42, o.y - o.s * 0.52, o.s * 0.85, o.s * 0.3, o.c2);
    stripes(ctx, o, () => { ctx.beginPath(); ctx.rect(o.x - o.s * 0.42, o.y - o.s * 0.52, o.s * 0.85, o.s * 0.3); });
    ctx.strokeStyle = o.c; ctx.lineWidth = o.s * 0.3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(o.x + o.s * 0.68, o.y - o.s * 0.15);
    ctx.quadraticCurveTo(o.x + o.s * 1.0, o.y - o.s * 0.55, o.x + o.s * 0.95, o.y - o.s * 0.85); ctx.stroke();
    ellipse(ctx, o.x + o.s * 1.05, o.y - o.s * 0.9, o.s * 0.3, o.s * 0.19, o.c, 0.3);
    circle(ctx, o.x + o.s * 1.0, o.y - o.s * 0.97, o.s * 0.05, '#1c2430');
    ctx.lineWidth = o.s * 0.16;
    for (const dx of [-0.55, -0.3, 0.35, 0.6]) {
      ctx.beginPath(); ctx.moveTo(o.x + dx * o.s, o.y + o.s * 0.35);
      ctx.lineTo(o.x + dx * o.s, o.y + o.s * 0.95); ctx.stroke();
    }
  },
  tent(ctx, o) {
    path(ctx, [[o.x - o.s * 1.0, o.y + o.s * 0.8], [o.x + o.s * 1.0, o.y + o.s * 0.8], [o.x, o.y - o.s * 0.85]]);
    ctx.fillStyle = o.c; ctx.fill();
    stripes(ctx, o, () => { ctx.beginPath(); ctx.moveTo(o.x - o.s, o.y + o.s * 0.8); ctx.lineTo(o.x + o.s, o.y + o.s * 0.8); ctx.lineTo(o.x, o.y - o.s * 0.85); ctx.closePath(); });
    path(ctx, [[o.x - o.s * 0.3, o.y + o.s * 0.8], [o.x + o.s * 0.3, o.y + o.s * 0.8], [o.x, o.y - o.s * 0.05]]);
    ctx.fillStyle = '#4a2f22'; ctx.fill();
    path(ctx, [[o.x, o.y - o.s * 0.85], [o.x + o.s * 0.45, o.y - o.s * 0.72], [o.x, o.y - o.s * 0.58]]);
    ctx.fillStyle = o.c2; ctx.fill();
  },
  rocket(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(0.5);
    ellipse(ctx, 0, -o.s * 0.15, o.s * 0.42, o.s * 0.85, o.c);
    path(ctx, [[-o.s * 0.4, o.s * 0.35], [-o.s * 0.85, o.s * 0.95], [-o.s * 0.15, o.s * 0.72]]);
    ctx.fillStyle = o.c2; ctx.fill();
    path(ctx, [[o.s * 0.4, o.s * 0.35], [o.s * 0.85, o.s * 0.95], [o.s * 0.15, o.s * 0.72]]);
    ctx.fillStyle = o.c2; ctx.fill();
    circle(ctx, 0, -o.s * 0.35, o.s * 0.24, '#bfe8ff');
    circle(ctx, 0, -o.s * 0.35, o.s * 0.24, null);
    ctx.strokeStyle = o.c2; ctx.lineWidth = o.s * 0.08; ctx.stroke();
    path(ctx, [[-o.s * 0.2, o.s * 0.68], [o.s * 0.2, o.s * 0.68], [0, o.s * 1.3]]);
    ctx.fillStyle = '#ffb703'; ctx.fill();
    path(ctx, [[-o.s * 0.11, o.s * 0.68], [o.s * 0.11, o.s * 0.68], [0, o.s * 1.05]]);
    ctx.fillStyle = '#fb8500'; ctx.fill();
    ctx.restore();
  },
  planet(ctx, o) {
    circle(ctx, o.x, o.y, o.s * 0.68, o.c);
    stripes(ctx, o, () => { ctx.beginPath(); ctx.arc(o.x, o.y, o.s * 0.68, 0, Math.PI * 2); });
    circle(ctx, o.x - o.s * 0.28, o.y - o.s * 0.2, o.s * 0.16, 'rgba(255,255,255,0.35)');
    circle(ctx, o.x + o.s * 0.3, o.y + o.s * 0.28, o.s * 0.12, 'rgba(0,0,0,0.15)');
    ctx.strokeStyle = o.c2; ctx.lineWidth = o.s * 0.16;
    ctx.beginPath(); ctx.ellipse(o.x, o.y + o.s * 0.12, o.s * 1.15, o.s * 0.34, -0.28, 0.15, Math.PI - 0.15); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(o.x, o.y + o.s * 0.12, o.s * 1.15, o.s * 0.34, -0.28, Math.PI + 0.15, Math.PI * 2 - 0.15); ctx.stroke();
  },
  satellite(ctx, o) {
    rect(ctx, o.x - o.s * 0.28, o.y - o.s * 0.28, o.s * 0.56, o.s * 0.56, o.c);
    rect(ctx, o.x - o.s * 1.15, o.y - o.s * 0.24, o.s * 0.8, o.s * 0.48, o.c2);
    rect(ctx, o.x + o.s * 0.35, o.y - o.s * 0.24, o.s * 0.8, o.s * 0.48, o.c2);
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = o.s * 0.04;
    for (const sx of [-1, 1]) for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(o.x + sx * o.s * (0.35 + i * 0.2), o.y - o.s * 0.24);
      ctx.lineTo(o.x + sx * o.s * (0.35 + i * 0.2), o.y + o.s * 0.24);
      ctx.stroke();
    }
    ctx.strokeStyle = o.c; ctx.lineWidth = o.s * 0.07;
    ctx.beginPath(); ctx.moveTo(o.x, o.y - o.s * 0.28); ctx.lineTo(o.x, o.y - o.s * 0.75); ctx.stroke();
    circle(ctx, o.x, o.y - o.s * 0.85, o.s * 0.12, '#ff5964');
    circle(ctx, o.x, o.y, o.s * 0.14, '#ffe9a8');
  },
  alien(ctx, o) {
    ellipse(ctx, o.x, o.y - o.s * 0.25, o.s * 0.55, o.s * 0.62, o.c);
    ellipse(ctx, o.x - o.s * 0.24, o.y - o.s * 0.3, o.s * 0.16, o.s * 0.24, '#16202c', 0.5);
    ellipse(ctx, o.x + o.s * 0.24, o.y - o.s * 0.3, o.s * 0.16, o.s * 0.24, '#16202c', -0.5);
    ctx.strokeStyle = o.c; ctx.lineWidth = o.s * 0.09; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(o.x - o.s * 0.2, o.y - o.s * 0.8); ctx.quadraticCurveTo(o.x - o.s * 0.45, o.y - o.s * 1.15, o.x - o.s * 0.6, o.y - o.s * 1.05); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(o.x + o.s * 0.2, o.y - o.s * 0.8); ctx.quadraticCurveTo(o.x + o.s * 0.45, o.y - o.s * 1.15, o.x + o.s * 0.6, o.y - o.s * 1.05); ctx.stroke();
    circle(ctx, o.x - o.s * 0.62, o.y - o.s * 1.05, o.s * 0.11, o.c2);
    circle(ctx, o.x + o.s * 0.62, o.y - o.s * 1.05, o.s * 0.11, o.c2);
    path(ctx, [[o.x - o.s * 0.4, o.y + o.s * 0.95], [o.x - o.s * 0.28, o.y + o.s * 0.25], [o.x + o.s * 0.28, o.y + o.s * 0.25], [o.x + o.s * 0.4, o.y + o.s * 0.95]]);
    ctx.fillStyle = o.c2; ctx.fill();
  },
  balloon(ctx, o) {
    ellipse(ctx, o.x, o.y - o.s * 0.35, o.s * 0.58, o.s * 0.72, o.c);
    stripes(ctx, o, () => { ctx.beginPath(); ctx.ellipse(o.x, o.y - o.s * 0.35, o.s * 0.58, o.s * 0.72, 0, 0, Math.PI * 2); });
    ellipse(ctx, o.x - o.s * 0.2, o.y - o.s * 0.62, o.s * 0.16, o.s * 0.3, 'rgba(255,255,255,0.5)', 0.4);
    path(ctx, [[o.x - o.s * 0.1, o.y + o.s * 0.34], [o.x + o.s * 0.1, o.y + o.s * 0.34], [o.x, o.y + o.s * 0.5]]);
    ctx.fillStyle = o.c; ctx.fill();
    ctx.strokeStyle = 'rgba(40,40,60,0.55)'; ctx.lineWidth = o.s * 0.045;
    ctx.beginPath(); ctx.moveTo(o.x, o.y + o.s * 0.5);
    ctx.quadraticCurveTo(o.x + o.s * 0.25, o.y + o.s * 0.8, o.x, o.y + o.s * 1.1); ctx.stroke();
  },
  kite(ctx, o) {
    path(ctx, [[o.x, o.y - o.s * 0.95], [o.x + o.s * 0.62, o.y - o.s * 0.1], [o.x, o.y + o.s * 0.75], [o.x - o.s * 0.62, o.y - o.s * 0.1]]);
    ctx.fillStyle = o.c; ctx.fill();
    path(ctx, [[o.x, o.y - o.s * 0.95], [o.x + o.s * 0.62, o.y - o.s * 0.1], [o.x, o.y - o.s * 0.1]]);
    ctx.fillStyle = o.c2; ctx.fill();
    ctx.strokeStyle = 'rgba(40,40,60,0.5)'; ctx.lineWidth = o.s * 0.04;
    ctx.beginPath(); ctx.moveTo(o.x, o.y + o.s * 0.75);
    ctx.quadraticCurveTo(o.x - o.s * 0.4, o.y + o.s * 1.1, o.x - o.s * 0.15, o.y + o.s * 1.45); ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const y = o.y + o.s * (0.95 + i * 0.22);
      path(ctx, [[o.x - o.s * 0.28, y], [o.x + o.s * 0.05, y + o.s * 0.1], [o.x - o.s * 0.28, y + o.s * 0.2]]);
      ctx.fillStyle = i % 2 ? o.c : o.c2; ctx.fill();
    }
  },
  ferris(ctx, o) {
    ctx.strokeStyle = o.c; ctx.lineWidth = o.s * 0.09;
    circle(ctx, o.x, o.y - o.s * 0.15, o.s * 0.85, null); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const gx = o.x + Math.cos(a) * o.s * 0.85, gy = o.y - o.s * 0.15 + Math.sin(a) * o.s * 0.85;
      ctx.beginPath(); ctx.moveTo(o.x, o.y - o.s * 0.15); ctx.lineTo(gx, gy); ctx.stroke();
      circle(ctx, gx, gy + o.s * 0.1, o.s * 0.14, i % 2 ? o.c2 : '#ffd34d');
    }
    ctx.lineWidth = o.s * 0.11;
    ctx.beginPath(); ctx.moveTo(o.x, o.y - o.s * 0.15); ctx.lineTo(o.x - o.s * 0.55, o.y + o.s * 1.0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(o.x, o.y - o.s * 0.15); ctx.lineTo(o.x + o.s * 0.55, o.y + o.s * 1.0); ctx.stroke();
    circle(ctx, o.x, o.y - o.s * 0.15, o.s * 0.13, o.c2);
  },
  cupcake(ctx, o) {
    path(ctx, [[o.x - o.s * 0.55, o.y + o.s * 0.05], [o.x + o.s * 0.55, o.y + o.s * 0.05], [o.x + o.s * 0.4, o.y + o.s * 0.85], [o.x - o.s * 0.4, o.y + o.s * 0.85]]);
    ctx.fillStyle = o.c2; ctx.fill();
    stripes(ctx, o, () => { ctx.beginPath(); ctx.rect(o.x - o.s * 0.55, o.y, o.s * 1.1, o.s * 0.9); });
    circle(ctx, o.x - o.s * 0.38, o.y - o.s * 0.08, o.s * 0.34, o.c);
    circle(ctx, o.x + o.s * 0.38, o.y - o.s * 0.08, o.s * 0.34, o.c);
    circle(ctx, o.x, o.y - o.s * 0.38, o.s * 0.42, o.c);
    circle(ctx, o.x, o.y - o.s * 0.82, o.s * 0.17, '#e63946');
    ctx.strokeStyle = '#2e8b57'; ctx.lineWidth = o.s * 0.06;
    ctx.beginPath(); ctx.moveTo(o.x, o.y - o.s * 0.95); ctx.quadraticCurveTo(o.x + o.s * 0.2, o.y - o.s * 1.15, o.x + o.s * 0.35, o.y - o.s * 1.1); ctx.stroke();
  },
  icecream(ctx, o) {
    path(ctx, [[o.x - o.s * 0.45, o.y + o.s * 0.05], [o.x + o.s * 0.45, o.y + o.s * 0.05], [o.x, o.y + o.s * 1.05]]);
    ctx.fillStyle = '#e0a458'; ctx.fill();
    ctx.strokeStyle = 'rgba(140,85,30,0.6)'; ctx.lineWidth = o.s * 0.05;
    ctx.beginPath(); ctx.moveTo(o.x - o.s * 0.3, o.y + o.s * 0.35); ctx.lineTo(o.x + o.s * 0.18, o.y + o.s * 0.35); ctx.stroke();
    circle(ctx, o.x, o.y - o.s * 0.35, o.s * 0.55, o.c);
    circle(ctx, o.x - o.s * 0.35, o.y - o.s * 0.02, o.s * 0.3, o.c);
    circle(ctx, o.x + o.s * 0.35, o.y - o.s * 0.02, o.s * 0.3, o.c);
    dots(ctx, o, () => { ctx.beginPath(); ctx.arc(o.x, o.y - o.s * 0.35, o.s * 0.55, 0, Math.PI * 2); });
    circle(ctx, o.x + o.s * 0.12, o.y - o.s * 0.92, o.s * 0.15, o.c2);
  },
  pumpkin(ctx, o) {
    ellipse(ctx, o.x, o.y + o.s * 0.15, o.s * 0.82, o.s * 0.68, o.c);
    ctx.strokeStyle = 'rgba(120,50,0,0.45)'; ctx.lineWidth = o.s * 0.06;
    for (const f of [-0.55, -0.28, 0.28, 0.55]) {
      ctx.beginPath(); ctx.ellipse(o.x, o.y + o.s * 0.15, Math.abs(f) * o.s * 1.35, o.s * 0.68, 0, 0, Math.PI * 2); ctx.stroke();
    }
    rect(ctx, o.x - o.s * 0.09, o.y - o.s * 0.78, o.s * 0.18, o.s * 0.32, '#2e7d32');
    circle(ctx, o.x - o.s * 0.3, o.y, o.s * 0.09, '#5b2c00');
    circle(ctx, o.x + o.s * 0.3, o.y, o.s * 0.09, '#5b2c00');
    ctx.strokeStyle = '#5b2c00'; ctx.lineWidth = o.s * 0.07;
    ctx.beginPath(); ctx.arc(o.x, o.y + o.s * 0.18, o.s * 0.34, 0.3, Math.PI - 0.3); ctx.stroke();
  },
  snowman(ctx, o) {
    circle(ctx, o.x, o.y + o.s * 0.45, o.s * 0.58, '#ffffff');
    circle(ctx, o.x, o.y - o.s * 0.42, o.s * 0.42, '#ffffff');
    rect(ctx, o.x - o.s * 0.42, o.y - o.s * 0.82, o.s * 0.84, o.s * 0.12, o.c2);
    rect(ctx, o.x - o.s * 0.28, o.y - o.s * 1.22, o.s * 0.56, o.s * 0.44, o.c2);
    rect(ctx, o.x - o.s * 0.28, o.y - o.s * 0.92, o.s * 0.56, o.s * 0.14, o.c);
    circle(ctx, o.x - o.s * 0.15, o.y - o.s * 0.5, o.s * 0.055, '#1c2430');
    circle(ctx, o.x + o.s * 0.15, o.y - o.s * 0.5, o.s * 0.055, '#1c2430');
    path(ctx, [[o.x, o.y - o.s * 0.42], [o.x + o.s * 0.42, o.y - o.s * 0.34], [o.x, o.y - o.s * 0.3]]);
    ctx.fillStyle = '#fb8500'; ctx.fill();
    circle(ctx, o.x, o.y + o.s * 0.28, o.s * 0.07, '#1c2430');
    circle(ctx, o.x, o.y + o.s * 0.55, o.s * 0.07, '#1c2430');
    ctx.strokeStyle = '#7a4a2b'; ctx.lineWidth = o.s * 0.08; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(o.x - o.s * 0.5, o.y + o.s * 0.25); ctx.lineTo(o.x - o.s * 1.0, o.y - o.s * 0.25); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(o.x + o.s * 0.5, o.y + o.s * 0.25); ctx.lineTo(o.x + o.s * 1.0, o.y - o.s * 0.25); ctx.stroke();
  },
  umbrella(ctx, o) {
    ctx.beginPath(); ctx.arc(o.x, o.y - o.s * 0.05, o.s * 0.92, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = o.c; ctx.fill();
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(o.x, o.y - o.s * 0.97);
      ctx.arc(o.x, o.y - o.s * 0.05, o.s * 0.92, Math.PI + (i * Math.PI) / 4, Math.PI + ((i + 0.5) * Math.PI) / 4);
      ctx.closePath(); ctx.fillStyle = i % 2 ? o.c2 : o.c; ctx.fill();
    }
    ctx.strokeStyle = '#5b3a24'; ctx.lineWidth = o.s * 0.09; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(o.x, o.y - o.s * 0.05); ctx.lineTo(o.x, o.y + o.s * 0.8);
    ctx.arc(o.x + o.s * 0.2, o.y + o.s * 0.8, o.s * 0.2, Math.PI, 0, true); ctx.stroke();
  },
  anchor(ctx, o) {
    ctx.strokeStyle = o.c; ctx.lineWidth = o.s * 0.17; ctx.lineCap = 'round';
    circle(ctx, o.x, o.y - o.s * 0.78, o.s * 0.22, null); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(o.x, o.y - o.s * 0.56); ctx.lineTo(o.x, o.y + o.s * 0.72); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(o.x - o.s * 0.5, o.y - o.s * 0.3); ctx.lineTo(o.x + o.s * 0.5, o.y - o.s * 0.3); ctx.stroke();
    ctx.beginPath(); ctx.arc(o.x, o.y + o.s * 0.05, o.s * 0.72, 0.25, Math.PI - 0.25); ctx.stroke();
    path(ctx, [[o.x - o.s * 0.72, o.y + o.s * 0.28], [o.x - o.s * 0.42, o.y + o.s * 0.05], [o.x - o.s * 0.38, o.y + o.s * 0.5]]);
    ctx.fillStyle = o.c; ctx.fill();
    path(ctx, [[o.x + o.s * 0.72, o.y + o.s * 0.28], [o.x + o.s * 0.42, o.y + o.s * 0.05], [o.x + o.s * 0.38, o.y + o.s * 0.5]]);
    ctx.fillStyle = o.c; ctx.fill();
  },
  chest(ctx, o) {
    rect(ctx, o.x - o.s * 0.8, o.y - o.s * 0.05, o.s * 1.6, o.s * 0.8, o.c);
    ctx.beginPath(); ctx.arc(o.x, o.y - o.s * 0.02, o.s * 0.8, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = o.c; ctx.fill();
    stripes(ctx, o, () => { ctx.beginPath(); ctx.rect(o.x - o.s * 0.8, o.y - o.s * 0.85, o.s * 1.6, o.s * 1.6); });
    rect(ctx, o.x - o.s * 0.8, o.y - o.s * 0.14, o.s * 1.6, o.s * 0.16, o.c2);
    rect(ctx, o.x - o.s * 0.14, o.y - o.s * 0.2, o.s * 0.28, o.s * 0.42, '#ffd34d');
    circle(ctx, o.x, o.y + o.s * 0.02, o.s * 0.08, '#8a5a00');
  },
  key(ctx, o) {
    ctx.strokeStyle = o.c; ctx.lineWidth = o.s * 0.2; ctx.lineCap = 'round';
    circle(ctx, o.x - o.s * 0.45, o.y - o.s * 0.3, o.s * 0.38, null); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(o.x - o.s * 0.18, o.y - o.s * 0.05); ctx.lineTo(o.x + o.s * 0.75, o.y + o.s * 0.7); ctx.stroke();
    ctx.lineWidth = o.s * 0.16;
    ctx.beginPath(); ctx.moveTo(o.x + o.s * 0.45, o.y + o.s * 0.42); ctx.lineTo(o.x + o.s * 0.78, o.y + o.s * 0.18); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(o.x + o.s * 0.72, o.y + o.s * 0.66); ctx.lineTo(o.x + o.s * 1.0, o.y + o.s * 0.42); ctx.stroke();
    circle(ctx, o.x - o.s * 0.45, o.y - o.s * 0.3, o.s * 0.12, o.c2);
  },
  lantern(ctx, o) {
    ellipse(ctx, o.x, o.y, o.s * 0.55, o.s * 0.72, o.c);
    stripes(ctx, o, () => { ctx.beginPath(); ctx.ellipse(o.x, o.y, o.s * 0.55, o.s * 0.72, 0, 0, Math.PI * 2); });
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = o.s * 0.045;
    for (const f of [-0.35, 0, 0.35]) {
      ctx.beginPath(); ctx.ellipse(o.x, o.y, Math.max(0.02, Math.abs(f)) * o.s * 1.5, o.s * 0.72, 0, 0, Math.PI * 2); ctx.stroke();
    }
    rect(ctx, o.x - o.s * 0.3, o.y - o.s * 0.88, o.s * 0.6, o.s * 0.18, o.c2);
    rect(ctx, o.x - o.s * 0.3, o.y + o.s * 0.7, o.s * 0.6, o.s * 0.18, o.c2);
    ctx.strokeStyle = o.c2; ctx.lineWidth = o.s * 0.06;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(o.x + i * o.s * 0.12, o.y + o.s * 0.88);
      ctx.lineTo(o.x + i * o.s * 0.12, o.y + o.s * 1.18); ctx.stroke();
    }
  },
  teapot(ctx, o) {
    ellipse(ctx, o.x, o.y + o.s * 0.25, o.s * 0.72, o.s * 0.52, o.c);
    dots(ctx, o, () => { ctx.beginPath(); ctx.ellipse(o.x, o.y + o.s * 0.25, o.s * 0.72, o.s * 0.52, 0, 0, Math.PI * 2); });
    path(ctx, [[o.x + o.s * 0.6, o.y + o.s * 0.05], [o.x + o.s * 1.05, o.y - o.s * 0.42], [o.x + o.s * 1.12, o.y - o.s * 0.18], [o.x + o.s * 0.68, o.y + o.s * 0.38]]);
    ctx.fillStyle = o.c; ctx.fill();
    ctx.strokeStyle = o.c; ctx.lineWidth = o.s * 0.16;
    ctx.beginPath(); ctx.arc(o.x - o.s * 0.78, o.y + o.s * 0.22, o.s * 0.34, Math.PI * 0.5, Math.PI * 1.55); ctx.stroke();
    ellipse(ctx, o.x, o.y - o.s * 0.28, o.s * 0.4, o.s * 0.14, o.c2);
    circle(ctx, o.x, o.y - o.s * 0.45, o.s * 0.13, o.c2);
  },
  bicycle(ctx, o) {
    ctx.strokeStyle = '#33404f'; ctx.lineWidth = o.s * 0.09;
    circle(ctx, o.x - o.s * 0.62, o.y + o.s * 0.45, o.s * 0.42, null); ctx.stroke();
    circle(ctx, o.x + o.s * 0.62, o.y + o.s * 0.45, o.s * 0.42, null); ctx.stroke();
    ctx.strokeStyle = o.c; ctx.lineWidth = o.s * 0.11; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(o.x - o.s * 0.62, o.y + o.s * 0.45); ctx.lineTo(o.x - o.s * 0.25, o.y - o.s * 0.35);
    ctx.lineTo(o.x + o.s * 0.45, o.y - o.s * 0.3); ctx.lineTo(o.x + o.s * 0.62, o.y + o.s * 0.45);
    ctx.moveTo(o.x + o.s * 0.45, o.y - o.s * 0.3); ctx.lineTo(o.x - o.s * 0.05, o.y + o.s * 0.45);
    ctx.lineTo(o.x - o.s * 0.62, o.y + o.s * 0.45);
    ctx.stroke();
    rect(ctx, o.x - o.s * 0.48, o.y - o.s * 0.48, o.s * 0.42, o.s * 0.13, '#5b3a24');
    ctx.strokeStyle = '#33404f';
    ctx.beginPath(); ctx.moveTo(o.x + o.s * 0.45, o.y - o.s * 0.3); ctx.lineTo(o.x + o.s * 0.58, o.y - o.s * 0.62); ctx.stroke();
    circle(ctx, o.x - o.s * 0.05, o.y + o.s * 0.45, o.s * 0.13, o.c2);
  },
  train(ctx, o) {
    rect(ctx, o.x - o.s * 0.95, o.y - o.s * 0.35, o.s * 1.15, o.s * 0.75, o.c);
    stripes(ctx, o, () => { ctx.beginPath(); ctx.rect(o.x - o.s * 0.95, o.y - o.s * 0.35, o.s * 1.15, o.s * 0.75); });
    rect(ctx, o.x + o.s * 0.2, o.y - o.s * 0.85, o.s * 0.62, o.s * 1.25, o.c2);
    rect(ctx, o.x + o.s * 0.32, o.y - o.s * 0.72, o.s * 0.38, o.s * 0.38, '#bfe8ff');
    rect(ctx, o.x - o.s * 0.82, o.y - o.s * 0.78, o.s * 0.26, o.s * 0.45, '#33404f');
    circle(ctx, o.x - o.s * 0.68, o.y - o.s * 1.0, o.s * 0.2, 'rgba(255,255,255,0.85)');
    circle(ctx, o.x - o.s * 0.45, o.y - o.s * 1.18, o.s * 0.26, 'rgba(255,255,255,0.7)');
    circle(ctx, o.x - o.s * 0.55, o.y + o.s * 0.58, o.s * 0.26, '#33404f');
    circle(ctx, o.x + o.s * 0.05, o.y + o.s * 0.58, o.s * 0.26, '#33404f');
    circle(ctx, o.x + o.s * 0.55, o.y + o.s * 0.58, o.s * 0.26, '#33404f');
    circle(ctx, o.x - o.s * 0.55, o.y + o.s * 0.58, o.s * 0.1, '#cfd6df');
    circle(ctx, o.x + o.s * 0.55, o.y + o.s * 0.58, o.s * 0.1, '#cfd6df');
  },
  owl(ctx, o) {
    ellipse(ctx, o.x, o.y + o.s * 0.1, o.s * 0.58, o.s * 0.78, o.c);
    ellipse(ctx, o.x, o.y + o.s * 0.38, o.s * 0.38, o.s * 0.45, '#f3e5cf');
    path(ctx, [[o.x - o.s * 0.5, o.y - o.s * 0.55], [o.x - o.s * 0.42, o.y - o.s * 1.0], [o.x - o.s * 0.12, o.y - o.s * 0.68]]);
    ctx.fillStyle = o.c; ctx.fill();
    path(ctx, [[o.x + o.s * 0.5, o.y - o.s * 0.55], [o.x + o.s * 0.42, o.y - o.s * 1.0], [o.x + o.s * 0.12, o.y - o.s * 0.68]]);
    ctx.fillStyle = o.c; ctx.fill();
    circle(ctx, o.x - o.s * 0.24, o.y - o.s * 0.35, o.s * 0.21, '#fff');
    circle(ctx, o.x + o.s * 0.24, o.y - o.s * 0.35, o.s * 0.21, '#fff');
    circle(ctx, o.x - o.s * 0.24, o.y - o.s * 0.35, o.s * 0.1, '#1c2430');
    circle(ctx, o.x + o.s * 0.24, o.y - o.s * 0.35, o.s * 0.1, '#1c2430');
    path(ctx, [[o.x - o.s * 0.1, o.y - o.s * 0.12], [o.x + o.s * 0.1, o.y - o.s * 0.12], [o.x, o.y + o.s * 0.05]]);
    ctx.fillStyle = '#f59e0b'; ctx.fill();
    ellipse(ctx, o.x - o.s * 0.6, o.y + o.s * 0.2, o.s * 0.18, o.s * 0.45, o.c2, 0.35);
    ellipse(ctx, o.x + o.s * 0.6, o.y + o.s * 0.2, o.s * 0.18, o.s * 0.45, o.c2, -0.35);
  },
  fox(ctx, o) {
    ellipse(ctx, o.x, o.y + o.s * 0.35, o.s * 0.62, o.s * 0.45, o.c);
    circle(ctx, o.x - o.s * 0.35, o.y - o.s * 0.3, o.s * 0.44, o.c);
    path(ctx, [[o.x - o.s * 0.72, o.y - o.s * 0.55], [o.x - o.s * 0.68, o.y - o.s * 1.05], [o.x - o.s * 0.38, o.y - o.s * 0.7]]);
    ctx.fillStyle = o.c; ctx.fill();
    path(ctx, [[o.x - o.s * 0.18, o.y - o.s * 0.68], [o.x + o.s * 0.02, o.y - o.s * 1.05], [o.x + o.s * 0.05, o.y - o.s * 0.5]]);
    ctx.fillStyle = o.c; ctx.fill();
    ellipse(ctx, o.x - o.s * 0.35, o.y - o.s * 0.08, o.s * 0.3, o.s * 0.22, '#fff4e6');
    circle(ctx, o.x - o.s * 0.5, o.y - o.s * 0.38, o.s * 0.06, '#1c2430');
    circle(ctx, o.x - o.s * 0.18, o.y - o.s * 0.38, o.s * 0.06, '#1c2430');
    circle(ctx, o.x - o.s * 0.35, o.y - o.s * 0.16, o.s * 0.07, '#1c2430');
    ctx.strokeStyle = o.c; ctx.lineWidth = o.s * 0.34; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(o.x + o.s * 0.55, o.y + o.s * 0.45);
    ctx.quadraticCurveTo(o.x + o.s * 1.15, o.y + o.s * 0.35, o.x + o.s * 1.05, o.y - o.s * 0.3); ctx.stroke();
    circle(ctx, o.x + o.s * 1.05, o.y - o.s * 0.32, o.s * 0.19, '#fff4e6');
  },
  bee(ctx, o) {
    ellipse(ctx, o.x, o.y + o.s * 0.1, o.s * 0.66, o.s * 0.5, o.c);
    ctx.save();
    ctx.beginPath(); ctx.ellipse(o.x, o.y + o.s * 0.1, o.s * 0.66, o.s * 0.5, 0, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#2b2b2b';
    ctx.fillRect(o.x - o.s * 0.32, o.y - o.s * 0.5, o.s * 0.2, o.s * 1.2);
    ctx.fillRect(o.x + o.s * 0.08, o.y - o.s * 0.5, o.s * 0.2, o.s * 1.2);
    ctx.restore();
    ellipse(ctx, o.x - o.s * 0.1, o.y - o.s * 0.55, o.s * 0.42, o.s * 0.2, 'rgba(200,235,255,0.85)', -0.6);
    ellipse(ctx, o.x + o.s * 0.35, o.y - o.s * 0.5, o.s * 0.36, o.s * 0.17, 'rgba(200,235,255,0.7)', 0.5);
    circle(ctx, o.x + o.s * 0.42, o.y - o.s * 0.02, o.s * 0.07, '#1c2430');
    path(ctx, [[o.x - o.s * 0.66, o.y + o.s * 0.05], [o.x - o.s * 0.95, o.y + o.s * 0.16], [o.x - o.s * 0.64, o.y + o.s * 0.28]]);
    ctx.fillStyle = '#2b2b2b'; ctx.fill();
  },
  snail(ctx, o) {
    ellipse(ctx, o.x + o.s * 0.15, o.y + o.s * 0.55, o.s * 0.85, o.s * 0.28, '#a8d8a8');
    circle(ctx, o.x - o.s * 0.25, o.y - o.s * 0.05, o.s * 0.62, o.c);
    ctx.strokeStyle = o.c2; ctx.lineWidth = o.s * 0.09;
    ctx.beginPath(); ctx.arc(o.x - o.s * 0.25, o.y - o.s * 0.05, o.s * 0.42, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(o.x - o.s * 0.25, o.y - o.s * 0.05, o.s * 0.22, 0, Math.PI * 2); ctx.stroke();
    circle(ctx, o.x - o.s * 0.25, o.y - o.s * 0.05, o.s * 0.08, o.c2);
    ctx.strokeStyle = '#a8d8a8'; ctx.lineWidth = o.s * 0.09; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(o.x + o.s * 0.75, o.y + o.s * 0.4); ctx.lineTo(o.x + o.s * 0.85, o.y - o.s * 0.25); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(o.x + o.s * 0.55, o.y + o.s * 0.4); ctx.lineTo(o.x + o.s * 0.55, o.y - o.s * 0.3); ctx.stroke();
    circle(ctx, o.x + o.s * 0.87, o.y - o.s * 0.32, o.s * 0.1, o.c2);
    circle(ctx, o.x + o.s * 0.55, o.y - o.s * 0.38, o.s * 0.1, o.c2);
  },
  gift(ctx, o) {
    rect(ctx, o.x - o.s * 0.62, o.y - o.s * 0.18, o.s * 1.24, o.s * 0.95, o.c);
    stripes(ctx, o, () => { ctx.beginPath(); ctx.rect(o.x - o.s * 0.62, o.y - o.s * 0.18, o.s * 1.24, o.s * 0.95); });
    rect(ctx, o.x - o.s * 0.72, o.y - o.s * 0.42, o.s * 1.44, o.s * 0.3, o.c2);
    rect(ctx, o.x - o.s * 0.11, o.y - o.s * 0.42, o.s * 0.22, o.s * 1.19, o.c2);
    ellipse(ctx, o.x - o.s * 0.3, o.y - o.s * 0.62, o.s * 0.3, o.s * 0.17, o.c2, -0.6);
    ellipse(ctx, o.x + o.s * 0.3, o.y - o.s * 0.62, o.s * 0.3, o.s * 0.17, o.c2, 0.6);
  },
  clock(ctx, o) {
    circle(ctx, o.x, o.y, o.s * 0.85, o.c2);
    circle(ctx, o.x, o.y, o.s * 0.72, '#fffaf0');
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      circle(ctx, o.x + Math.cos(a) * o.s * 0.58, o.y + Math.sin(a) * o.s * 0.58, o.s * (i % 3 ? 0.035 : 0.06), '#33404f');
    }
    ctx.strokeStyle = '#33404f'; ctx.lineCap = 'round';
    ctx.lineWidth = o.s * 0.11;
    ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(o.x + o.s * 0.32, o.y - o.s * 0.3); ctx.stroke();
    ctx.lineWidth = o.s * 0.08;
    ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(o.x - o.s * 0.12, o.y - o.s * 0.52); ctx.stroke();
    circle(ctx, o.x, o.y, o.s * 0.09, o.c);
    circle(ctx, o.x - o.s * 0.55, o.y - o.s * 0.82, o.s * 0.2, o.c);
    circle(ctx, o.x + o.s * 0.55, o.y - o.s * 0.82, o.s * 0.2, o.c);
  },
  guitar(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(-0.6);
    circle(ctx, 0, o.s * 0.38, o.s * 0.52, o.c);
    circle(ctx, 0, -o.s * 0.12, o.s * 0.4, o.c);
    circle(ctx, 0, o.s * 0.12, o.s * 0.2, '#3a2415');
    rect(ctx, -o.s * 0.11, -o.s * 1.15, o.s * 0.22, o.s * 0.85, '#6b3f22');
    rect(ctx, -o.s * 0.16, -o.s * 1.38, o.s * 0.32, o.s * 0.28, o.c2);
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = o.s * 0.03;
    for (const dx of [-0.06, 0, 0.06]) {
      ctx.beginPath(); ctx.moveTo(dx * o.s, -o.s * 1.3); ctx.lineTo(dx * o.s, o.s * 0.55); ctx.stroke();
    }
    ctx.restore();
  },
  book(ctx, o) {
    path(ctx, [[o.x, o.y - o.s * 0.55], [o.x - o.s * 0.8, o.y - o.s * 0.75], [o.x - o.s * 0.8, o.y + o.s * 0.65], [o.x, o.y + o.s * 0.85]]);
    ctx.fillStyle = '#fffaf0'; ctx.fill();
    path(ctx, [[o.x, o.y - o.s * 0.55], [o.x + o.s * 0.8, o.y - o.s * 0.75], [o.x + o.s * 0.8, o.y + o.s * 0.65], [o.x, o.y + o.s * 0.85]]);
    ctx.fillStyle = '#fff3dc'; ctx.fill();
    path(ctx, [[o.x - o.s * 0.88, o.y - o.s * 0.82], [o.x, o.y - o.s * 0.6], [o.x, o.y + o.s * 0.92], [o.x - o.s * 0.88, o.y + o.s * 0.72]]);
    ctx.fillStyle = o.c; ctx.globalAlpha = 0.28; ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(90,70,50,0.55)'; ctx.lineWidth = o.s * 0.045;
    for (let i = 0; i < 4; i++) {
      const y = o.y - o.s * 0.35 + i * o.s * 0.28;
      ctx.beginPath(); ctx.moveTo(o.x - o.s * 0.62, y); ctx.lineTo(o.x - o.s * 0.14, y + o.s * 0.1); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(o.x + o.s * 0.14, y + o.s * 0.1); ctx.lineTo(o.x + o.s * 0.62, y); ctx.stroke();
    }
    circle(ctx, o.x + o.s * 0.4, o.y - o.s * 0.42, o.s * 0.11, o.c2);
  },
  drum(ctx, o) {
    rect(ctx, o.x - o.s * 0.72, o.y - o.s * 0.35, o.s * 1.44, o.s * 0.85, o.c);
    stripes(ctx, o, () => { ctx.beginPath(); ctx.rect(o.x - o.s * 0.72, o.y - o.s * 0.35, o.s * 1.44, o.s * 0.85); });
    ellipse(ctx, o.x, o.y - o.s * 0.35, o.s * 0.72, o.s * 0.2, '#fffaf0');
    ellipse(ctx, o.x, o.y + o.s * 0.5, o.s * 0.72, o.s * 0.2, o.c2);
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = o.s * 0.09; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(o.x - o.s * 0.85, o.y - o.s * 1.0); ctx.lineTo(o.x - o.s * 0.25, o.y - o.s * 0.45); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(o.x + o.s * 0.85, o.y - o.s * 1.0); ctx.lineTo(o.x + o.s * 0.25, o.y - o.s * 0.45); ctx.stroke();
    circle(ctx, o.x - o.s * 0.88, o.y - o.s * 1.03, o.s * 0.11, o.c2);
    circle(ctx, o.x + o.s * 0.88, o.y - o.s * 1.03, o.s * 0.11, o.c2);
  },
  snowflake(ctx, o) {
    ctx.strokeStyle = o.c; ctx.lineWidth = o.s * 0.11; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const ex = o.x + Math.cos(a) * o.s, ey = o.y + Math.sin(a) * o.s;
      ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(ex, ey); ctx.stroke();
      for (const f of [0.55, 0.8]) {
        const bx = o.x + Math.cos(a) * o.s * f, by = o.y + Math.sin(a) * o.s * f;
        for (const d of [-0.7, 0.7]) {
          ctx.beginPath(); ctx.moveTo(bx, by);
          ctx.lineTo(bx + Math.cos(a + d) * o.s * 0.28, by + Math.sin(a + d) * o.s * 0.28);
          ctx.stroke();
        }
      }
    }
    circle(ctx, o.x, o.y, o.s * 0.14, o.c2);
  },
  leaf(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(0.7);
    ctx.beginPath();
    ctx.moveTo(0, -o.s);
    ctx.quadraticCurveTo(o.s * 0.85, -o.s * 0.2, 0, o.s * 0.85);
    ctx.quadraticCurveTo(-o.s * 0.85, -o.s * 0.2, 0, -o.s);
    ctx.fillStyle = o.c; ctx.fill();
    ctx.strokeStyle = o.c2; ctx.lineWidth = o.s * 0.07;
    ctx.beginPath(); ctx.moveTo(0, -o.s * 0.9); ctx.lineTo(0, o.s * 1.05); ctx.stroke();
    ctx.restore();
  },
  gem(ctx, o) {
    path(ctx, [[o.x - o.s * 0.7, o.y - o.s * 0.35], [o.x - o.s * 0.35, o.y - o.s * 0.75], [o.x + o.s * 0.35, o.y - o.s * 0.75], [o.x + o.s * 0.7, o.y - o.s * 0.35], [o.x, o.y + o.s * 0.85]]);
    ctx.fillStyle = o.c; ctx.fill();
    path(ctx, [[o.x - o.s * 0.7, o.y - o.s * 0.35], [o.x + o.s * 0.7, o.y - o.s * 0.35], [o.x, o.y + o.s * 0.85]]);
    ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fill();
    path(ctx, [[o.x - o.s * 0.35, o.y - o.s * 0.75], [o.x + o.s * 0.35, o.y - o.s * 0.75], [o.x, o.y - o.s * 0.35]]);
    ctx.fillStyle = o.c2; ctx.fill();
    circle(ctx, o.x - o.s * 0.28, o.y - o.s * 0.5, o.s * 0.09, 'rgba(255,255,255,0.9)');
  },
  potion(ctx, o) {
    circle(ctx, o.x, o.y + o.s * 0.3, o.s * 0.58, o.c);
    dots(ctx, o, () => { ctx.beginPath(); ctx.arc(o.x, o.y + o.s * 0.3, o.s * 0.58, 0, Math.PI * 2); });
    rect(ctx, o.x - o.s * 0.16, o.y - o.s * 0.62, o.s * 0.32, o.s * 0.5, 'rgba(210,240,255,0.85)');
    rect(ctx, o.x - o.s * 0.2, o.y - o.s * 0.88, o.s * 0.4, o.s * 0.3, '#c98d4b');
    circle(ctx, o.x - o.s * 0.22, o.y + o.s * 0.42, o.s * 0.12, 'rgba(255,255,255,0.65)');
    circle(ctx, o.x + o.s * 0.18, o.y + o.s * 0.15, o.s * 0.09, 'rgba(255,255,255,0.65)');
    circle(ctx, o.x + o.s * 0.05, o.y - o.s * 0.05, o.s * 0.07, o.c2);
  },
  hat(ctx, o) {
    ellipse(ctx, o.x, o.y + o.s * 0.42, o.s * 0.95, o.s * 0.26, o.c);
    path(ctx, [[o.x - o.s * 0.52, o.y + o.s * 0.42], [o.x - o.s * 0.4, o.y - o.s * 0.72], [o.x + o.s * 0.4, o.y - o.s * 0.72], [o.x + o.s * 0.52, o.y + o.s * 0.42]]);
    ctx.fillStyle = o.c; ctx.fill();
    rect(ctx, o.x - o.s * 0.49, o.y + o.s * 0.08, o.s * 0.98, o.s * 0.3, o.c2);
    circle(ctx, o.x + o.s * 0.3, o.y + o.s * 0.23, o.s * 0.1, '#ffd34d');
  },
  wand(ctx, o) {
    ctx.strokeStyle = '#6b3f22'; ctx.lineWidth = o.s * 0.13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(o.x - o.s * 0.7, o.y + o.s * 0.85); ctx.lineTo(o.x + o.s * 0.45, o.y - o.s * 0.45); ctx.stroke();
    P.star(ctx, { ...o, x: o.x + o.s * 0.58, y: o.y - o.s * 0.62, s: o.s * 0.48 });
    circle(ctx, o.x - o.s * 0.1, o.y - o.s * 0.55, o.s * 0.07, o.c2);
    circle(ctx, o.x + o.s * 0.85, o.y + o.s * 0.05, o.s * 0.06, o.c2);
    circle(ctx, o.x - o.s * 0.55, o.y - o.s * 0.1, o.s * 0.05, o.c2);
  },
  jellyfish(ctx, o) {
    ctx.beginPath(); ctx.arc(o.x, o.y - o.s * 0.15, o.s * 0.62, Math.PI, 0);
    ctx.quadraticCurveTo(o.x + o.s * 0.3, o.y + o.s * 0.12, o.x, o.y + o.s * 0.02);
    ctx.quadraticCurveTo(o.x - o.s * 0.3, o.y + o.s * 0.12, o.x - o.s * 0.62, o.y - o.s * 0.15);
    ctx.closePath(); ctx.fillStyle = o.c; ctx.fill();
    circle(ctx, o.x - o.s * 0.22, o.y - o.s * 0.42, o.s * 0.13, 'rgba(255,255,255,0.55)');
    circle(ctx, o.x + o.s * 0.25, o.y - o.s * 0.3, o.s * 0.09, 'rgba(255,255,255,0.55)');
    ctx.strokeStyle = o.c2; ctx.lineWidth = o.s * 0.1; ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(o.x + i * o.s * 0.24, o.y + o.s * 0.05);
      ctx.quadraticCurveTo(o.x + i * o.s * 0.24 + o.s * 0.18, o.y + o.s * 0.5, o.x + i * o.s * 0.24, o.y + o.s * 0.95);
      ctx.stroke();
    }
    circle(ctx, o.x - o.s * 0.18, o.y - o.s * 0.22, o.s * 0.05, '#5b2a4a');
    circle(ctx, o.x + o.s * 0.18, o.y - o.s * 0.22, o.s * 0.05, '#5b2a4a');
  },
  palm(ctx, o) {
    ctx.strokeStyle = o.c2; ctx.lineWidth = o.s * 0.22; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(o.x - o.s * 0.25, o.y + o.s * 0.95);
    ctx.quadraticCurveTo(o.x - o.s * 0.05, o.y + o.s * 0.1, o.x + o.s * 0.28, o.y - o.s * 0.55);
    ctx.stroke();
    ctx.strokeStyle = o.c; ctx.lineWidth = o.s * 0.15;
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.95 - i * 0.32);
      ctx.beginPath();
      ctx.moveTo(o.x + o.s * 0.28, o.y - o.s * 0.55);
      ctx.quadraticCurveTo(
        o.x + o.s * 0.28 + Math.cos(a) * o.s * 0.75, o.y - o.s * 0.55 - Math.sin(a) * o.s * 0.55,
        o.x + o.s * 0.28 + Math.cos(a) * o.s * 1.05, o.y - o.s * 0.55 - Math.sin(a) * o.s * 0.2 + o.s * 0.3,
      );
      ctx.stroke();
    }
    circle(ctx, o.x + o.s * 0.14, o.y - o.s * 0.42, o.s * 0.14, '#8a5a2b');
    circle(ctx, o.x + o.s * 0.42, o.y - o.s * 0.4, o.s * 0.14, '#8a5a2b');
  },
  ufo(ctx, o) {
    ellipse(ctx, o.x, o.y + o.s * 0.18, o.s * 1.0, o.s * 0.34, o.c);
    ctx.beginPath(); ctx.arc(o.x, o.y - o.s * 0.05, o.s * 0.48, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = 'rgba(190,240,255,0.9)'; ctx.fill();
    circle(ctx, o.x, o.y - o.s * 0.28, o.s * 0.2, '#7be495');
    circle(ctx, o.x - o.s * 0.07, o.y - o.s * 0.32, o.s * 0.045, '#16202c');
    circle(ctx, o.x + o.s * 0.07, o.y - o.s * 0.32, o.s * 0.045, '#16202c');
    for (let i = -2; i <= 2; i++) circle(ctx, o.x + i * o.s * 0.38, o.y + o.s * 0.3, o.s * 0.1, i % 2 ? o.c2 : '#ffd34d');
    ctx.beginPath();
    ctx.moveTo(o.x - o.s * 0.3, o.y + o.s * 0.45);
    ctx.lineTo(o.x + o.s * 0.3, o.y + o.s * 0.45);
    ctx.lineTo(o.x + o.s * 0.62, o.y + o.s * 1.05);
    ctx.lineTo(o.x - o.s * 0.62, o.y + o.s * 1.05);
    ctx.closePath(); ctx.fillStyle = 'rgba(255,240,170,0.35)'; ctx.fill();
  },
};

export const KINDS = Object.keys(P);

export function drawObject(ctx, o) {
  const painter = P[o.kind];
  if (!painter) return;
  ctx.save();
  if (o.flip) {
    ctx.translate(o.x * 2, 0);
    ctx.scale(-1, 1);
  }
  painter(ctx, o);
  ctx.restore();
}

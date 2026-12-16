// render.js — paints both panels each frame: scene art, found markers with a
// pop animation, hint ring, wrong-click cross, particles and the keyboard
// crosshair. All state arrives as one plain object from main.js.
import { W, H } from './scenes.js';

function drawMarker(ctx, diff, ageMs) {
  const pop = ageMs < 420 ? 1 + 0.55 * Math.sin((ageMs / 420) * Math.PI) : 1;
  const r = (diff.r + 6) * pop;
  ctx.save();
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(163,230,53,0.14)'; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = '#a3e635'; ctx.stroke();
  ctx.lineWidth = 2; ctx.strokeStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r + 3.5, 0, Math.PI * 2); ctx.stroke();
  // tick badge at the top-right of the ring
  const bx = diff.x + r * 0.72, by = diff.y - r * 0.72;
  ctx.beginPath(); ctx.arc(bx, by, 10, 0, Math.PI * 2);
  ctx.fillStyle = '#65a30d'; ctx.fill();
  ctx.lineWidth = 2.4; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - 5, by); ctx.lineTo(bx - 1.5, by + 4); ctx.lineTo(bx + 5.5, by - 4.5);
  ctx.stroke();
  ctx.restore();
}

function drawHintRing(ctx, hint, now) {
  const t = (now - hint.startedAt) / hint.duration;
  if (t < 0 || t > 1) return;
  const pulse = 78 - 34 * t + Math.sin(now / 90) * 5;
  ctx.save();
  ctx.setLineDash([10, 8]);
  ctx.lineDashOffset = -now / 28;
  ctx.lineWidth = 4; ctx.strokeStyle = '#facc15';
  ctx.beginPath(); ctx.arc(hint.x, hint.y, pulse, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath(); ctx.arc(hint.x, hint.y, pulse + 6, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function drawWrongCross(ctx, wrong, now) {
  const t = (now - wrong.at) / 650;
  if (t < 0 || t > 1) return;
  const r = 15 + t * 8;
  ctx.save();
  ctx.globalAlpha = 1 - t;
  ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(wrong.x - r, wrong.y - r); ctx.lineTo(wrong.x + r, wrong.y + r);
  ctx.moveTo(wrong.x + r, wrong.y - r); ctx.lineTo(wrong.x - r, wrong.y + r);
  ctx.stroke();
  ctx.restore();
}

function drawParticles(ctx, particles, now) {
  for (const p of particles) {
    const t = (now - p.at) / p.life;
    if (t < 0 || t > 1) continue;
    const x = p.x + p.vx * t * 60;
    const y = p.y + p.vy * t * 60 + 46 * t * t;
    ctx.save();
    ctx.globalAlpha = 1 - t;
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(x, y, p.size * (1 - t * 0.5), 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

function drawCrosshair(ctx, aim) {
  ctx.save();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(aim.x, aim.y, 17, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#e11d48';
  ctx.beginPath(); ctx.arc(aim.x, aim.y, 17, 0, Math.PI * 2);
  ctx.setLineDash([6, 6]); ctx.stroke(); ctx.setLineDash([]);
  for (const [dx, dy] of [[-26, 0], [26, 0], [0, -26], [0, 26]]) {
    ctx.beginPath();
    ctx.moveTo(aim.x + dx * 0.72, aim.y + dy * 0.72);
    ctx.lineTo(aim.x + dx, aim.y + dy);
    ctx.stroke();
  }
  ctx.restore();
}

// Paint one panel. `mutated` selects original vs copy art.
export function drawPanel(canvas, scene, state, mutated, now) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, W, H);
  scene.draw(ctx, mutated ? state.allDiffIds : state.noDiffIds);
  if (state.hint) drawHintRing(ctx, state.hint, now);
  for (const diff of scene.diffs) {
    if (!state.found.has(diff.id)) continue;
    drawMarker(ctx, diff, now - (state.foundAt.get(diff.id) || 0));
  }
  if (state.wrong && state.wrong.mutated === mutated) drawWrongCross(ctx, state.wrong, now);
  drawParticles(ctx, state.particles, now);
  if (state.aim.visible && state.aim.mutated === mutated) drawCrosshair(ctx, state.aim);
  if (state.paused) {
    ctx.fillStyle = 'rgba(10,10,30,0.55)';
    ctx.fillRect(0, 0, W, H);
  }
}

// A burst of confetti sparks from a freshly found difference.
export function burst(particles, x, y, now) {
  const colors = ['#a3e635', '#ffd166', '#2dd4bf', '#ff6b9d', '#ffffff'];
  for (let i = 0; i < 22; i++) {
    const angle = (i / 22) * Math.PI * 2 + (i % 5) * 0.13;
    const speed = 0.7 + (i % 4) * 0.34;
    particles.push({
      x, y, at: now, life: 620 + (i % 3) * 130,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 0.55,
      size: 3 + (i % 3), color: colors[i % colors.length],
    });
  }
}

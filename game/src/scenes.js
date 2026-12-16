// scenes.js — the five pictures. Each scene is drawn from code (no image
// assets) and takes a set of active "mutations": the original is drawn with
// an empty set, the copy with every difference id switched on. Difference
// positions live beside the art so hit-testing matches what is painted.

export const W = 560;
export const H = 420;

// Deterministic scatter (stars, cobbles, fireflies) so both panels agree.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function sky(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}
function circ(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function ell(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}
function rect(ctx, x, y, w, h, color) { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); }
function rrect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}
function tri(ctx, x1, y1, x2, y2, x3, y3, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3);
  ctx.closePath(); ctx.fill();
}
function line(ctx, x1, y1, x2, y2, color, width = 2) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
function star(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
}
function stars(ctx, seed, count, maxY, color = '#fff6d8') {
  const rand = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = rand() * W, y = rand() * maxY, r = 0.8 + rand() * 1.7;
    circ(ctx, x, y, r, color);
  }
}
function lantern(ctx, x, y, r, color, glow = true) {
  if (glow) circ(ctx, x, y, r * 1.9, 'rgba(255,190,90,0.16)');
  ell(ctx, x, y, r * 0.82, r, color);
  ctx.strokeStyle = 'rgba(90,40,10,0.55)'; ctx.lineWidth = 1.4;
  for (const f of [-0.5, 0, 0.5]) {
    ctx.beginPath(); ctx.ellipse(x, y, r * 0.82 * Math.cos(f * 1.2), r, 0, 0, Math.PI * 2); ctx.stroke();
  }
  rect(ctx, x - r * 0.34, y - r - 4, r * 0.68, 5, '#7a4a12');
  rect(ctx, x - r * 0.34, y + r - 1, r * 0.68, 5, '#7a4a12');
  line(ctx, x, y + r + 4, x, y + r + 13, '#e8b34b', 2);
}
function pine(ctx, x, baseY, h, color) {
  rect(ctx, x - 4, baseY - h * 0.16, 8, h * 0.16, '#4a3220');
  for (let i = 0; i < 3; i++) {
    const wHalf = h * (0.30 - i * 0.07);
    const yBase = baseY - h * (0.10 + i * 0.26);
    tri(ctx, x - wHalf, yBase, x + wHalf, yBase, x, yBase - h * 0.42, color);
  }
}
function person(ctx, x, y, coat, hat) {
  circ(ctx, x, y - 46, 11, '#f2c79b');                 // head
  ell(ctx, x, y - 56, 17, 6, hat);                     // hat brim
  rrect(ctx, x - 10, y - 66, 20, 13, 5, hat);          // hat crown
  rrect(ctx, x - 14, y - 36, 28, 40, 9, coat);         // coat
  rect(ctx, x - 12, y + 2, 9, 26, '#2c2c3e');
  rect(ctx, x + 3, y + 2, 9, 26, '#2c2c3e');
}
function cat(ctx, x, y, fur, bow) {
  ell(ctx, x, y, 24, 15, fur);                          // body
  circ(ctx, x + 20, y - 14, 13, fur);                   // head
  tri(ctx, x + 10, y - 24, x + 16, y - 36, x + 20, y - 23, fur);
  tri(ctx, x + 22, y - 25, x + 30, y - 36, x + 32, y - 22, fur);
  ctx.strokeStyle = fur; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 22, y - 4);
  ctx.quadraticCurveTo(x - 40, y - 22, x - 32, y - 38); ctx.stroke();
  circ(ctx, x + 16, y - 15, 2.2, '#1c1c28');
  circ(ctx, x + 26, y - 15, 2.2, '#1c1c28');
  tri(ctx, x + 8, y - 4, x - 4, y - 11, x - 3, y + 3, bow);   // bow
  tri(ctx, x + 8, y - 4, x + 20, y - 11, x + 19, y + 3, bow);
  circ(ctx, x + 8, y - 4, 3.4, bow);
}

// ---------------------------------------------------------------- scene 1
function drawNightMarket(ctx, mut) {
  sky(ctx, [[0, '#1b1b4d'], [0.55, '#3a2a6b'], [1, '#6b3560']]);
  stars(ctx, 11, 90, 170);
  // moon (difference: a bite appears)
  circ(ctx, 492, 52, 27, '#f7e7b4');
  circ(ctx, 483, 44, 5, '#e5cf96'); circ(ctx, 502, 62, 4, '#e5cf96');
  if (mut.has('moon')) circ(ctx, 508, 42, 23, '#23235a');
  // rooftops behind the stalls
  ctx.fillStyle = '#241f4e';
  ctx.beginPath();
  ctx.moveTo(0, 210); ctx.lineTo(0, 150); ctx.lineTo(70, 118); ctx.lineTo(140, 150);
  ctx.lineTo(210, 128); ctx.lineTo(300, 152); ctx.lineTo(380, 122); ctx.lineTo(470, 150);
  ctx.lineTo(560, 130); ctx.lineTo(560, 210); ctx.closePath(); ctx.fill();
  // lit windows; one goes dark in the copy
  const wins = [[38, 168], [64, 158], [96, 176], [238, 166], [330, 172], [412, 160], [520, 168]];
  for (const [x, y] of wins) {
    const dark = mut.has('window') && x === 64;
    rect(ctx, x, y, 15, 19, dark ? '#171438' : '#ffd98a');
    line(ctx, x + 7.5, y, x + 7.5, y + 19, '#241f4e', 2);
  }
  // two strings of lanterns
  const stringCols = ['#ff8a5c', '#ffd166', '#2dd4bf', '#ff6b9d', '#a3e635', '#f9a8d4'];
  for (let row = 0; row < 2; row++) {
    const yBase = 58 + row * 44, sag = 26 - row * 6;
    ctx.strokeStyle = 'rgba(20,16,50,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-6, yBase - 18);
    ctx.quadraticCurveTo(W / 2, yBase + sag, W + 6, yBase - 18); ctx.stroke();
    for (let i = 0; i < 9; i++) {
      const t = (i + 0.5) / 9;
      const x = t * W;
      const y = (1 - t) * (1 - t) * (yBase - 18) + 2 * (1 - t) * t * (yBase + sag) + t * t * (yBase - 18);
      let color = stringCols[(i + row * 3) % stringCols.length];
      if (row === 0 && i === 2 && mut.has('lantern-color')) color = '#ff3df2';
      lantern(ctx, x, y + 15, row === 0 ? 13 : 11, color);
    }
  }
  // ground
  rect(ctx, 0, 358, W, 62, '#3d2b4f');
  const rand = rng(7);
  for (let i = 0; i < 46; i++) {
    ell(ctx, rand() * W, 366 + rand() * 46, 16 + rand() * 14, 5, 'rgba(255,220,170,0.10)');
  }
  ell(ctx, 300, 396, 58, 9, 'rgba(120,190,255,0.20)'); // puddle sheen

  // three stalls
  const stalls = [
    { cx: 104, awn: ['#e2483d', '#f7ead2'], sign: 'PICKLES' },
    { cx: 280, awn: ['#e2483d', '#f7ead2'], sign: 'NOODLES' },
    { cx: 456, awn: ['#0f766e', '#f7ead2'], sign: 'TEA + BUNS' },
  ];
  stalls.forEach((stall, idx) => {
    const { cx } = stall;
    rect(ctx, cx - 78, 214, 8, 148, '#5b3a22');
    rect(ctx, cx + 70, 214, 8, 148, '#5b3a22');
    rect(ctx, cx - 76, 238, 152, 96, '#7a4a2a');            // back wall
    rect(ctx, cx - 76, 238, 152, 10, '#8f5a34');
    // awning with scalloped edge (middle stall changes colour in the copy)
    let [c1, c2] = stall.awn;
    if (idx === 1 && mut.has('awning')) c1 = '#2563eb';
    for (let s = 0; s < 8; s++) {
      rect(ctx, cx - 84 + s * 21, 188, 21, 30, s % 2 ? c2 : c1);
      circ(ctx, cx - 84 + s * 21 + 10.5, 218, 10.5, s % 2 ? c2 : c1);
    }
    // sign board
    rrect(ctx, cx - 52, 224, 104, 24, 5, '#2c1e12');
    ctx.fillStyle = '#ffd166'; ctx.font = 'bold 15px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(stall.sign, cx + (idx === 0 ? 8 : 0), 237);
    if (idx === 0 && !mut.has('sign-star')) star(ctx, cx - 38, 236, 8, '#ffd166');
    // counter
    rect(ctx, cx - 82, 322, 164, 14, '#9a6636');
    rect(ctx, cx - 82, 336, 164, 30, '#6e4525');
    for (let p = 0; p < 5; p++) line(ctx, cx - 60 + p * 30, 338, cx - 60 + p * 30, 364, '#59371d', 3);
  });
  // goods: pickle jars (one vanishes), noodle bowls, tea pots
  const jarCols = ['#a3e635', '#f59e0b', '#84cc16', '#eab308'];
  jarCols.forEach((color, i) => {
    if (i === 1 && mut.has('jar')) return;
    const x = 52 + i * 27;
    rrect(ctx, x, 292, 20, 30, 5, 'rgba(220,240,255,0.35)');
    rrect(ctx, x + 2, 300, 16, 20, 4, color);
    rect(ctx, x + 1, 288, 18, 6, '#b45309');
  });
  for (let i = 0; i < 4; i++) { // steaming bowls
    const x = 228 + i * 36;
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(x, 292);
    ctx.quadraticCurveTo(x - 5, 280, x, 268); ctx.stroke();
    ell(ctx, x, 306, 16, 7, '#f8fafc');
    ell(ctx, x, 303, 13, 5, '#fbbf24');
    rect(ctx, x - 8, 312, 16, 5, '#cbd5e1');
  }
  for (let i = 0; i < 3; i++) { // teapots and bun baskets
    const x = 404 + i * 44;
    ell(ctx, x, 308, 15, 11, i === 1 ? '#b45309' : '#475569');
    circ(ctx, x, 296, 5, '#334155');
    line(ctx, x + 13, 304, x + 24, 296, '#334155', 4);
  }
  // shoppers and the market cat
  person(ctx, 196, 366, '#2563eb', '#e2483d');
  person(ctx, 352, 372, '#0f766e', mut.has('hat') ? '#9333ea' : '#facc15');
  rect(ctx, 424, 356, 66, 40, '#8a5a30');                 // crate
  line(ctx, 424, 376, 490, 376, '#6e4525', 4);
  line(ctx, 457, 356, 457, 396, '#6e4525', 4);
  cat(ctx, 452, 344, '#f59e0b', mut.has('cat-bow') ? '#14b8a6' : '#e11d48');
}

// ---------------------------------------------------------------- scene 2
function drawHarbor(ctx, mut) {
  sky(ctx, [[0, '#7dd3fc'], [0.45, '#fde68a'], [0.62, '#fdba74'], [1, '#0e7490']]);
  circ(ctx, 150, 218, 40, '#fff3c4');                       // low sun
  circ(ctx, 150, 218, 30, '#fde047');
  const cloud = (x, y, s) => {
    ell(ctx, x, y, 42 * s, 15 * s, 'rgba(255,251,235,0.95)');
    ell(ctx, x - 26 * s, y + 5 * s, 28 * s, 12 * s, 'rgba(255,251,235,0.95)');
    ell(ctx, x + 28 * s, y + 5 * s, 30 * s, 12 * s, 'rgba(255,251,235,0.95)');
  };
  if (!mut.has('cloud')) cloud(120, 64, 1);
  cloud(330, 48, 0.8); cloud(478, 92, 0.65);
  // gulls (one is missing in the copy)
  const gull = (x, y, s) => {
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 13 * s, y);
    ctx.quadraticCurveTo(x - 4 * s, y - 8 * s, x, y);
    ctx.quadraticCurveTo(x + 4 * s, y - 8 * s, x + 13 * s, y); ctx.stroke();
  };
  gull(210, 84, 1); gull(262, 112, 0.8);
  if (!mut.has('gull')) gull(252, 66, 0.9);
  gull(392, 130, 0.75);
  // sea
  rect(ctx, 0, 242, W, 178, '#0e7490');
  rect(ctx, 0, 242, W, 8, '#67e8f9');
  const rand = rng(23);
  ctx.strokeStyle = 'rgba(207,250,254,0.55)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 34; i++) {
    const x = 12 + rand() * 520, y = 262 + rand() * 140, w = 16 + rand() * 26;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y - 5, x + w, y); ctx.stroke();
  }
  for (let i = 0; i < 7; i++) ell(ctx, 150 + (rand() - 0.5) * 60, 262 + i * 20, 26 - i * 2, 4, 'rgba(253,224,71,0.5)');
  // distant headland + lighthouse (one stripe changes colour)
  ctx.fillStyle = '#155e63';
  ctx.beginPath(); ctx.moveTo(400, 246); ctx.lineTo(470, 196); ctx.lineTo(560, 222);
  ctx.lineTo(560, 246); ctx.closePath(); ctx.fill();
  const lx = 492;
  for (let i = 0; i < 4; i++) {
    const y = 196 - i * 26, wTop = 17 - i * 2, wBot = 19 - i * 2;
    let color = i % 2 ? '#f8fafc' : '#e2483d';
    if (i === 1 && mut.has('lighthouse')) color = '#0d9488';
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(lx - wBot, y); ctx.lineTo(lx + wBot, y);
    ctx.lineTo(lx + wTop, y - 26); ctx.lineTo(lx - wTop, y - 26);
    ctx.closePath(); ctx.fill();
  }
  rect(ctx, lx - 13, 66, 26, 24, '#334155');
  rect(ctx, lx - 9, 70, 18, 16, '#fde047');
  tri(ctx, lx - 17, 66, lx + 17, 66, lx, 46, '#b3232a');
  // boats
  const boat = (x, y, s, hull, sailColor, flagColor) => {
    line(ctx, x, y - 88 * s, x, y, '#5b3a22', 4 * s);
    tri(ctx, x + 4 * s, y - 86 * s, x + 4 * s, y - 14 * s, x + 52 * s, y - 14 * s, sailColor);
    tri(ctx, x - 4 * s, y - 78 * s, x - 4 * s, y - 14 * s, x - 38 * s, y - 14 * s, '#f1f5f9');
    if (flagColor) tri(ctx, x, y - 88 * s, x, y - 74 * s, x + 24 * s, y - 81 * s, flagColor);
    ctx.fillStyle = hull;
    ctx.beginPath();
    ctx.moveTo(x - 56 * s, y); ctx.lineTo(x + 62 * s, y);
    ctx.lineTo(x + 42 * s, y + 24 * s); ctx.lineTo(x - 36 * s, y + 24 * s);
    ctx.closePath(); ctx.fill();
    rect(ctx, x - 56 * s, y - 5 * s, 118 * s, 7 * s, '#7a4a2a');
  };
  boat(168, 292, 1, '#b45309', mut.has('sail') ? '#fb923c' : '#fff7e0', '#e2483d');
  boat(338, 272, 0.78, '#0f766e', '#fff7e0', mut.has('flag') ? null : '#2563eb');
  // buoy (repainted in the copy)
  const buoy = mut.has('buoy') ? '#facc15' : '#e2483d';
  tri(ctx, 76, 356, 104, 356, 90, 322, buoy);
  rect(ctx, 82, 338, 16, 7, '#f8fafc');
  ell(ctx, 90, 360, 26, 6, 'rgba(207,250,254,0.6)');
  // dock, hut, barrels, fish sign
  rect(ctx, 0, 382, W, 38, '#6e4525');
  for (let p = 0; p < 12; p++) line(ctx, 24 + p * 48, 384, 24 + p * 48, 418, '#59371d', 3);
  rect(ctx, 0, 376, W, 9, '#8a5a30');
  rrect(ctx, 452, 300, 92, 78, 4, '#a16207');
  tri(ctx, 444, 302, 552, 302, 498, 264, '#7c2d12');
  rect(ctx, 486, 330, 26, 48, '#59371d');
  rect(ctx, 462, 316, 18, 18, mut.has('hut-window') ? '#3f3008' : '#fde68a');
  const barrel = (x) => {
    rrect(ctx, x, 338, 30, 42, 8, '#92600f');
    line(ctx, x + 1, 350, x + 29, 350, '#5b3a22', 3);
    line(ctx, x + 1, 368, x + 29, 368, '#5b3a22', 3);
  };
  barrel(392); barrel(424);
  if (!mut.has('barrel')) barrel(356);
  // fish sign on a post; the fish turns around in the copy
  rect(ctx, 44, 300, 7, 78, '#5b3a22');
  rrect(ctx, 14, 262, 76, 42, 7, '#f7ead2');
  ctx.save();
  ctx.translate(52, 283);
  if (mut.has('fish-sign')) ctx.scale(-1, 1);
  ell(ctx, -4, 0, 22, 11, '#0ea5e9');
  tri(ctx, 16, 0, 30, -11, 30, 11, '#0284c7');
  circ(ctx, -15, -3, 3, '#0c2d48');
  ctx.restore();
}

// ---------------------------------------------------------------- scene 3
function drawForestCamp(ctx, mut) {
  sky(ctx, [[0, '#0b1026'], [0.6, '#1e2a4a'], [1, '#274036']]);
  stars(ctx, 31, 110, 190);
  circ(ctx, 502, 48, 21, '#f7e7b4');
  if (mut.has('moon')) circ(ctx, 514, 40, 17, '#101736');
  // layered pines
  const back = rng(5);
  for (let i = 0; i < 12; i++) pine(ctx, 24 + i * 48 + back() * 16, 300, 150 + back() * 60, '#16283c');
  pine(ctx, 40, 400, 250, '#1d3a2a'); pine(ctx, 528, 405, 265, '#1d3a2a');
  pine(ctx, 112, 392, 190, '#23452f'); pine(ctx, 462, 396, 200, '#23452f');
  // owl on a branch; its eyes close in the copy
  line(ctx, 58, 138, 150, 124, '#4a3220', 7);
  ell(ctx, 104, 112, 17, 21, '#92600f');
  circ(ctx, 104, 94, 14, '#b45309');
  tri(ctx, 92, 84, 96, 70, 102, 82, '#92600f');
  tri(ctx, 116, 84, 112, 70, 106, 82, '#92600f');
  if (mut.has('owl')) {
    line(ctx, 94, 94, 102, 94, '#1c1005', 3); line(ctx, 107, 94, 115, 94, '#1c1005', 3);
  } else {
    circ(ctx, 98, 94, 5, '#fff7e0'); circ(ctx, 111, 94, 5, '#fff7e0');
    circ(ctx, 98, 94, 2.4, '#1c1005'); circ(ctx, 111, 94, 2.4, '#1c1005');
  }
  tri(ctx, 100, 101, 108, 101, 104, 107, '#f59e0b');
  ell(ctx, 104, 118, 10, 12, '#f5d9a8');
  // clearing
  ell(ctx, 280, 430, 330, 92, '#2c4a33');
  ell(ctx, 280, 424, 250, 66, '#35603f');
  // tent with a patch that changes colour
  tri(ctx, 96, 352, 196, 238, 296, 352, '#d97706');
  tri(ctx, 146, 352, 196, 238, 246, 352, '#b45309');
  tri(ctx, 172, 352, 196, 292, 220, 352, '#451a03');
  line(ctx, 196, 238, 196, 352, '#7c2d12', 3);
  rrect(ctx, 128, 308, 26, 22, 3, mut.has('tent-patch') ? '#0ea5e9' : '#65a30d');
  line(ctx, 96, 352, 66, 372, '#d6c9a8', 2); line(ctx, 296, 352, 326, 372, '#d6c9a8', 2);
  circ(ctx, 66, 372, 4, '#94a3b8'); circ(ctx, 326, 372, 4, '#94a3b8');
  // backpack beside the tent
  rrect(ctx, 238, 336, 34, 42, 10, mut.has('backpack') ? '#9333ea' : '#2563eb');
  rrect(ctx, 246, 352, 18, 18, 5, '#facc15');
  line(ctx, 244, 336, 244, 378, '#1e3a8a', 4); line(ctx, 266, 336, 266, 378, '#1e3a8a', 4);
  // campfire; the flames turn blue in the copy
  const fx = 372, fy = 362;
  circ(ctx, fx, fy - 16, 56, 'rgba(255,150,50,0.16)');
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ell(ctx, fx + Math.cos(a) * 40, fy + 10 + Math.sin(a) * 9, 11, 8, '#64748b');
  }
  line(ctx, fx - 30, fy + 8, fx + 28, fy - 4, '#5b3a22', 9);
  line(ctx, fx + 30, fy + 8, fx - 28, fy - 4, '#6e4525', 9);
  const flame = mut.has('flame') ? ['#38bdf8', '#2563eb', '#dbeafe'] : ['#f97316', '#facc15', '#fff7e0'];
  ell(ctx, fx, fy - 20, 19, 30, flame[0]);
  ell(ctx, fx - 4, fy - 14, 12, 21, flame[1]);
  ell(ctx, fx + 2, fy - 8, 6, 12, flame[2]);
  // mug on a stump
  rect(ctx, 428, 348, 30, 30, '#6e4525'); ell(ctx, 443, 348, 15, 5, '#a9743f');
  rrect(ctx, 434, 330, 17, 18, 3, mut.has('mug') ? '#65a30d' : '#e11d48');
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(442, 326); ctx.quadraticCurveTo(438, 318, 442, 310); ctx.stroke();
  // hanging lantern on a pole; it goes out in the copy
  line(ctx, 486, 196, 486, 356, '#4a3220', 6);
  line(ctx, 486, 202, 448, 202, '#4a3220', 5);
  line(ctx, 452, 202, 452, 216, '#222', 2);
  lantern(ctx, 452, 234, 15, mut.has('lantern-out') ? '#475569' : '#ffb020', !mut.has('lantern-out'));
  // signpost; the arrow flips in the copy
  rect(ctx, 502, 286, 8, 86, '#5b3a22');
  const dir = mut.has('signpost') ? -1 : 1;
  ctx.fillStyle = '#a9743f';
  ctx.beginPath();
  ctx.moveTo(506 - 34 * dir, 289); ctx.lineTo(506 + 20 * dir, 289);
  ctx.lineTo(506 + 38 * dir, 300); ctx.lineTo(506 + 20 * dir, 311);
  ctx.lineTo(506 - 34 * dir, 311); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2c1e12'; ctx.font = 'bold 12px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('LAKE', 506 - 6 * dir, 301);
  // mushrooms; one is picked in the copy
  const shroom = (x, y, s) => {
    rect(ctx, x - 4 * s, y, 8 * s, 13 * s, '#f5ead2');
    ctx.fillStyle = '#e2483d';
    ctx.beginPath(); ctx.arc(x, y, 13 * s, Math.PI, 0); ctx.closePath(); ctx.fill();
    circ(ctx, x - 5 * s, y - 6 * s, 2.4 * s, '#fff7e0');
    circ(ctx, x + 5 * s, y - 8 * s, 2 * s, '#fff7e0');
  };
  shroom(452, 392, 1); shroom(486, 400, 0.75);
  if (!mut.has('mushroom')) shroom(418, 402, 0.85);
  // rabbit in the grass; it hops away in the copy
  if (!mut.has('rabbit')) {
    ell(ctx, 120, 392, 20, 13, '#cbd5e1');
    circ(ctx, 138, 382, 11, '#e2e8f0');
    ell(ctx, 134, 362, 4.5, 14, '#e2e8f0'); ell(ctx, 144, 362, 4.5, 14, '#cbd5e1');
    ell(ctx, 134, 364, 2, 9, '#f9a8d4'); ell(ctx, 144, 364, 2, 9, '#f9a8d4');
    circ(ctx, 142, 380, 2.2, '#1c1c28'); circ(ctx, 102, 388, 7, '#f8fafc');
  }
  // fireflies
  const ff = rng(41);
  for (let i = 0; i < 16; i++) circ(ctx, 60 + ff() * 440, 190 + ff() * 150, 2.2, 'rgba(190,242,100,0.85)');
}

// ---------------------------------------------------------------- scene 4
function drawTramStreet(ctx, mut) {
  sky(ctx, [[0, '#8ed8ff'], [0.55, '#cdeffd'], [1, '#fef3c7']]);
  circ(ctx, 52, 46, 24, '#fde047');
  const cloud = (x, y, s) => {
    ell(ctx, x, y, 40 * s, 14 * s, '#ffffff');
    ell(ctx, x + 26 * s, y + 4 * s, 28 * s, 11 * s, '#ffffff');
  };
  cloud(150, 44, 0.9); cloud(452, 36, 0.75);
  // buildings
  const blocks = [
    { x: 0, w: 128, top: 108, color: '#f4a261' },
    { x: 128, w: 118, top: 74, color: '#e9c46a' },
    { x: 314, w: 118, top: 88, color: '#90c2e7' },
    { x: 432, w: 128, top: 116, color: '#e5989b' },
  ];
  for (const b of blocks) {
    rect(ctx, b.x, b.top, b.w, 300 - b.top, b.color);
    rect(ctx, b.x, b.top, b.w, 10, 'rgba(0,0,0,0.18)');
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const wx = b.x + 16 + c * 38, wy = b.top + 26 + r * 52;
        if (wy > 252) continue;
        rect(ctx, wx, wy, 24, 32, '#e0f2fe');
        line(ctx, wx + 12, wy, wx + 12, wy + 32, 'rgba(30,60,90,0.5)', 2);
      }
    }
  }
  // window plant (gone in the copy) and curtains (recoloured)
  if (!mut.has('window-plant')) {
    rect(ctx, 348, 146, 30, 9, '#b45309');
    circ(ctx, 354, 140, 8, '#65a30d'); circ(ctx, 366, 136, 9, '#84cc16'); circ(ctx, 374, 142, 7, '#65a30d');
    circ(ctx, 363, 134, 3.4, '#e11d48'); circ(ctx, 373, 140, 3, '#facc15');
  }
  rect(ctx, 182, 100, 11, 32, mut.has('curtains') ? '#0d9488' : '#e11d48');
  rect(ctx, 205, 100, 11, 32, mut.has('curtains') ? '#0d9488' : '#e11d48');
  // clock tower between the blocks; the hands move in the copy
  rect(ctx, 246, 92, 68, 208, '#d9c8a9');
  tri(ctx, 238, 94, 322, 94, 280, 44, '#9a3412');
  circ(ctx, 280, 128, 27, '#fff7e0');
  ctx.strokeStyle = '#7c2d12'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(280, 128, 27, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, 280 + Math.cos(a) * 21, 128 + Math.sin(a) * 21,
      280 + Math.cos(a) * 25, 128 + Math.sin(a) * 25, '#7c2d12', 2.4);
  }
  const hourA = mut.has('clock') ? -Math.PI / 2 + 2.6 : -Math.PI / 2 + 1.05;
  line(ctx, 280, 128, 280 + Math.cos(hourA) * 14, 128 + Math.sin(hourA) * 14, '#1c1c28', 4.4);
  line(ctx, 280, 128, 280, 128 - 20, '#1c1c28', 3);
  circ(ctx, 280, 128, 3.6, '#b3232a');
  rect(ctx, 262, 232, 36, 68, '#7c2d12');
  circ(ctx, 290, 268, 3.4, '#facc15');
  // bunting across the street; one pennant changes colour
  ctx.strokeStyle = 'rgba(60,40,20,0.7)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 150);
  ctx.quadraticCurveTo(280, 196, 560, 146); ctx.stroke();
  const pennants = ['#e2483d', '#facc15', '#2dd4bf', '#ff6b9d', '#a3e635', '#60a5fa'];
  for (let i = 0; i < 13; i++) {
    const t = (i + 0.5) / 13;
    const x = t * W;
    const y = (1 - t) * (1 - t) * 150 + 2 * (1 - t) * t * 196 + t * t * 146;
    let color = pennants[i % pennants.length];
    if (i === 4 && mut.has('pennant')) color = '#7c3aed';
    tri(ctx, x - 11, y, x + 11, y, x, y + 24, color);
  }
  // shopfronts: poster (artwork swaps), awning (pattern swaps)
  rect(ctx, 8, 252, 112, 62, '#7c4a21');
  rrect(ctx, 26, 258, 44, 52, 3, '#fff7e0');
  if (mut.has('poster')) {
    circ(ctx, 48, 278, 13, '#f59e0b'); ell(ctx, 48, 300, 16, 7, '#0ea5e9');
  } else {
    star(ctx, 48, 280, 15, '#e11d48'); rect(ctx, 34, 298, 28, 5, '#334155');
  }
  rect(ctx, 82, 262, 30, 52, '#bae6fd');
  for (let s = 0; s < 6; s++) {
    const stripe = mut.has('shop-awning')
      ? (s % 2 ? '#f7ead2' : '#2563eb')
      : (s % 2 ? '#f7ead2' : '#e2483d');
    rect(ctx, 440 + s * 19, 246, 19, 20, stripe);
    circ(ctx, 440 + s * 19 + 9.5, 266, 9.5, stripe);
  }
  rect(ctx, 444, 272, 104, 42, '#bae6fd');
  line(ctx, 496, 272, 496, 314, '#7c4a21', 4);
  // street and tram tracks
  rect(ctx, 0, 314, W, 106, '#5b6472');
  rect(ctx, 0, 314, W, 12, '#cbd5e1');
  line(ctx, 0, 388, W, 388, '#d7dde6', 3); line(ctx, 0, 402, W, 402, '#d7dde6', 3);
  for (let i = 0; i < 14; i++) rect(ctx, 10 + i * 42, 384, 22, 22, '#475569');
  // the tram; its route number changes in the copy
  rrect(ctx, 168, 262, 224, 104, 16, '#0d9488');
  rect(ctx, 168, 322, 224, 14, '#facc15');
  rrect(ctx, 182, 276, 196, 40, 8, '#e0f2fe');
  for (let i = 0; i < 4; i++) line(ctx, 231 + i * 49, 276, 231 + i * 49, 316, '#0d9488', 6);
  circ(ctx, 208, 296, 11, '#f2c79b'); ell(ctx, 208, 286, 15, 5, '#facc15'); rrect(ctx, 196, 306, 24, 16, 6, '#e11d48');
  circ(ctx, 330, 296, 11, '#f2c79b'); rrect(ctx, 318, 306, 24, 16, 6, '#2563eb');
  circ(ctx, 280, 256, 17, '#fff7e0');
  ctx.strokeStyle = '#0f766e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(280, 256, 17, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#0f766e'; ctx.font = 'bold 22px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(mut.has('tram-number') ? '9' : '7', 280, 257);
  circ(ctx, 210, 374, 17, '#1c1c28'); circ(ctx, 350, 374, 17, '#1c1c28');
  circ(ctx, 210, 374, 7, '#94a3b8'); circ(ctx, 350, 374, 7, '#94a3b8');
  line(ctx, 280, 246, 322, 222, '#334155', 4); line(ctx, 322, 222, 362, 222, '#334155', 4);
  // traffic light; green becomes red
  rect(ctx, 502, 222, 7, 96, '#334155');
  rrect(ctx, 490, 160, 30, 66, 8, '#1c1c28');
  circ(ctx, 505, 176, 9, mut.has('traffic') ? '#ef4444' : '#7f1d1d');
  circ(ctx, 505, 195, 9, '#713f12');
  circ(ctx, 505, 214, 9, mut.has('traffic') ? '#14532d' : '#22c55e');
  // bicycle with a flower basket (flowers change colour)
  const bikeY = 386;
  ctx.strokeStyle = '#1c1c28'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(452, bikeY, 19, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(512, bikeY, 19, 0, Math.PI * 2); ctx.stroke();
  line(ctx, 452, bikeY, 478, bikeY - 26, '#b3232a', 4);
  line(ctx, 478, bikeY - 26, 506, bikeY - 24, '#b3232a', 4);
  line(ctx, 506, bikeY - 24, 512, bikeY, '#b3232a', 4);
  line(ctx, 478, bikeY - 26, 484, bikeY, '#b3232a', 4);
  line(ctx, 484, bikeY, 452, bikeY, '#b3232a', 4);
  rrect(ctx, 466, bikeY - 38, 22, 7, 3, '#5b3a22');
  rrect(ctx, 500, bikeY - 42, 26, 18, 3, '#a9743f');
  const bloom = mut.has('basket') ? '#38bdf8' : '#ff6b9d';
  circ(ctx, 506, bikeY - 44, 6, bloom); circ(ctx, 516, bikeY - 48, 6, bloom);
  circ(ctx, 524, bikeY - 43, 5, '#facc15');
  // pigeons; one flies off in the copy
  const pigeon = (x, y) => {
    ell(ctx, x, y, 13, 9, '#94a3b8');
    circ(ctx, x + 12, y - 8, 6, '#64748b');
    tri(ctx, x + 17, y - 8, x + 24, y - 6, x + 17, y - 4, '#f59e0b');
    tri(ctx, x - 12, y - 2, x - 24, y - 8, x - 22, y + 3, '#64748b');
    line(ctx, x - 3, y + 8, x - 3, y + 14, '#e11d48', 2);
    line(ctx, x + 4, y + 8, x + 4, y + 14, '#e11d48', 2);
  };
  pigeon(96, 386); pigeon(404, 398);
  if (!mut.has('pigeon')) pigeon(140, 398);
  // street lamp; its globe is lit in the copy
  rect(ctx, 28, 196, 6, 122, '#334155');
  circ(ctx, 31, 186, 13, mut.has('lamp') ? '#fde047' : '#e2e8f0');
  if (mut.has('lamp')) circ(ctx, 31, 186, 24, 'rgba(253,224,71,0.28)');
  tri(ctx, 14, 178, 48, 178, 31, 162, '#334155');
}

// ---------------------------------------------------------------- scene 5
function drawLanternGarden(ctx, mut) {
  sky(ctx, [[0, '#2a1a5e'], [0.55, '#5b2a72'], [1, '#8a3b5e']]);
  stars(ctx, 53, 70, 150);
  circ(ctx, 84, 52, 24, '#f7e7b4');
  // distant hills
  ctx.fillStyle = '#3b2a5e';
  ctx.beginPath(); ctx.moveTo(0, 250);
  ctx.quadraticCurveTo(140, 170, 300, 232);
  ctx.quadraticCurveTo(440, 180, 560, 238);
  ctx.lineTo(560, 300); ctx.lineTo(0, 300); ctx.closePath(); ctx.fill();
  // pagoda; one window goes dark in the copy
  const px = 118;
  const tiers = [
    { y: 268, w: 86 }, { y: 214, w: 68 }, { y: 166, w: 52 },
  ];
  tiers.forEach((tier, i) => {
    rect(ctx, px - tier.w / 2, tier.y - 34, tier.w, 36, i % 2 ? '#7c2d12' : '#9a3412');
    ctx.fillStyle = '#54459c';
    ctx.beginPath();
    ctx.moveTo(px - tier.w / 2 - 18, tier.y - 32);
    ctx.quadraticCurveTo(px, tier.y - 58, px + tier.w / 2 + 18, tier.y - 32);
    ctx.quadraticCurveTo(px, tier.y - 42, px - tier.w / 2 - 18, tier.y - 32);
    ctx.closePath(); ctx.fill();
    const lit = !(i === 1 && mut.has('pagoda-window'));
    rect(ctx, px - 9, tier.y - 28, 18, 22, lit ? '#ffd98a' : '#2a1408');
    rect(ctx, px - tier.w / 2 + 8, tier.y - 24, 12, 16, '#ffd98a');
    rect(ctx, px + tier.w / 2 - 20, tier.y - 24, 12, 16, '#ffd98a');
  });
  line(ctx, px, 104, px, 76, '#facc15', 4); circ(ctx, px, 72, 6, '#facc15');
  rect(ctx, px - 13, 268, 26, 34, '#451a03');
  // cherry tree; a blossom cluster is missing in the copy
  ctx.strokeStyle = '#3f2a1a'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(486, 310);
  ctx.quadraticCurveTo(470, 240, 446, 196); ctx.stroke();
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(462, 226); ctx.quadraticCurveTo(420, 196, 396, 176); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(458, 214); ctx.quadraticCurveTo(496, 184, 524, 168); ctx.stroke();
  const blossom = (x, y, r) => {
    circ(ctx, x, y, r, '#f9a8d4'); circ(ctx, x - r * 0.6, y + r * 0.3, r * 0.7, '#fbcfe8');
    circ(ctx, x + r * 0.6, y + r * 0.25, r * 0.65, '#f472b6');
  };
  blossom(404, 158, 34); blossom(470, 128, 40); blossom(530, 156, 32);
  blossom(438, 188, 28);
  if (!mut.has('blossom')) blossom(512, 104, 26);
  const petalRand = rng(67);
  for (let i = 0; i < 22; i++) {
    ell(ctx, 380 + petalRand() * 170, 170 + petalRand() * 150, 4, 2.4, 'rgba(249,168,212,0.8)');
  }
  // bamboo grove on the right; one shoot grows taller in the copy
  for (let i = 0; i < 4; i++) {
    const x = 528 + i * 10 - 14, top = 150 + i * 26;
    rect(ctx, x, top, 7, 320 - top, '#3f7a3a');
    for (let y = top + 34; y < 316; y += 36) line(ctx, x, y, x + 7, y, '#2c5a29', 3);
    ell(ctx, x - 8, top + 8, 12, 4, '#65a30d'); ell(ctx, x + 14, top + 20, 12, 4, '#65a30d');
  }
  const shootTop = mut.has('bamboo') ? 196 : 248;
  rect(ctx, 500, shootTop, 6, 320 - shootTop, '#84cc16');
  ell(ctx, 494, shootTop + 6, 10, 4, '#a3e635'); ell(ctx, 512, shootTop + 16, 10, 4, '#a3e635');
  // hanging festival lanterns; one loses its stripe
  const hang = [[210, 92, '#ff6b6b'], [282, 70, '#ffb020'], [354, 96, '#ff6b9d'], [420, 66, '#2dd4bf']];
  ctx.strokeStyle = 'rgba(20,12,40,0.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(160, 46);
  ctx.quadraticCurveTo(320, 108, 470, 40); ctx.stroke();
  hang.forEach(([x, y, color], i) => {
    lantern(ctx, x, y + 16, 17, color);
    if (!(i === 2 && mut.has('lantern-stripe'))) rect(ctx, x - 13, y + 12, 26, 7, '#fff7e0');
  });
  // garden ground and pond
  rect(ctx, 0, 300, W, 120, '#2c4a33');
  ell(ctx, 280, 392, 286, 52, '#155e75');
  ell(ctx, 280, 388, 262, 44, '#0e7490');
  const ripple = rng(71);
  ctx.strokeStyle = 'rgba(165,243,252,0.5)'; ctx.lineWidth = 2.2;
  for (let i = 0; i < 16; i++) {
    const x = 40 + ripple() * 480, y = 360 + ripple() * 48;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 14, y - 4, x + 28, y); ctx.stroke();
  }
  if (!mut.has('moon-ripple')) {
    ell(ctx, 96, 392, 26, 6, 'rgba(247,231,180,0.75)');
    ell(ctx, 96, 404, 17, 4, 'rgba(247,231,180,0.5)');
  }
  // arched bridge; its lantern changes colour in the copy
  ctx.strokeStyle = '#b3232a'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(176, 344);
  ctx.quadraticCurveTo(280, 286, 384, 344); ctx.stroke();
  ctx.strokeStyle = '#8a1c22'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(176, 322);
  ctx.quadraticCurveTo(280, 264, 384, 322); ctx.stroke();
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    const x = (1 - t) * (1 - t) * 176 + 2 * (1 - t) * t * 280 + t * t * 384;
    const yDeck = (1 - t) * (1 - t) * 344 + 2 * (1 - t) * t * 286 + t * t * 344;
    const yRail = (1 - t) * (1 - t) * 322 + 2 * (1 - t) * t * 264 + t * t * 322;
    line(ctx, x, yRail, x, yDeck, '#8a1c22', 4);
    circ(ctx, x, yRail - 3, 4.4, '#facc15');
  }
  line(ctx, 280, 258, 280, 272, '#222', 2);
  lantern(ctx, 280, 288, 13, mut.has('bridge-lantern') ? '#2dd4bf' : '#ffb020');
  // stone lantern; it goes dark in the copy
  rect(ctx, 462, 330, 12, 34, '#94a3b8');
  rrect(ctx, 450, 304, 36, 28, 4, '#a8b6c4');
  rect(ctx, 459, 311, 18, 15, mut.has('stone-lantern') ? '#3c4654' : '#ffd98a');
  tri(ctx, 444, 306, 492, 306, 468, 286, '#64748b');
  circ(ctx, 468, 282, 5, '#94a3b8');
  // koi: one turns white, another is missing
  const koi = (x, y, color, flip) => {
    ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
    ell(ctx, 0, 0, 20, 8, color);
    tri(ctx, -18, 0, -30, -8, -30, 8, color);
    circ(ctx, 6, -2, 4.4, 'rgba(255,255,255,0.75)');
    circ(ctx, 14, -2, 2, '#1c1c28');
    ctx.restore();
  };
  koi(300, 376, mut.has('koi-white') ? '#f8fafc' : '#fb923c', false);
  koi(408, 398, '#f8fafc', true);
  if (!mut.has('koi-missing')) koi(196, 402, '#e2483d', false);
  koi(470, 376, '#facc15', true);
  // lily pads and a frog that dives away in the copy
  const lily = (x, y, r) => {
    ctx.fillStyle = '#3f9e4d';
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.arc(x, y, r, 0.5, Math.PI * 2 - 0.5); ctx.closePath(); ctx.fill();
  };
  lily(150, 378, 21); lily(352, 404, 17); lily(96, 410, 15);
  circ(ctx, 352, 398, 6, '#f9a8d4'); circ(ctx, 352, 398, 3, '#facc15');
  if (!mut.has('frog')) {
    ell(ctx, 150, 370, 12, 9, '#65a30d');
    circ(ctx, 143, 361, 5, '#84cc16'); circ(ctx, 157, 361, 5, '#84cc16');
    circ(ctx, 143, 360, 2.2, '#1c1c28'); circ(ctx, 157, 360, 2.2, '#1c1c28');
  }
  // turtle on a rock; it slips into the pond in the copy
  ell(ctx, 62, 348, 34, 15, '#64748b');
  if (!mut.has('turtle')) {
    ell(ctx, 62, 336, 19, 11, '#4d7c0f');
    ell(ctx, 62, 333, 13, 8, '#65a30d');
    circ(ctx, 84, 336, 7, '#84cc16');
    circ(ctx, 86, 334, 1.8, '#1c1c28');
  }
  // fireflies; a whole cluster is missing in the copy
  const ff = rng(83);
  for (let i = 0; i < 12; i++) circ(ctx, 180 + ff() * 220, 190 + ff() * 90, 2.4, 'rgba(190,242,100,0.9)');
  if (!mut.has('fireflies')) {
    const ff2 = rng(97);
    for (let i = 0; i < 7; i++) circ(ctx, 36 + ff2() * 90, 250 + ff2() * 60, 2.6, 'rgba(190,242,100,0.95)');
  }
}

export const SCENES = [
  {
    name: '1 · The Night Market', time: 100, draw: drawNightMarket,
    blurb: 'Lanterns, pickles and one very smug cat.',
    diffs: [
      { id: 'moon', x: 492, y: 52, r: 30, label: 'the moon lost a bite' },
      { id: 'lantern-color', x: 156, y: 73, r: 20, label: 'a teal lantern turned magenta' },
      { id: 'window', x: 71, y: 167, r: 18, label: 'a lit window went dark' },
      { id: 'awning', x: 280, y: 202, r: 36, label: 'the noodle awning turned blue' },
      { id: 'sign-star', x: 66, y: 236, r: 17, label: 'the pickle sign lost its star' },
      { id: 'jar', x: 89, y: 306, r: 20, label: 'a pickle jar vanished' },
      { id: 'hat', x: 352, y: 312, r: 22, label: 'a yellow hat turned purple' },
      { id: 'cat-bow', x: 460, y: 340, r: 22, label: "the cat's bow changed colour" },
    ],
  },
  {
    name: '2 · Harbor at Dawn', time: 100, draw: drawHarbor,
    blurb: 'Boats, gulls and a lighthouse with a secret.',
    diffs: [
      { id: 'cloud', x: 120, y: 64, r: 34, label: 'a whole cloud drifted away' },
      { id: 'gull', x: 252, y: 66, r: 20, label: 'one gull flew off' },
      { id: 'lighthouse', x: 492, y: 157, r: 24, label: 'a lighthouse stripe turned teal' },
      { id: 'sail', x: 196, y: 248, r: 34, label: 'a cream sail turned orange' },
      { id: 'flag', x: 352, y: 214, r: 20, label: "the little boat lost its flag" },
      { id: 'fish-sign', x: 52, y: 283, r: 26, label: 'the fish on the sign turned around' },
      { id: 'buoy', x: 90, y: 340, r: 22, label: 'the buoy was repainted yellow' },
      { id: 'barrel', x: 371, y: 359, r: 22, label: 'a barrel rolled away' },
      { id: 'hut-window', x: 471, y: 325, r: 18, label: 'the hut window went dark' },
    ],
  },
  {
    name: '3 · The Forest Camp', time: 110, draw: drawForestCamp,
    blurb: 'An owl is watching. So is something else.',
    diffs: [
      { id: 'moon', x: 502, y: 48, r: 26, label: 'the moon lost a bite' },
      { id: 'owl', x: 104, y: 98, r: 24, label: 'the owl closed its eyes' },
      { id: 'lantern-out', x: 452, y: 234, r: 24, label: 'the hanging lantern went out' },
      { id: 'tent-patch', x: 141, y: 319, r: 20, label: 'the tent patch turned blue' },
      { id: 'backpack', x: 255, y: 357, r: 26, label: 'the backpack turned purple' },
      { id: 'flame', x: 372, y: 342, r: 30, label: 'the campfire flames turned blue' },
      { id: 'mug', x: 443, y: 339, r: 18, label: 'the mug turned green' },
      { id: 'signpost', x: 506, y: 300, r: 28, label: 'the lake sign points the other way' },
      { id: 'mushroom', x: 418, y: 398, r: 18, label: 'a mushroom was picked' },
      { id: 'rabbit', x: 128, y: 380, r: 28, label: 'the rabbit hopped away' },
    ],
  },
  {
    name: '4 · The Tram Street', time: 115, draw: drawTramStreet,
    blurb: 'Rush hour, pigeons, and a tram that changed its mind.',
    diffs: [
      { id: 'lamp', x: 31, y: 186, r: 22, label: 'the street lamp switched on' },
      { id: 'curtains', x: 199, y: 116, r: 22, label: 'the curtains turned teal' },
      { id: 'clock', x: 280, y: 128, r: 30, label: 'the tower clock jumped ahead' },
      { id: 'window-plant', x: 363, y: 140, r: 22, label: 'the window plant vanished' },
      { id: 'pennant', x: 194, y: 182, r: 20, label: 'a pennant turned purple' },
      { id: 'poster', x: 48, y: 284, r: 28, label: 'the poster artwork changed' },
      { id: 'traffic', x: 505, y: 193, r: 26, label: 'the traffic light turned red' },
      { id: 'shop-awning', x: 497, y: 256, r: 32, label: 'the shop awning turned blue' },
      { id: 'tram-number', x: 280, y: 256, r: 24, label: 'the tram changed its route number' },
      { id: 'pigeon', x: 140, y: 398, r: 22, label: 'a pigeon flew off' },
      { id: 'basket', x: 513, y: 340, r: 22, label: 'the basket flowers turned blue' },
    ],
  },
  {
    name: '5 · The Lantern Garden', time: 125, draw: drawLanternGarden,
    blurb: 'The finale: koi, fireflies and twelve small lies.',
    diffs: [
      { id: 'pagoda-window', x: 118, y: 197, r: 22, label: 'a pagoda window went dark' },
      { id: 'lantern-stripe', x: 354, y: 112, r: 24, label: 'a lantern lost its white stripe' },
      { id: 'blossom', x: 512, y: 104, r: 30, label: 'a blossom cluster fell' },
      { id: 'bamboo', x: 503, y: 222, r: 26, label: 'a bamboo shoot grew taller' },
      { id: 'fireflies', x: 80, y: 280, r: 34, label: 'a cluster of fireflies scattered' },
      { id: 'bridge-lantern', x: 280, y: 288, r: 22, label: 'the bridge lantern turned teal' },
      { id: 'stone-lantern', x: 468, y: 318, r: 24, label: 'the stone lantern went dark' },
      { id: 'turtle', x: 66, y: 336, r: 26, label: 'the turtle slipped into the pond' },
      { id: 'frog', x: 150, y: 368, r: 22, label: 'the frog dived away' },
      { id: 'koi-white', x: 300, y: 376, r: 26, label: 'an orange koi turned white' },
      { id: 'koi-missing', x: 196, y: 402, r: 24, label: 'a red koi swam away' },
      { id: 'moon-ripple', x: 96, y: 396, r: 26, label: "the moon's reflection vanished" },
    ],
  },
];

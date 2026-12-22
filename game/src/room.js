// room.js — draws the whole study in one frame: window, painting, portrait,
// safe, clock, bookshelf, desk, door, cat, lamp and its four moths.
// Everything is vector shapes on canvas; there are no image files.
// Counts the player must read off the room (the final keypad code):
//   4 moths at the lamp, 2 eyes in the portrait,
//   6 red book spines, 3 keys on the hook  ->  4 2 6 3
// Counts inside the painting (the safe dials):
//   3 moons, 8 wave crests, 5 stars        ->  3 8 5

import { ITEMS } from './clues.js';

export const W = 1280, H = 720;
export const HINT_BTN = { x: 1122, y: 9, w: 142, h: 38 };

export const HOTSPOTS = [
  { id: 'window',   label: 'Arched window',        x: 48,   y: 96,  w: 164, h: 304 },
  { id: 'teapot',   label: 'Copper teapot',        x: 92,   y: 386, w: 104, h: 76 },
  { id: 'drawer',   label: 'Desk drawer — padlock', x: 212, y: 474, w: 148, h: 78 },
  { id: 'painting', label: 'Painting: moons, waves, stars', x: 322, y: 84, w: 266, h: 188 },
  { id: 'safe',     label: 'Wall safe — three dials', x: 408, y: 306, w: 144, h: 146 },
  { id: 'portrait', label: 'Portrait of the apothecary', x: 622, y: 84, w: 120, h: 174 },
  { id: 'vent',     label: 'Vent grate',           x: 636,  y: 330, w: 106, h: 90 },
  { id: 'clock',    label: 'Grandfather clock',    x: 766,  y: 76,  w: 118, h: 536 },
  { id: 'books',    label: 'Bookshelf',            x: 902,  y: 92,  w: 150, h: 360 },
  { id: 'keys',     label: 'Keys on a hook',       x: 1056, y: 292, w: 38,  h: 110 },
  { id: 'door',     label: 'Study door — keypad lock', x: 1096, y: 84, w: 156, h: 528 },
  { id: 'cat',      label: 'Miso the cat',         x: 520,  y: 552, w: 150, h: 66 },
  { id: 'lamp',     label: 'Hanging lamp',         x: 560,  y: 56,  w: 104, h: 104 },
  { id: 'plant',    label: 'Fern',                 x: 426,  y: 470, w: 64,  h: 142 },
];

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}

function text(ctx, str, x, y, size, color, align = 'left', weight = 'normal', font = 'Georgia, serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export { text, grad };

function drawWallsAndFloor(ctx) {
  ctx.fillStyle = grad(ctx, 0, 56, 0, 520, [[0, '#1d3a42'], [0.7, '#173038'], [1, '#12262d']]);
  ctx.fillRect(0, 56, W, 464);
  // wallpaper diamonds
  ctx.strokeStyle = 'rgba(214,178,106,0.10)';
  ctx.lineWidth = 1;
  for (let x = -40; x < W + 40; x += 56) {
    for (let y = 70; y < 470; y += 56) {
      ctx.beginPath();
      ctx.moveTo(x, y + 14); ctx.lineTo(x + 14, y); ctx.lineTo(x + 28, y + 14); ctx.lineTo(x + 14, y + 28);
      ctx.closePath(); ctx.stroke();
    }
  }
  // wainscot
  ctx.fillStyle = '#241a12';
  ctx.fillRect(0, 452, W, 68);
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(0, 452, W, 6);
  for (let x = 24; x < W; x += 128) {
    ctx.strokeStyle = 'rgba(0,0,0,0.55)';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, 466, 104, 42);
  }
  // floor boards in perspective
  ctx.fillStyle = grad(ctx, 0, 520, 0, 634, [[0, '#4a3420'], [1, '#2e1f12']]);
  ctx.fillRect(0, 520, W, 114);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 16; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 80, 520);
    ctx.lineTo(i * 80 + (i - 8) * 26, 634);
    ctx.stroke();
  }
  for (const y of [544, 574, 606]) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  // rug
  ctx.fillStyle = '#5d2430';
  ctx.beginPath();
  ctx.moveTo(392, 548); ctx.lineTo(892, 548); ctx.lineTo(952, 628); ctx.lineTo(332, 628);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(201,164,92,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(424, 560); ctx.lineTo(862, 560); ctx.lineTo(908, 618); ctx.lineTo(378, 618);
  ctx.closePath(); ctx.stroke();
  for (let x = 470; x <= 820; x += 70) {
    ctx.save();
    ctx.translate(x, 589); ctx.rotate(Math.PI / 4);
    ctx.strokeRect(-11, -11, 22, 22);
    ctx.restore();
  }
}

function drawWindow(ctx, t) {
  const x = 48, y = 96, w = 164, h = 304;
  ctx.fillStyle = '#2b1d10';
  rr(ctx, x - 8, y - 8, w + 16, h + 16, 70); ctx.fill();
  const sky = grad(ctx, 0, y, 0, y + h, [[0, '#0d2138'], [0.65, '#16324a'], [1, '#274b5e']]);
  ctx.save();
  rr(ctx, x, y, w, h, 62); ctx.clip();
  ctx.fillStyle = sky; ctx.fillRect(x, y, w, h);
  // stars (window stars are scenery, not the painting's five)
  ctx.fillStyle = 'rgba(255,244,214,0.85)';
  const stars = [[70,130],[104,112],[150,140],[188,118],[84,196],[196,206],[128,168],[66,262],[198,282]];
  for (const [sx, sy] of stars) { ctx.beginPath(); ctx.arc(sx, sy, 1.8, 0, 7); ctx.fill(); }
  // moon
  const glow = ctx.createRadialGradient(158, 158, 8, 158, 158, 74);
  glow.addColorStop(0, 'rgba(255,238,190,0.55)');
  glow.addColorStop(1, 'rgba(255,238,190,0)');
  ctx.fillStyle = glow; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#f7e7bb';
  ctx.beginPath(); ctx.arc(158, 158, 27, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8d29c';
  ctx.beginPath(); ctx.arc(148, 150, 5, 0, 7); ctx.arc(166, 168, 4, 0, 7); ctx.fill();
  // rooftops
  ctx.fillStyle = '#0a1826';
  ctx.beginPath();
  ctx.moveTo(x, 400); ctx.lineTo(x, 344); ctx.lineTo(96, 318); ctx.lineTo(140, 344);
  ctx.lineTo(140, 330); ctx.lineTo(176, 306); ctx.lineTo(212, 330); ctx.lineTo(212, 400);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(104, 356, 9, 12); ctx.fillRect(178, 344, 9, 12);
  // moonlight shaft
  ctx.fillStyle = 'rgba(190,220,255,0.07)';
  ctx.beginPath();
  ctx.moveTo(70, 400); ctx.lineTo(200, 400); ctx.lineTo(430, 634); ctx.lineTo(180, 634);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  // muntins + sill + curtains
  ctx.strokeStyle = '#2b1d10'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 6); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + 150); ctx.lineTo(x + w, y + 150); ctx.stroke();
  ctx.fillStyle = '#3a2a1a'; ctx.fillRect(x - 14, y + h + 6, w + 28, 12);
  ctx.fillStyle = '#6e2b3a';
  for (const side of [0, 1]) {
    const cx = side ? x + w - 26 : x;
    ctx.beginPath();
    ctx.moveTo(cx, y - 4);
    ctx.quadraticCurveTo(cx + (side ? -16 : 42), y + 150, cx + (side ? 4 : 22), y + 268);
    ctx.lineTo(cx + (side ? 26 : 0), y + 268);
    ctx.closePath(); ctx.fill();
  }
  // fern on the sill
  ctx.fillStyle = '#8a4b2a';
  ctx.beginPath(); ctx.moveTo(96, 442); ctx.lineTo(140, 442); ctx.lineTo(132, 470); ctx.lineTo(104, 470);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3f7d4e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(118, 444);
    ctx.quadraticCurveTo(118 + i * 13, 414 - Math.abs(i) * 3, 118 + i * 20, 428 + Math.abs(i) * 6);
    ctx.stroke();
  }
}

export function drawPaintingArt(ctx, x, y, w, h) {
  // The clue painting: exactly 3 moons, 8 wave crests, 5 stars.
  ctx.save();
  rr(ctx, x, y, w, h, 4); ctx.clip();
  ctx.fillStyle = grad(ctx, 0, y, 0, y + h, [[0, '#10283e'], [0.55, '#173d52'], [1, '#0e2c3a']]);
  ctx.fillRect(x, y, w, h);
  // 5 stars
  ctx.fillStyle = '#ffe9b0';
  const starAt = (sx, sy, r) => {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const rad = i % 2 ? r * 0.45 : r;
      const px = sx + Math.cos(a) * rad, py = sy + Math.sin(a) * rad;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  };
  const u = w / 266, v = h / 188;
  for (const [sx, sy] of [[36, 30], [96, 18], [160, 34], [216, 20], [244, 52]])
    starAt(x + sx * u, y + sy * v, 8 * u);
  // 3 crescent moons
  for (const mx of [58, 133, 208]) {
    ctx.fillStyle = '#f7e7bb';
    ctx.beginPath(); ctx.arc(x + mx * u, y + 62 * v, 21 * u, 0, 7); ctx.fill();
    ctx.fillStyle = '#14334a';
    ctx.beginPath(); ctx.arc(x + (mx + 11) * u, y + 55 * v, 18 * u, 0, 7); ctx.fill();
  }
  // sea + 8 wave crests (two rows of four)
  ctx.fillStyle = '#123f4e';
  ctx.fillRect(x, y + 104 * v, w, h - 104 * v);
  ctx.strokeStyle = '#bfe6dd'; ctx.lineWidth = Math.max(2, 4 * u); ctx.lineCap = 'round';
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 4; i++) {
      const cx = x + (40 + i * 62 + row * 28) * u;
      const cy = y + (128 + row * 34) * v;
      ctx.beginPath();
      ctx.arc(cx, cy, 20 * u, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 16 * u, cy + 3 * v, 9 * u, Math.PI * 1.1, Math.PI * 1.95);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawPainting(ctx) {
  ctx.fillStyle = '#8a6a2f';
  rr(ctx, 314, 76, 282, 204, 8); ctx.fill();
  ctx.fillStyle = '#5e4718';
  rr(ctx, 322, 84, 266, 188, 5); ctx.fill();
  drawPaintingArt(ctx, 330, 92, 250, 172);
  // brass plaque: the ordering is part of the clue, in plain sight
  ctx.fillStyle = '#c9a45c';
  rr(ctx, 372, 284, 166, 20, 4); ctx.fill();
  text(ctx, 'MOONS · WAVES · STARS', 455, 295, 13, '#3a2a10', 'center', 'bold');
}

function drawPortrait(ctx, s) {
  ctx.fillStyle = '#8a6a2f';
  rr(ctx, 614, 76, 136, 190, 60); ctx.fill();
  ctx.save();
  rr(ctx, 622, 84, 120, 174, 54); ctx.clip();
  ctx.fillStyle = grad(ctx, 0, 84, 0, 258, [[0, '#3d2c3a'], [1, '#241a26']]);
  ctx.fillRect(622, 84, 120, 174);
  // shoulders / dress
  ctx.fillStyle = '#274b4a';
  ctx.beginPath();
  ctx.moveTo(634, 258); ctx.quadraticCurveTo(640, 206, 682, 200);
  ctx.quadraticCurveTo(724, 206, 730, 258); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c9a45c';
  ctx.beginPath(); ctx.arc(682, 224, 6, 0, 7); ctx.fill();
  // hair
  ctx.fillStyle = '#2a1a12';
  ctx.beginPath(); ctx.ellipse(682, 148, 40, 56, 0, 0, 7); ctx.fill();
  // face
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath(); ctx.ellipse(682, 150, 27, 36, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#2a1a12';
  ctx.beginPath(); ctx.ellipse(682, 118, 29, 16, 0, Math.PI, 0); ctx.fill();
  // the two amber eyes — countable, and they watch the lamp;
  // they catch the light once the safe is open
  if (s.safeOpen) {
    const halo = ctx.createRadialGradient(682, 148, 2, 682, 148, 34);
    halo.addColorStop(0, 'rgba(255,190,90,0.5)');
    halo.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(648, 114, 68, 68);
  }
  for (const ex of [671, 693]) {
    ctx.fillStyle = '#fff6e0';
    ctx.beginPath(); ctx.ellipse(ex, 148, 6.5, 4.2, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#b06a12';
    ctx.beginPath(); ctx.arc(ex - 1.5, 148, 3.2, 0, 7); ctx.fill();
    ctx.fillStyle = '#160d06';
    ctx.beginPath(); ctx.arc(ex - 1.5, 148, 1.6, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(664, 138); ctx.quadraticCurveTo(671, 134, 678, 138); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(686, 138); ctx.quadraticCurveTo(693, 134, 700, 138); ctx.stroke();
  ctx.strokeStyle = '#a34a4a';
  ctx.beginPath(); ctx.moveTo(674, 172); ctx.quadraticCurveTo(682, 176, 690, 172); ctx.stroke();
  ctx.restore();
}

function drawSafe(ctx, s) {
  const x = 408, y = 306, w = 144, h = 146;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  rr(ctx, x + 6, y + 10, w, h, 10); ctx.fill();
  ctx.fillStyle = grad(ctx, x, y, x + w, y + h, [[0, '#3d4a4a'], [1, '#232f30']]);
  rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 3; ctx.stroke();
  if (s.safeOpen) {
    ctx.fillStyle = '#0d1512';
    rr(ctx, x + 16, y + 16, w - 32, h - 32, 8); ctx.fill();
    if (!s.ironKey) drawKeyIcon(ctx, x + w / 2, y + h / 2, 1.5, '#d8b25e');
    else text(ctx, 'empty', x + w / 2, y + h / 2, 18, '#5e7a72', 'center', 'italic');
    // door swung open to the left
    ctx.fillStyle = '#2c3a3a';
    ctx.beginPath();
    ctx.moveTo(x + 4, y + 8); ctx.lineTo(x - 44, y + 30); ctx.lineTo(x - 44, y + h - 18); ctx.lineTo(x + 4, y + h - 8);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, 'SAFE OPEN ✓', x + w / 2, y + h + 18, 15, '#9fd8a8', 'center', 'bold');
  } else {
    // three dials showing the current combination attempt
    for (let i = 0; i < 3; i++) {
      const cx = x + 34 + i * 38, cy = y + 62;
      ctx.fillStyle = '#141e1e';
      ctx.beginPath(); ctx.arc(cx, cy, 17, 0, 7); ctx.fill();
      ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 3; ctx.stroke();
      for (let k = 0; k < 10; k++) {
        const a = k / 10 * Math.PI * 2;
        ctx.strokeStyle = 'rgba(201,164,92,0.6)'; ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 13, cy + Math.sin(a) * 13);
        ctx.lineTo(cx + Math.cos(a) * 16, cy + Math.sin(a) * 16);
        ctx.stroke();
      }
      text(ctx, String(s.dials[i]), cx, cy + 1, 20, '#ffe9b0', 'center', 'bold');
    }
    text(ctx, 'WALL SAFE', x + w / 2, y + 24, 16, '#e8d9ae', 'center', 'bold');
    // handle wheel
    ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x + w / 2, y + 112, 15, 0, 7); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + w / 2 - 15, y + 112); ctx.lineTo(x + w / 2 + 15, y + 112);
    ctx.moveTo(x + w / 2, y + 97); ctx.lineTo(x + w / 2, y + 127);
    ctx.stroke();
  }
}

function drawVent(ctx, s) {
  const x = 636, y = 330, w = 106, h = 90;
  ctx.fillStyle = '#10181a';
  rr(ctx, x, y, w, h, 6); ctx.fill();
  if (s.ventOpen) {
    if (!s.crank && !s.clockWound) drawCrankIcon(ctx, x + w / 2, y + h / 2, 1.1);
    else text(ctx, 'vent — empty', x + w / 2, y + h / 2, 15, '#5e7a72', 'center', 'italic');
    // grate leaning against the wall below
    ctx.save();
    ctx.translate(x + 16, y + h + 34); ctx.rotate(-0.16);
    ctx.fillStyle = '#33413f'; rr(ctx, -8, -30, w, 44, 5); ctx.fill();
    ctx.fillStyle = '#141e1e';
    for (let i = 0; i < 5; i++) ctx.fillRect(2, -22 + i * 9, w - 20, 4);
    ctx.restore();
  } else {
    ctx.fillStyle = '#33413f';
    rr(ctx, x, y, w, h, 6); ctx.fill();
    ctx.fillStyle = '#141e1e';
    for (let i = 0; i < 6; i++) rr(ctx, x + 10, y + 12 + i * 12, w - 20, 6, 3), ctx.fill();
    // four screws
    for (const [sx, sy] of [[x + 10, y + 10], [x + w - 10, y + 10], [x + 10, y + h - 10], [x + w - 10, y + h - 10]]) {
      ctx.fillStyle = '#c9a45c';
      ctx.beginPath(); ctx.arc(sx, sy, 5, 0, 7); ctx.fill();
      ctx.strokeStyle = '#5e4718'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(sx - 3.5, sy); ctx.lineTo(sx + 3.5, sy); ctx.stroke();
    }
  }
}

function drawClock(ctx, s, t) {
  const x = 766, y = 76, w = 118, h = 536;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  rr(ctx, x + 8, y + 12, w, h, 14); ctx.fill();
  ctx.fillStyle = grad(ctx, x, y, x + w, y, [[0, '#4a2f18'], [0.5, '#5e3d20'], [1, '#3a2412']]);
  rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2; ctx.stroke();
  // arched top + face, stopped (then wound) at 7:24
  ctx.fillStyle = '#f3e5c3';
  ctx.beginPath(); ctx.arc(x + w / 2, y + 74, 44, 0, 7); ctx.fill();
  ctx.strokeStyle = '#8a6a2f'; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = '#3a2a10';
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(x + w / 2 + Math.sin(a) * 36, y + 74 - Math.cos(a) * 36, i % 3 ? 2 : 3.4, 0, 7);
    ctx.fill();
  }
  const hourA = ((7 + 24 / 60) / 12) * Math.PI * 2;
  const minA = (24 / 60) * Math.PI * 2;
  ctx.strokeStyle = '#241a0c'; ctx.lineCap = 'round';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 74);
  ctx.lineTo(x + w / 2 + Math.sin(hourA) * 24, y + 74 - Math.cos(hourA) * 24); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 74);
  ctx.lineTo(x + w / 2 + Math.sin(minA) * 36, y + 74 - Math.cos(minA) * 36); ctx.stroke();
  ctx.fillStyle = '#8a6a2f';
  ctx.beginPath(); ctx.arc(x + w / 2, y + 74, 5, 0, 7); ctx.fill();
  text(ctx, '7:24', x + w / 2, y + 140, 16, '#e8d9ae', 'center', 'bold');
  // glass door + pendulum
  ctx.fillStyle = 'rgba(10,16,18,0.72)';
  rr(ctx, x + 18, y + 162, w - 36, 300, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(201,164,92,0.7)'; ctx.lineWidth = 2; ctx.stroke();
  const swing = s.clockWound ? Math.sin(t * 2.4) * 0.17 : 0.06;
  const px = x + w / 2, py = y + 176;
  const bx = px + Math.sin(swing) * 195, by = py + Math.cos(swing) * 195;
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(bx, by); ctx.stroke();
  ctx.fillStyle = grad(ctx, bx - 24, by - 24, bx + 24, by + 24, [[0, '#e8c97a'], [1, '#9a742f']]);
  ctx.beginPath(); ctx.arc(bx, by, 24, 0, 7); ctx.fill();
  ctx.strokeStyle = '#5e4718'; ctx.lineWidth = 2; ctx.stroke();
  // weights
  for (const wx of [x + 34, x + w - 34]) {
    ctx.strokeStyle = 'rgba(201,164,92,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(wx, y + 176); ctx.lineTo(wx, y + 330); ctx.stroke();
    ctx.fillStyle = '#8a6a2f';
    rr(ctx, wx - 7, y + 330, 14, 44, 6); ctx.fill();
  }
  // crank hole / crank fitted
  if (s.clockWound) drawCrankIcon(ctx, x + w - 14, y + 486, 0.85);
  else {
    ctx.fillStyle = '#160d06';
    ctx.fillRect(x + w - 22, y + 478, 14, 14);
    ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2;
    ctx.strokeRect(x + w - 22, y + 478, 14, 14);
  }
  text(ctx, s.clockWound ? 'TICKING ✓' : 'STOPPED', x + w / 2, y + h - 18, 14,
       s.clockWound ? '#9fd8a8' : '#d89a8a', 'center', 'bold');
}

function drawBookshelf(ctx) {
  const x = 902, y = 92, w = 150, h = 360;
  ctx.fillStyle = '#2e1f12';
  rr(ctx, x - 6, y - 6, w + 12, h + 12, 8); ctx.fill();
  // Two shelves. Exactly six red spines (three per shelf), bright against
  // teal, brown and grey neighbours so they can be counted at a glance.
  const shelfRows = [
    ['#31565e', 'RED', '#6b4a2a', 'RED', '#4a4a52', 'RED', '#31565e', '#71563a', '#3d5a44'],
    ['#6b4a2a', '#31565e', 'RED', '#4a4a52', 'RED', '#3d5a44', 'RED', '#31565e', '#71563a'],
  ];
  shelfRows.forEach((row, r) => {
    const shelfY = y + 18 + r * 168;
    let bx = x + 10;
    row.forEach((color, i) => {
      const bw = 11 + ((i * 7 + r * 3) % 3);
      const bh = 118 + ((i * 11 + r * 5) % 22);
      ctx.fillStyle = color === 'RED' ? '#b03038' : color;
      rr(ctx, bx, shelfY + 138 - bh, bw, bh, 2); ctx.fill();
      ctx.fillStyle = color === 'RED' ? '#ffd98a' : 'rgba(232,217,174,0.55)';
      ctx.fillRect(bx + 2, shelfY + 138 - bh + 12, bw - 4, 3);
      ctx.fillRect(bx + 2, shelfY + 138 - bh + 22, bw - 4, 3);
      bx += bw + 2;
    });
    ctx.fillStyle = '#4a3420';
    ctx.fillRect(x + 4, shelfY + 138, w - 8, 10);
  });
  // jars and a candle on the bottom shelf
  ctx.fillStyle = '#7fae9d';
  rr(ctx, x + 18, y + 318, 26, 34, 6); ctx.fill();
  ctx.fillStyle = '#a8c8b8';
  rr(ctx, x + 52, y + 328, 20, 24, 5); ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(x + 108, y + 322, 12, 30);
  ctx.fillStyle = '#ffb84d';
  ctx.beginPath(); ctx.ellipse(x + 114, y + 314, 5, 9, 0, 0, 7); ctx.fill();
}

function drawKeysOnHook(ctx) {
  // Exactly three spare keys.
  ctx.fillStyle = '#c9a45c';
  ctx.beginPath(); ctx.arc(1075, 300, 6, 0, 7); ctx.fill();
  const hangs = [[1064, 0.12], [1075, 0], [1086, -0.12]];
  for (const [kx, tilt] of hangs) {
    ctx.save();
    ctx.translate(kx, 306); ctx.rotate(tilt);
    ctx.strokeStyle = '#d8b25e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 10, 8, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 18); ctx.lineTo(0, 62); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 48); ctx.lineTo(10, 48); ctx.moveTo(0, 60); ctx.lineTo(9, 60); ctx.stroke();
    ctx.restore();
  }
  
}

function drawDoor(ctx, s, t) {
  const x = 1096, y = 84, w = 156, h = 528;
  ctx.fillStyle = '#241a12';
  rr(ctx, x - 10, y - 10, w + 20, h + 10, 10); ctx.fill();
  if (s.escaped) {
    // dawn beyond the open door
    ctx.fillStyle = grad(ctx, 0, y, 0, y + h, [[0, '#ffe3a3'], [0.55, '#ffb877'], [1, '#e88a5e']]);
    rr(ctx, x, y, w, h, 6); ctx.fill();
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath(); ctx.arc(x + w / 2, y + 190, 42, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(90,50,40,0.8)';
    ctx.beginPath();
    ctx.moveTo(x, y + h); ctx.lineTo(x, y + 380); ctx.lineTo(x + 60, y + 330);
    ctx.lineTo(x + 104, y + 372); ctx.lineTo(x + w, y + 338); ctx.lineTo(x + w, y + h);
    ctx.closePath(); ctx.fill();
    // light spilling into the room
    ctx.fillStyle = 'rgba(255,205,130,0.20)';
    ctx.beginPath();
    ctx.moveTo(x, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x - 260, 634); ctx.lineTo(x - 420, 634);
    ctx.closePath(); ctx.fill();
    // door swung toward the viewer
    ctx.fillStyle = '#3d2a16';
    ctx.beginPath();
    ctx.moveTo(x + w, y); ctx.lineTo(x + w + 34, y + 40); ctx.lineTo(x + w + 34, y + h - 30); ctx.lineTo(x + w, y + h);
    ctx.closePath(); ctx.fill();
    return;
  }
  ctx.fillStyle = grad(ctx, x, y, x + w, y, [[0, '#4f3620'], [0.5, '#5e4226'], [1, '#412c18']]);
  rr(ctx, x, y, w, h, 6); ctx.fill();
  for (const py of [y + 26, y + 196, y + 366]) {
    ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 4;
    rr(ctx, x + 18, py, w - 36, 140, 6); ctx.stroke();
    ctx.strokeStyle = 'rgba(232,217,174,0.16)'; ctx.lineWidth = 2;
    rr(ctx, x + 24, py + 6, w - 48, 128, 5); ctx.stroke();
  }
  // keypad panel mounted on the door
  const kx = x + 78, ky = y + 216, kw = 62, kh = 96;
  ctx.fillStyle = '#141e22';
  rr(ctx, kx, ky, kw, kh, 8); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#0d2b1e';
  rr(ctx, kx + 8, ky + 8, kw - 16, 20, 3); ctx.fill();
  const shown = (s.keypadEntry + '••••').slice(0, 4);
  text(ctx, shown.split('').join(' '), kx + kw / 2, ky + 19, 15, '#7dffb0', 'center', 'bold', 'monospace');
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    ctx.fillStyle = '#2c3e44';
    rr(ctx, kx + 8 + c * 17, ky + 36 + r * 17, 13, 13, 3); ctx.fill();
    text(ctx, String(r * 3 + c + 1), kx + 14.5 + c * 17, ky + 43 + r * 17, 10, '#e8f2ee', 'center', 'bold');
  }
  // knob + keyhole
  ctx.fillStyle = '#c9a45c';
  ctx.beginPath(); ctx.arc(x + 34, y + 272, 11, 0, 7); ctx.fill();
  ctx.fillStyle = '#160d06';
  ctx.beginPath(); ctx.arc(x + 34, y + 300, 6, 0, 7); ctx.fill();
  ctx.fillRect(x + 31, y + 300, 6, 13);
  // three lock lamps above the keypad
  const locks = [s.drawerOpen, s.safeOpen, false];
  locks.forEach((open, i) => {
    ctx.fillStyle = open ? '#57d977' : '#e0524d';
    ctx.beginPath(); ctx.arc(x + 40 + i * 38, y + 188, 8, 0, 7); ctx.fill();
    ctx.strokeStyle = '#160d06'; ctx.lineWidth = 2; ctx.stroke();
  });
  text(ctx, 'KEYPAD LOCK', x + w / 2, y + 160, 15, '#e8d9ae', 'center', 'bold');
}

function drawDesk(ctx, s, t) {
  // desk body
  ctx.fillStyle = grad(ctx, 52, 452, 52, 612, [[0, '#5e4226'], [1, '#3a2814']]);
  rr(ctx, 52, 452, 320, 160, 8); ctx.fill();
  ctx.fillStyle = '#6e4f2c';
  rr(ctx, 44, 440, 336, 20, 6); ctx.fill();
  // left cupboard door
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 3;
  rr(ctx, 68, 478, 118, 116, 6); ctx.stroke();
  ctx.fillStyle = '#c9a45c';
  ctx.beginPath(); ctx.arc(172, 536, 6, 0, 7); ctx.fill();
  // drawer (lock 1)
  const dx = 212, dy = 474, dw = 148, dh = 78;
  if (s.drawerOpen) {
    ctx.fillStyle = '#160d06';
    rr(ctx, dx, dy, dw, dh, 6); ctx.fill();
    // drawer pulled toward the viewer
    ctx.fillStyle = '#7a5a34';
    ctx.beginPath();
    ctx.moveTo(dx, dy + dh); ctx.lineTo(dx + dw, dy + dh);
    ctx.lineTo(dx + dw + 22, dy + dh + 42); ctx.lineTo(dx - 22, dy + dh + 42);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a6a3e';
    rr(ctx, dx - 22, dy + dh + 42, dw + 44, 26, 5); ctx.fill();
    text(ctx, 'DRAWER OPEN ✓', dx + dw / 2, dy + 30, 15, '#9fd8a8', 'center', 'bold');
  } else {
    ctx.fillStyle = '#54391e';
    rr(ctx, dx, dy, dw, dh, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#c9a45c';
    rr(ctx, dx + dw / 2 - 26, dy + 12, 52, 10, 5); ctx.fill();
    drawPadlock(ctx, dx + dw / 2, dy + 50, 1);
  }
  // papers, ink, candle on the desktop
  ctx.save();
  ctx.translate(268, 428); ctx.rotate(-0.08);
  ctx.fillStyle = '#efe3c2'; ctx.fillRect(-34, -12, 68, 24);
  ctx.strokeStyle = 'rgba(90,70,40,0.6)'; ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-26, -5 + i * 6); ctx.lineTo(24, -5 + i * 6); ctx.stroke(); }
  ctx.restore();
  ctx.fillStyle = '#141e22';
  rr(ctx, 330, 420, 18, 20, 3); ctx.fill();
  drawCandle(ctx, 356, 440, t);
  drawTeapot(ctx, s);
  // chair back in front of the desk
  ctx.fillStyle = '#3a2814';
  rr(ctx, 118, 512, 14, 110, 6); ctx.fill();
  rr(ctx, 196, 512, 14, 110, 6); ctx.fill();
  rr(ctx, 112, 500, 104, 22, 9); ctx.fill();
  rr(ctx, 112, 548, 104, 16, 8); ctx.fill();
}

function drawCandle(ctx, x, baseY, t) {
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(x - 7, baseY - 34, 14, 34);
  ctx.fillStyle = '#c9a45c';
  ctx.beginPath(); ctx.ellipse(x, baseY + 2, 14, 4, 0, 0, 7); ctx.fill();
  const flick = Math.sin(t * 9 + x) * 1.6;
  const glow = ctx.createRadialGradient(x, baseY - 44, 2, x, baseY - 44, 46);
  glow.addColorStop(0, 'rgba(255,190,90,0.4)');
  glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 46, baseY - 90, 92, 92);
  ctx.fillStyle = '#ffb84d';
  ctx.beginPath(); ctx.ellipse(x + flick, baseY - 44, 5.5, 10, flick * 0.04, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff0c0';
  ctx.beginPath(); ctx.ellipse(x + flick, baseY - 41, 2.6, 5.5, 0, 0, 7); ctx.fill();
}

function drawTeapot(ctx, s) {
  const x = 144, y = 440;
  ctx.fillStyle = grad(ctx, x - 44, y - 54, x + 44, y, [[0, '#c97e4a'], [0.55, '#a85f30'], [1, '#7e4520']]);
  ctx.beginPath(); ctx.ellipse(x, y - 24, 46, 30, 0, 0, 7); ctx.fill();
  // spout + handle
  ctx.strokeStyle = '#a85f30'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 38, y - 34); ctx.quadraticCurveTo(x + 66, y - 46, x + 70, y - 66); ctx.stroke();
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(x - 48, y - 30, 17, Math.PI * 0.5, Math.PI * 1.55); ctx.stroke();
  // lid (ajar once the key is found)
  ctx.save();
  ctx.translate(x - 4, y - 52);
  ctx.rotate(s.tinyKey ? -0.5 : 0);
  ctx.fillStyle = '#8a5028';
  ctx.beginPath(); ctx.ellipse(0, 0, 24, 9, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#5e3418';
  ctx.beginPath(); ctx.arc(0, -10, 6, 0, 7); ctx.fill();
  ctx.restore();
  if (!s.tinyKey) {
    // a glint of brass inside, easy to miss, fair to find
    ctx.fillStyle = '#ffe9b0';
    ctx.beginPath(); ctx.arc(x + 8, y - 54, 3.5, 0, 7); ctx.fill();
  }
  // steam curls
  ctx.strokeStyle = 'rgba(220,240,240,0.5)'; ctx.lineWidth = 3;
  for (const off of [-14, 10]) {
    ctx.beginPath();
    ctx.moveTo(x + off, y - 66);
    ctx.bezierCurveTo(x + off - 8, y - 84, x + off + 10, y - 96, x + off, y - 114);
    ctx.stroke();
  }
}

export function drawPadlock(ctx, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy); ctx.scale(scale, scale);
  ctx.strokeStyle = '#d8d8dc'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(0, -8, 10, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = grad(ctx, -15, -8, 15, 20, [[0, '#e8c97a'], [1, '#9a742f']]);
  rr(ctx, -15, -8, 30, 28, 5); ctx.fill();
  ctx.fillStyle = '#241a0c';
  ctx.beginPath(); ctx.arc(0, 3, 4, 0, 7); ctx.fill();
  ctx.fillRect(-2, 3, 4, 8);
  ctx.restore();
}

export function drawKeyIcon(ctx, cx, cy, scale = 1, color = '#e8c97a') {
  ctx.save();
  ctx.translate(cx, cy); ctx.rotate(-0.5); ctx.scale(scale, scale);
  ctx.strokeStyle = color; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(-16, 0, 10, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(26, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(16, 10); ctx.moveTo(25, 0); ctx.lineTo(25, 12); ctx.stroke();
  ctx.restore();
}

export function drawCrankIcon(ctx, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy); ctx.scale(scale, scale);
  ctx.strokeStyle = '#d8b25e'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-18, 10); ctx.lineTo(4, 10); ctx.lineTo(4, -14); ctx.lineTo(20, -14); ctx.stroke();
  ctx.fillStyle = '#7a4a26';
  rr(ctx, 14, -14, 13, 30, 6); ctx.fill();
  ctx.fillStyle = '#c9a45c';
  ctx.fillRect(-26, 2, 15, 15);
  ctx.fillStyle = '#241a0c';
  ctx.fillRect(-22, 6, 7, 7);
  ctx.restore();
}

function drawScrewdriverIcon(ctx, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy); ctx.rotate(-0.6); ctx.scale(scale, scale);
  ctx.fillStyle = '#b03038';
  rr(ctx, -26, -8, 30, 16, 7); ctx.fill();
  ctx.fillStyle = '#d8d8dc';
  ctx.fillRect(4, -3, 26, 6);
  ctx.beginPath(); ctx.moveTo(30, -3); ctx.lineTo(38, 0); ctx.lineTo(30, 3); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawNoteIcon(ctx, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy); ctx.rotate(-0.08); ctx.scale(scale, scale);
  ctx.fillStyle = '#efe3c2';
  rr(ctx, -16, -20, 32, 40, 2); ctx.fill();
  ctx.strokeStyle = 'rgba(90,70,40,0.75)'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(-10, -10 + i * 8); ctx.lineTo(10 - (i % 2) * 6, -10 + i * 8); ctx.stroke();
  }
  ctx.restore();
}

function drawCat(ctx, t) {
  const x = 595, y = 592;
  const breathe = Math.sin(t * 1.6) * 1.6;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(x, y + 22, 78, 12, 0, 0, 7); ctx.fill();
  // curled body
  ctx.fillStyle = '#c97e3f';
  ctx.beginPath(); ctx.ellipse(x, y + breathe * 0.3, 66, 27 + breathe, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(120,64,24,0.65)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (const off of [-38, -14, 12, 36]) {
    ctx.beginPath();
    ctx.moveTo(x + off, y - 22 + breathe * 0.3);
    ctx.quadraticCurveTo(x + off + 6, y, x + off, y + 16);
    ctx.stroke();
  }
  // head resting on paws
  ctx.fillStyle = '#d98e4a';
  ctx.beginPath(); ctx.arc(x - 56, y + 2, 24, 0, 7); ctx.fill();
  for (const ear of [-72, -42]) {
    ctx.beginPath();
    ctx.moveTo(x + ear, y - 14); ctx.lineTo(x + ear + 7, y - 32); ctx.lineTo(x + ear + 15, y - 13);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = '#7a4a26'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(x - 64, y, 5, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  ctx.beginPath(); ctx.arc(x - 46, y, 5, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  // tail curled around, tip twitching
  ctx.strokeStyle = '#c97e3f'; ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(x + 58, y + 10);
  ctx.quadraticCurveTo(x + 86, y + 26, x + 40, y + 28 + Math.sin(t * 2.2) * 2);
  ctx.stroke();
  text(ctx, 'z', x - 88, y - 34 + Math.sin(t * 1.6) * 3, 20, 'rgba(220,238,240,0.8)', 'center', 'italic');
  text(ctx, 'z', x - 102, y - 52 + Math.sin(t * 1.6 + 1) * 3, 15, 'rgba(220,238,240,0.55)', 'center', 'italic');
}

function drawLampAndMoths(ctx, t, s) {
  const x = 612, y = 118;
  ctx.strokeStyle = '#160d06'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, 56); ctx.lineTo(x, y - 34); ctx.stroke();
  const glow = ctx.createRadialGradient(x, y, 6, x, y, 190);
  glow.addColorStop(0, 'rgba(255,205,120,0.34)');
  glow.addColorStop(1, 'rgba(255,205,120,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 190, y - 130, 380, 320);
  // shade
  ctx.fillStyle = grad(ctx, x - 52, y - 40, x + 52, y + 6, [[0, '#8a5a2e'], [0.5, '#c98d4a'], [1, '#7a4c22']]);
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 40); ctx.lineTo(x + 16, y - 40);
  ctx.lineTo(x + 54, y + 4); ctx.lineTo(x - 54, y + 4);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe6b0';
  ctx.beginPath(); ctx.ellipse(x, y + 6, 54, 9, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath(); ctx.arc(x, y + 10, 11, 0, 7); ctx.fill();
  // exactly four moths, each on its own orbit; they quicken once the
  // clock ticks again, but the count never changes
  for (let i = 0; i < 4; i++) {
    const a = t * (s.clockWound ? 0.85 : 0.5) + i * 1.85;
    const rx = 88 + i * 8, ry = 36 + i * 5;
    const mx = x + Math.cos(a) * rx;
    const my = y + 16 + Math.sin(a) * ry;
    const flap = Math.sin(t * 16 + i * 2) * 0.55;
    ctx.save();
    ctx.translate(mx, my);
    ctx.fillStyle = 'rgba(240,222,180,0.92)';
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.rotate(side * (0.5 + flap));
      ctx.beginPath(); ctx.ellipse(side * 13, -4, 14, 7, side * 0.5, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(107,74,42,0.8)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#6b4a2a';
    ctx.beginPath(); ctx.ellipse(0, 0, 4.2, 9, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
}

function drawPlant(ctx) {
  const x = 458, y = 612;
  ctx.fillStyle = '#7e4520';
  ctx.beginPath();
  ctx.moveTo(x - 26, y - 52); ctx.lineTo(x + 26, y - 52); ctx.lineTo(x + 18, y); ctx.lineTo(x - 18, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#9a5a30';
  ctx.fillRect(x - 29, y - 62, 58, 12);
  ctx.strokeStyle = '#2f6b42'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = -4; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x, y - 58);
    ctx.quadraticCurveTo(x + i * 12, y - 116, x + i * 17, y - 88 - Math.abs(i) * -4);
    ctx.stroke();
  }
  ctx.fillStyle = '#3f8a54';
  for (let i = -4; i <= 4; i++) {
    ctx.beginPath();
    ctx.ellipse(x + i * 17, y - 92 + Math.abs(i) * 4, 9, 15, i * 0.28, 0, 7);
    ctx.fill();
  }
}

export function drawRoom(ctx, s, t, hoverId) {
  drawWallsAndFloor(ctx);
  drawWindow(ctx, t);
  drawPainting(ctx);
  drawPortrait(ctx, s);
  drawSafe(ctx, s);
  drawVent(ctx, s);
  drawBookshelf(ctx);
  drawKeysOnHook(ctx);
  drawDoor(ctx, s, t);
  drawClock(ctx, s, t);
  drawDesk(ctx, s, t);
  drawPlant(ctx);
  drawCat(ctx, t);
  drawLampAndMoths(ctx, t, s);
  // dust motes in the lamplight
  ctx.fillStyle = 'rgba(255,236,190,0.35)';
  for (let i = 0; i < 26; i++) {
    const px = (i * 197 + Math.sin(t * 0.4 + i) * 22 + 1280) % 1280;
    const py = 120 + ((i * 89 + t * 7) % 430);
    ctx.beginPath(); ctx.arc(px, py, 1.6, 0, 7); ctx.fill();
  }
  // hover highlight
  const hot = HOTSPOTS.find(h => h.id === hoverId);
  if (hot && !s.panel && s.started && !s.escaped) {
    ctx.strokeStyle = 'rgba(255,217,138,0.95)';
    ctx.lineWidth = 3;
    ctx.setLineDash([9, 6]);
    rr(ctx, hot.x - 4, hot.y - 4, hot.w + 8, hot.h + 8, 12);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // vignette
  const v = ctx.createRadialGradient(640, 350, 380, 640, 350, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 56, W, 578);
}

export function inventoryOf(s) {
  const items = [];
  if (s.tinyKey) items.push('tinyKey');
  if (s.screwdriver) items.push('screwdriver');
  if (s.crank || s.clockWound) items.push('crank');
  if (s.note) items.push('note');
  if (s.ironKey) items.push('ironKey');
  return items;
}

const ITEM_DRAW = {
  tinyKey: (ctx, x, y) => drawKeyIcon(ctx, x, y, 0.85, '#e8c97a'),
  screwdriver: (ctx, x, y) => drawScrewdriverIcon(ctx, x, y, 0.9),
  crank: (ctx, x, y) => drawCrankIcon(ctx, x, y, 0.9),
  note: (ctx, x, y) => drawNoteIcon(ctx, x, y, 0.85),
  ironKey: (ctx, x, y) => drawKeyIcon(ctx, x, y, 1.05, '#cfd6da'),
};

export function drawInventory(ctx, s, selectedItem) {
  ctx.fillStyle = grad(ctx, 0, 634, 0, 720, [[0, '#1a2c33'], [1, '#101d22']]);
  ctx.fillRect(0, 634, W, 86);
  ctx.fillStyle = '#c9a45c';
  ctx.fillRect(0, 634, W, 3);
  text(ctx, 'INVENTORY', 24, 656, 16, '#c9a45c', 'left', 'bold');
  const items = inventoryOf(s);
  for (let i = 0; i < 5; i++) {
    const x = 24 + i * 158, y = 668, w = 146, h = 44;
    const id = items[i];
    ctx.fillStyle = id ? '#243a42' : 'rgba(255,255,255,0.045)';
    rr(ctx, x, y, w, h, 8); ctx.fill();
    ctx.strokeStyle = id === selectedItem && id ? '#ffd98a' : 'rgba(201,164,92,0.4)';
    ctx.lineWidth = id === selectedItem && id ? 3 : 1.5;
    ctx.stroke();
    if (id) {
      // tools that have done their job are ticked, so a full bar never
      // reads as a pile of unresolved puzzles
      const used = (id === 'tinyKey' && s.drawerOpen) ||
                   (id === 'screwdriver' && s.ventOpen) ||
                   (id === 'crank' && s.clockWound);
      ctx.globalAlpha = used ? 0.55 : 1;
      ITEM_DRAW[id](ctx, x + 30, y + 22);
      text(ctx, ITEMS[id].name + (used ? ' ✓' : ''), x + 54, y + 22,
           ITEMS[id].name.length > 11 ? 13 : 15.5, '#f3e5c3', 'left', 'bold');
      ctx.globalAlpha = 1;
    } else {
      text(ctx, '— empty —', x + w / 2, y + 22, 14, '#5e7a72', 'center', 'italic');
    }
  }
  // right-hand note: what the selected item is, or how to play
  const rx = 838;
  if (selectedItem && items.includes(selectedItem)) {
    text(ctx, ITEMS[selectedItem].name, rx, 660, 19, '#ffd98a', 'left', 'bold');
    text(ctx, ITEMS[selectedItem].blurb, rx, 690, 16, '#cfe0da', 'left', 'italic');
  } else {
    text(ctx, 'Click the room to search it. Items are used', rx, 660, 16, '#cfe0da', 'left');
    text(ctx, 'where they belong — no dragging, no guessing.', rx, 686, 16, '#cfe0da', 'left');
  }
}

export function drawHud(ctx, s, objective, elapsed, hintReady) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, 56, [[0, '#16262d'], [1, '#0f1c21']]);
  ctx.fillRect(0, 0, W, 56);
  ctx.fillStyle = '#c9a45c';
  ctx.fillRect(0, 56, W, 3);
  text(ctx, 'MOTH & MOON', 24, 28, 25, '#ffd98a', 'left', 'bold');
  ctx.font = 'italic 19px Georgia, serif';
  const objSize = ctx.measureText(objective).width > 560 ? 16 : 19;
  text(ctx, objective, 588, 28, objSize, '#f3e5c3', 'center', 'italic');
  // lock chips
  const locks = [['Drawer', s.drawerOpen], ['Safe', s.safeOpen], ['Exit', s.escaped]];
  locks.forEach(([name, open], i) => {
    const x = 862 + i * 78;
    ctx.fillStyle = open ? 'rgba(87,217,119,0.18)' : 'rgba(224,82,77,0.16)';
    rr(ctx, x, 12, 70, 32, 8); ctx.fill();
    ctx.strokeStyle = open ? '#57d977' : '#e0524d';
    ctx.lineWidth = 1.5; ctx.stroke();
    text(ctx, `${open ? '✓' : '🔒'} ${name}`, x + 35, 29, 14.5, open ? '#9fd8a8' : '#f0b0aa', 'center', 'bold');
  });
  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const ss = String(Math.floor(elapsed % 60)).padStart(2, '0');
  text(ctx, `${mm}:${ss}`, 262, 28, 17, '#9db8b0', 'left', 'bold', 'monospace');
  if (hintReady && !s.escaped) {
    ctx.fillStyle = '#8a6a2f';
    rr(ctx, HINT_BTN.x, HINT_BTN.y, HINT_BTN.w, HINT_BTN.h, 9); ctx.fill();
    ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, '💡 HINT', HINT_BTN.x + HINT_BTN.w / 2, HINT_BTN.y + 20, 18, '#fff3cf', 'center', 'bold');
  }
}

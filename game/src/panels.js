// panels.js — close-up views that open over the room: the painting, the two
// notes, the safe dials, the door keypad, the clock, plus start and win cards.
// Each draw registers its buttons into the shared array main.js hit-tests.

import { rr, text, grad, drawPaintingArt, drawPadlock } from './room.js';
import { NOTE_ONE, NOTE_TWO, STORY } from './clues.js';

function dim(ctx) {
  ctx.fillStyle = 'rgba(6,12,14,0.62)';
  ctx.fillRect(0, 56, 1280, 578);
}

function card(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  rr(ctx, x + 8, y + 12, w, h, 16); ctx.fill();
  ctx.fillStyle = grad(ctx, x, y, x, y + h, [[0, '#22363e'], [1, '#16262d']]);
  rr(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 3; ctx.stroke();
  if (title) text(ctx, title, x + w / 2, y + 36, 27, '#ffd98a', 'center', 'bold');
}

function button(ctx, buttons, id, x, y, w, h, label, { fill = '#8a6a2f', size = 20 } = {}) {
  ctx.fillStyle = fill;
  rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, size, '#fff3cf', 'center', 'bold');
  buttons.push({ id, x, y, w, h });
}

function closeButton(ctx, buttons, x, y, w) {
  button(ctx, buttons, 'close', x + w - 118, y + 16, 100, 40, '✕ Close', { fill: '#33454d', size: 17 });
}

export function drawStartCard(ctx, buttons) {
  dim(ctx);
  const x = 290, y = 128, w = 700, h = 436;
  card(ctx, x, y, w, h, null);
  text(ctx, 'MOTH & MOON', x + w / 2, y + 62, 52, '#ffd98a', 'center', 'bold');
  text(ctx, "The Apothecary's Locked Study", x + w / 2, y + 106, 25, '#cfe0da', 'center', 'italic');
  STORY.forEach((line, i) =>
    text(ctx, line, x + w / 2, y + 158 + i * 30, 19, '#f3e5c3', 'center'));
  // the three locks, named up front
  const locks = ['🔒  Desk drawer', '🎛  Wall safe dials', '⌨  Door keypad'];
  locks.forEach((label, i) => {
    const lx = x + 58 + i * 202;
    ctx.fillStyle = 'rgba(255,217,138,0.10)';
    rr(ctx, lx, y + 262, 188, 48, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(201,164,92,0.6)'; ctx.lineWidth = 1.5; ctx.stroke();
    text(ctx, label, lx + 94, y + 287, 17, '#ffe9b0', 'center', 'bold');
  });
  button(ctx, buttons, 'begin', x + w / 2 - 130, y + 336, 260, 58, '▶  BEGIN', { size: 25 });
  text(ctx, 'Mouse to search · keyboard for the keypad · Esc closes a close-up',
       x + w / 2, y + 416, 15.5, '#9db8b0', 'center', 'italic');
}

export function drawWinCard(ctx, buttons, s, elapsed) {
  dim(ctx);
  const x = 238, y = 150, w = 620, h = 400;
  card(ctx, x, y, w, h, '🌅  YOU ARE OUT');
  text(ctx, 'Dawn over the rooftops, the cat still asleep,', x + w / 2, y + 104, 20, '#f3e5c3', 'center');
  text(ctx, 'and four moths settling on the lamp like punctuation.', x + w / 2, y + 134, 20, '#f3e5c3', 'center');
  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const ss = String(Math.floor(elapsed % 60)).padStart(2, '0');
  const stats = [
    ['Time', `${mm}:${ss}`],
    ['Clicks', String(s.clicks)],
    ['Hints used', String(s.hintsUsed)],
    ['Locks opened', '3 / 3'],
  ];
  stats.forEach(([k, v], i) => {
    const sx = x + 70 + (i % 2) * 260, sy = y + 196 + Math.floor(i / 2) * 72;
    ctx.fillStyle = 'rgba(255,217,138,0.10)';
    rr(ctx, sx, sy, 220, 56, 10); ctx.fill();
    text(ctx, k, sx + 18, sy + 29, 17, '#9db8b0', 'left');
    text(ctx, v, sx + 202, sy + 29, 22, '#ffd98a', 'right', 'bold');
  });
  button(ctx, buttons, 'again', x + w / 2 - 130, y + 322, 260, 54, '↻  PLAY AGAIN', { size: 21 });
}

function drawNote(ctx, buttons, title, lines) {
  dim(ctx);
  const x = 370, y = 150, w = 540, h = 380;
  ctx.save();
  ctx.translate(640, 340); ctx.rotate(-0.015); ctx.translate(-640, -340);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  rr(ctx, x + 8, y + 12, w, h, 6); ctx.fill();
  ctx.fillStyle = grad(ctx, x, y, x, y + h, [[0, '#f6ead0'], [1, '#e9d8ae']]);
  rr(ctx, x, y, w, h, 6); ctx.fill();
  ctx.strokeStyle = '#b89a5e'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, title, x + w / 2, y + 48, 24, '#6b4a2a', 'center', 'bold');
  lines.forEach((line, i) =>
    text(ctx, line, x + w / 2, y + 116 + i * 42, 24, '#3a2a18', 'center', 'italic'));
  ctx.restore();
  button(ctx, buttons, 'close', x + w / 2 - 90, y + h - 66, 180, 48, 'Put it away', { size: 18 });
}

export function drawPaintingPanel(ctx, buttons) {
  dim(ctx);
  const x = 300, y = 104, w = 680, h = 472;
  card(ctx, x, y, w, h, '“THREE TIDES” — up close');
  ctx.fillStyle = '#8a6a2f';
  rr(ctx, x + 60, y + 66, w - 120, 300, 8); ctx.fill();
  drawPaintingArt(ctx, x + 72, y + 78, w - 144, 276);
  text(ctx, 'The painter counted everything. So can you.',
       x + w / 2, y + 398, 20, '#f3e5c3', 'center', 'italic');
  closeButton(ctx, buttons, x, y, w);
  button(ctx, buttons, 'close', x + w / 2 - 90, y + h - 58, 180, 44, 'Step back', { size: 18 });
}

export function drawSafePanel(ctx, buttons, s) {
  dim(ctx);
  const x = 340, y = 120, w = 600, h = 440;
  card(ctx, x, y, w, h, 'WALL SAFE — three dials');
  text(ctx, 'Turn each dial. The painting knows the numbers.',
       x + w / 2, y + 78, 18.5, '#cfe0da', 'center', 'italic');
  const names = ['MOONS', 'WAVES', 'STARS'];
  for (let i = 0; i < 3; i++) {
    const cx = x + 140 + i * 160, cy = y + 216;
    text(ctx, names[i], cx, y + 104, 18, '#c9a45c', 'center', 'bold');
    button(ctx, buttons, `dial-up-${i}`, cx - 34, cy - 100, 68, 40, '▲', { fill: '#33454d', size: 20 });
    // dial face
    ctx.fillStyle = '#10181a';
    ctx.beginPath(); ctx.arc(cx, cy, 58, 0, 7); ctx.fill();
    ctx.strokeStyle = s.dialFocus === i ? '#ffd98a' : '#c9a45c';
    ctx.lineWidth = s.dialFocus === i ? 5 : 3; ctx.stroke();
    for (let k = 0; k < 10; k++) {
      const a = (k - s.dials[i]) / 10 * Math.PI * 2 - Math.PI / 2;
      const tx = cx + Math.cos(a) * 46, ty = cy + Math.sin(a) * 46;
      text(ctx, String(k), tx, ty, k === s.dials[i] ? 17 : 13,
           k === s.dials[i] ? '#ffd98a' : '#7d969e', 'center', 'bold', 'monospace');
    }
    text(ctx, String(s.dials[i]), cx, cy + 2, 46, '#ffe9b0', 'center', 'bold', 'monospace');
    button(ctx, buttons, `dial-down-${i}`, cx - 34, cy + 66, 68, 44, '▼', { fill: '#33454d', size: 20 });
  }
  button(ctx, buttons, 'safe-open', x + w / 2 - 120, y + h - 72, 240, 54, 'OPEN THE SAFE', { size: 21 });
  closeButton(ctx, buttons, x, y, w);
  text(ctx, '← → choose a dial · ↑ ↓ turn it', x + w / 2, y + h - 92, 15, '#9db8b0', 'center', 'italic');
}

export function drawKeypadPanel(ctx, buttons, s) {
  dim(ctx);
  const x = 380, y = 104, w = 520, h = 488;
  card(ctx, x, y, w, h, 'DOOR KEYPAD LOCK');
  // display
  ctx.fillStyle = '#0d2b1e';
  rr(ctx, x + 90, y + 68, w - 180, 62, 10); ctx.fill();
  ctx.strokeStyle = '#57d977'; ctx.lineWidth = 2; ctx.stroke();
  const shown = (s.keypadEntry + '••••').slice(0, 4);
  text(ctx, shown.split('').join('  '), x + w / 2, y + 101, 40, '#7dffb0', 'center', 'bold', 'monospace');
  text(ctx, s.ironKey ? 'Iron key in hand. Four numbers, counted from the room.'
                      : 'Four numbers — and the keyhole is still empty.',
       x + w / 2, y + 152, 17.5, '#cfe0da', 'center', 'italic');
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'DEL'];
  keys.forEach((k, i) => {
    const kx = x + 110 + (i % 3) * 104, ky = y + 178 + Math.floor(i / 3) * 62;
    button(ctx, buttons, `key-${k}`, kx, ky, 92, 52, k,
           { fill: k === 'C' || k === 'DEL' ? '#5e3436' : '#2c3e44', size: 24 });
  });
  button(ctx, buttons, 'keypad-enter', x + w / 2 - 130, y + h - 62, 260, 52, 'ENTER  ⏎', { size: 22 });
  closeButton(ctx, buttons, x, y, w);
}

export function drawClockPanel(ctx, buttons, s) {
  dim(ctx);
  const x = 360, y = 130, w = 560, h = 420;
  card(ctx, x, y, w, h, 'GRANDFATHER CLOCK — 7:24');
  if (!s.clockWound) {
    text(ctx, 'Stopped at 7:24 — the hour she locked up', x + w / 2, y + 110, 20, '#f3e5c3', 'center');
    text(ctx, 'and left. A square crank hole in its side.', x + w / 2, y + 142, 20, '#f3e5c3', 'center');
    if (s.crank) {
      button(ctx, buttons, 'wind-clock', x + w / 2 - 140, y + 196, 280, 58, '⚙  WIND THE CLOCK', { size: 21 });
      text(ctx, 'The crank from the vent fits perfectly.',
           x + w / 2, y + 286, 17, '#cfe0da', 'center', 'italic');
    } else {
      text(ctx, 'You need its crank handle first.', x + w / 2, y + 220, 19, '#f0b0aa', 'center', 'bold');
      text(ctx, 'Apothecaries hide tools where screws keep secrets.',
           x + w / 2, y + 262, 17, '#cfe0da', 'center', 'italic');
    }
  } else {
    text(ctx, 'Ticking again. When it chimed, a folded note', x + w / 2, y + 110, 20, '#f3e5c3', 'center');
    text(ctx, 'slid from behind the pendulum.', x + w / 2, y + 142, 20, '#f3e5c3', 'center');
    button(ctx, buttons, 'read-note2', x + w / 2 - 140, y + 196, 280, 58, '✉  READ THE NOTE', { size: 21 });
  }
  button(ctx, buttons, 'close', x + w / 2 - 90, y + h - 66, 180, 48, 'Step back', { size: 18 });
  closeButton(ctx, buttons, x, y, w);
}

export function drawPanel(ctx, buttons, s) {
  if (!s.started) return drawStartCard(ctx, buttons);
  if (s.escaped && s.panel === 'win') return drawWinCard(ctx, buttons, s, s.finalElapsed ?? 0);
  switch (s.panel) {
    case 'painting': return drawPaintingPanel(ctx, buttons);
    case 'note1': return drawNote(ctx, buttons, 'Torn note — from the drawer', NOTE_ONE);
    case 'note2': return drawNote(ctx, buttons, 'Folded note — from the clock', NOTE_TWO);
    case 'safe': return drawSafePanel(ctx, buttons, s);
    case 'keypad': return drawKeypadPanel(ctx, buttons, s);
    case 'clock': return drawClockPanel(ctx, buttons, s);
    default: return undefined;
  }
}

export { drawPadlock };

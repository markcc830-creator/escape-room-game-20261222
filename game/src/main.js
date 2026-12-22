// main.js — game state, input, and the puzzle chain wiring.
// Chain: teapot key -> drawer padlock -> screwdriver -> vent -> crank ->
// wind clock -> counting note; painting counts -> safe dials -> iron key;
// room counts -> door keypad + iron key -> dawn.

import { HOTSPOTS, HINT_BTN, drawRoom, drawHud, drawInventory, inventoryOf, rr, text } from './room.js';
import { drawPanel } from './panels.js';
import { objectiveFor, hintStage, HINTS, FLAVOR, ITEMS } from './clues.js';
import { sfx, ensureAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

function freshState() {
  return {
    started: false, escaped: false, panel: null,
    tinyKey: false, drawerOpen: false, screwdriver: false, note: false,
    ventOpen: false, crank: false, clockWound: false, note2: false,
    safeOpen: false, ironKey: false,
    dials: [0, 0, 0], dialFocus: 0, keypadEntry: '',
    clicks: 0, hintsUsed: 0, hintLevel: 0, hintUnlocked: false,
    startedAt: 0, finalElapsed: null, lastProgressAt: 0,
    toast: '', toastUntil: 0, shakeUntil: 0,
  };
}

let s = freshState();
let buttons = [];
let hoverId = null;
let mouse = { x: 0, y: 0 };
let selectedItem = null;
let floaters = [];
let lastTickSecond = -1;

const now = () => performance.now() / 1000;
const elapsed = () => s.finalElapsed ?? (s.started ? now() - s.startedAt : 0);
const hintReady = () => s.started && !s.escaped && (s.hintUnlocked || !!shot);

function toast(msg, seconds = 4.2) {
  s.toast = msg;
  s.toastUntil = now() + seconds;
}

function progress(msg) {
  s.lastProgressAt = elapsed();
  s.hintLevel = 0;
  s.hintUnlocked = false;
  if (msg) toast(msg, 5);
}

function pickup(itemId) {
  selectedItem = itemId;
  floaters.push({ label: `+ ${ITEMS[itemId].name}`, x: 640, y: 600, born: now() });
  sfx.pickup();
}

function shake() { s.shakeUntil = now() + 0.35; }

// ---- screenshot states: deterministic, mid-game, everything visible ----
function applyShot(n) {
  s.started = true;
  s.startedAt = now() - 184;
  s.tinyKey = true; s.drawerOpen = true; s.screwdriver = true; s.note = true;
  s.ventOpen = true; s.crank = true; s.clockWound = true; s.note2 = true;
  s.clicks = 31;
  if (n === '1') {
    s.dials = [3, 8, 0];
    selectedItem = 'crank';
    toast('The painting counts itself: moons, waves, stars.', 999);
  } else if (n === '2') {
    s.dials = [3, 8, 5];
    s.panel = 'safe';
    selectedItem = 'note';
  } else if (n === '3') {
    s.dials = [3, 8, 5];
    s.safeOpen = true; s.ironKey = true;
    s.keypadEntry = '4263';
    s.panel = 'keypad';
    selectedItem = 'ironKey';
  } else if (n === '4') {
    s.dials = [3, 8, 5];
    s.safeOpen = true; s.ironKey = true;
    s.escaped = true; s.panel = 'win';
    s.finalElapsed = 372; s.clicks = 47; s.hintsUsed = 1;
    selectedItem = 'ironKey';
  }
  s.lastProgressAt = 0;
}
if (shot) applyShot(shot);

// ---- room interactions ----
function clickHotspot(id) {
  switch (id) {
    case 'teapot':
      if (!s.tinyKey) {
        s.tinyKey = true;
        pickup('tinyKey');
        progress('Inside the teapot: a tiny brass key, still warm. The drawer padlock is tiny too.');
      } else toast('Just tea now. It smells of mint and secrets.');
      break;
    case 'drawer':
      if (s.drawerOpen) { s.panel = 'note1'; sfx.click(); }
      else if (s.tinyKey) {
        s.drawerOpen = true; s.screwdriver = true; s.note = true;
        sfx.unlock(); pickup('screwdriver');
        progress('Lock 1 open ✓ — a screwdriver and a torn note. “The dials remember the painting.”');
        s.panel = 'note1';
      } else { sfx.locked(); shake(); toast('Padlocked. Something small and brass would help.'); }
      break;
    case 'vent':
      if (s.ventOpen) toast(s.crank || s.clockWound ? 'Dust, and the ghost of a crank handle.' : 'Dark in there.');
      else if (s.screwdriver) {
        s.ventOpen = true; s.crank = true;
        sfx.screw(); setTimeout(() => sfx.pickup(), 380);
        pickup('crank');
        progress('Four screws out. Behind the grate: a crank handle, hidden like a tool should be.');
      } else { sfx.locked(); shake(); toast('Four flat-head screws. You need a screwdriver.'); }
      break;
    case 'clock':
      s.panel = 'clock'; sfx.click();
      break;
    case 'painting':
      s.panel = 'painting'; sfx.click();
      break;
    case 'safe':
      if (s.safeOpen && !s.ironKey) {
        s.ironKey = true;
        pickup('ironKey');
        progress('The iron door key. Now the door wants its four numbers — count what watches you.');
      } else if (s.safeOpen) toast('The safe is empty. It did its one job well.');
      else { s.panel = 'safe'; sfx.click(); }
      break;
    case 'door':
      s.panel = 'keypad'; sfx.click();
      break;
    case 'cat':
      sfx.meow(); toast(FLAVOR.cat);
      break;
    default:
      sfx.click();
      if (FLAVOR[id]) toast(FLAVOR[id]);
  }
}

function trySafeOpen() {
  if (s.dials.join('') === '385') {
    s.safeOpen = true;
    s.panel = null;
    sfx.unlock();
    progress('Lock 2 open ✓ — 3 moons, 8 waves, 5 stars. Something iron glints inside the safe.');
  } else {
    sfx.error(); shake();
    toast('The dials refuse. Count the painting again: moons, waves, stars.');
  }
}

function tryKeypadEnter() {
  if (s.keypadEntry.length < 4) { sfx.error(); toast('Four numbers. The room has been showing them all along.'); return; }
  if (s.keypadEntry !== '4263') {
    sfx.error(); shake();
    s.keypadEntry = '';
    toast('Red light. Moths, eyes, red spines, keys — in that order.');
    return;
  }
  if (!s.ironKey) {
    sfx.unlock();
    toast('The code is right — but the keyhole is empty. The safe keeps the iron key.');
    s.keypadEntry = '';
    return;
  }
  s.escaped = true;
  s.panel = 'win';
  s.finalElapsed = elapsed();
  sfx.doorOpen();
}

function useHint() {
  const stage = hintStage(s);
  const lines = HINTS[stage];
  const line = lines[Math.min(s.hintLevel, lines.length - 1)];
  s.hintLevel += 1;
  s.hintsUsed += 1;
  // once the room has stalled and the hint appeared, it stays available
  toast(`💡 ${line}`, 6);
  sfx.click();
}

function clickButton(id) {
  if (id === 'begin') {
    s.started = true;
    s.startedAt = now();
    s.lastProgressAt = 0;
    ensureAudio(); sfx.unlock();
    toast('Three locks: drawer, safe, door. Start by searching the desk.', 5);
  } else if (id === 'again') {
    s = freshState();
    selectedItem = null; floaters = [];
    s.started = true; s.startedAt = now();
    toast('The study resets. The moths begin counting again.', 4);
  } else if (id === 'close') {
    s.panel = null; sfx.click();
  } else if (id === 'wind-clock') {
    s.clockWound = true; s.note2 = true;
    sfx.wind(); setTimeout(() => sfx.chime(), 750);
    progress('The clock ticks, chimes — and drops a folded note from behind the pendulum.');
    s.panel = 'note2';
  } else if (id === 'read-note2') {
    s.panel = 'note2'; sfx.click();
  } else if (id.startsWith('dial-up-') || id.startsWith('dial-down-')) {
    const i = Number(id.slice(-1));
    s.dialFocus = i;
    s.dials[i] = (s.dials[i] + (id.includes('up') ? 1 : 9)) % 10;
    sfx.dialTick();
  } else if (id === 'safe-open') {
    trySafeOpen();
  } else if (id.startsWith('key-')) {
    const k = id.slice(4);
    if (k === 'C') s.keypadEntry = '';
    else if (k === 'DEL') s.keypadEntry = s.keypadEntry.slice(0, -1);
    else if (s.keypadEntry.length < 4) s.keypadEntry += k;
    sfx.keyBeep();
  } else if (id === 'keypad-enter') {
    tryKeypadEnter();
  }
}

function inventorySlotAt(x, y) {
  if (y < 668 || y > 712) return null;
  const i = Math.floor((x - 24) / 158);
  if (i < 0 || i > 4 || x - 24 - i * 158 > 146) return null;
  return inventoryOf(s)[i] ?? null;
}

canvas.addEventListener('pointermove', (e) => {
  const r = canvas.getBoundingClientRect();
  mouse = { x: (e.clientX - r.left) * 1280 / r.width, y: (e.clientY - r.top) * 720 / r.height };
  const hot = [...HOTSPOTS].reverse().find(h =>
    mouse.x >= h.x && mouse.x <= h.x + h.w && mouse.y >= h.y && mouse.y <= h.y + h.h);
  const overButton = buttons.some(b =>
    mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h);
  hoverId = hot?.id ?? null;
  canvas.style.cursor = (overButton || (hot && !s.panel && s.started)) ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (e) => {
  ensureAudio();
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * 1280 / r.width;
  const y = (e.clientY - r.top) * 720 / r.height;
  s.clicks += 1;
  const btn = [...buttons].reverse().find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
  if (btn) { clickButton(btn.id); return; }
  if (!s.started || s.panel) return;
  if (hintReady() && x >= HINT_BTN.x && x <= HINT_BTN.x + HINT_BTN.w &&
      y >= HINT_BTN.y && y <= HINT_BTN.y + HINT_BTN.h) { useHint(); return; }
  const item = inventorySlotAt(x, y);
  if (item) {
    selectedItem = item;
    sfx.click();
    if (item === 'note') s.panel = s.note2 ? 'note2' : 'note1';
    return;
  }
  const hot = [...HOTSPOTS].reverse().find(h => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
  if (hot && !s.escaped) clickHotspot(hot.id);
});

window.addEventListener('keydown', (e) => {
  if (!s.started) {
    if (e.key === 'Enter' || e.key === ' ') clickButton('begin');
    return;
  }
  if (e.key === 'Escape') { s.panel = null; return; }
  if (s.panel === 'keypad') {
    if (/^[0-9]$/.test(e.key) && s.keypadEntry.length < 4) { s.keypadEntry += e.key; sfx.keyBeep(); }
    else if (e.key === 'Backspace') s.keypadEntry = s.keypadEntry.slice(0, -1);
    else if (e.key === 'Enter') tryKeypadEnter();
  } else if (s.panel === 'safe') {
    if (e.key === 'ArrowLeft') s.dialFocus = (s.dialFocus + 2) % 3;
    else if (e.key === 'ArrowRight') s.dialFocus = (s.dialFocus + 1) % 3;
    else if (e.key === 'ArrowUp') { s.dials[s.dialFocus] = (s.dials[s.dialFocus] + 1) % 10; sfx.dialTick(); }
    else if (e.key === 'ArrowDown') { s.dials[s.dialFocus] = (s.dials[s.dialFocus] + 9) % 10; sfx.dialTick(); }
    else if (e.key === 'Enter') trySafeOpen();
  } else if ((e.key === 'h' || e.key === 'H') && hintReady() && !s.panel) {
    useHint();
  }
});

function fitCanvas() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  canvas.style.width = `${Math.floor(1280 * scale)}px`;
  canvas.style.height = `${Math.floor(720 * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function drawToast() {
  if (!s.toast || now() > s.toastUntil) return;
  ctx.font = 'italic 19px Georgia, serif';
  const w = Math.min(1120, ctx.measureText(s.toast).width + 44);
  const x = 24, y = 586;
  ctx.fillStyle = 'rgba(10,20,24,0.88)';
  rr(ctx, x, y, w, 40, 20); ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,138,0.75)'; ctx.lineWidth = 1.5; ctx.stroke();
  text(ctx, s.toast, x + 22, y + 21, 19, '#f3e5c3', 'left', 'italic');
}

function drawHoverLabel() {
  if (!hoverId || s.panel || !s.started || s.escaped) return;
  const hot = HOTSPOTS.find(h => h.id === hoverId);
  if (!hot) return;
  ctx.font = 'bold 16px Georgia, serif';
  const w = ctx.measureText(hot.label).width + 28;
  const x = Math.max(8, Math.min(1280 - w - 8, mouse.x - w / 2));
  const y = Math.max(64, mouse.y - 46);
  ctx.fillStyle = 'rgba(10,20,24,0.9)';
  rr(ctx, x, y, w, 32, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,138,0.8)'; ctx.lineWidth = 1.5; ctx.stroke();
  text(ctx, hot.label, x + w / 2, y + 17, 16, '#ffe9b0', 'center', 'bold');
}

function frame() {
  const t = shot ? 8.1 : now(); // frozen moment: all four moths in view
  if (s.started && !s.escaped && elapsed() - s.lastProgressAt > 35) s.hintUnlocked = true;
  buttons = [];
  ctx.save();
  if (now() < s.shakeUntil) {
    ctx.translate((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 5);
  }
  drawRoom(ctx, s, t, hoverId);
  ctx.restore();
  drawHud(ctx, s, s.started ? objectiveFor(s) : 'Three locks. One room. Count what watches you.',
          elapsed(), hintReady());
  drawInventory(ctx, s, selectedItem);
  drawPanel(ctx, buttons, s);
  if (!s.panel) { drawToast(); drawHoverLabel(); }
  // pickup floaters
  floaters = floaters.filter(f => now() - f.born < 1.6);
  for (const f of floaters) {
    const age = now() - f.born;
    ctx.globalAlpha = 1 - age / 1.6;
    text(ctx, f.label, f.x, f.y - age * 46, 24, '#ffd98a', 'center', 'bold');
    ctx.globalAlpha = 1;
  }
  // soft clock tick once wound
  if (s.clockWound && !s.escaped && !shot) {
    const sec = Math.floor(elapsed());
    if (sec !== lastTickSecond) { lastTickSecond = sec; if (s.started) sfx.tick(sec % 2 === 0); }
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// clues.js — every word the room speaks: item names, notes, objectives, hints.
// The puzzle chain, in order:
//   teapot -> tiny key -> desk drawer (lock 1, padlock)
//   drawer -> screwdriver + note -> vent grate -> crank handle
//   crank -> wind the grandfather clock -> the counting note drops
//   painting (3 moons, 8 waves, 5 stars) -> wall safe dials (lock 2)
//   safe -> iron door key; counting note + the room itself -> keypad (lock 3)

export const ITEMS = {
  tinyKey:     { name: 'Tiny Key',     blurb: 'Still warm from the teapot.' },
  screwdriver: { name: 'Screwdriver',  blurb: 'Flat head, well used.' },
  crank:       { name: 'Crank Handle', blurb: 'It fits something that ticks.' },
  note:        { name: 'Torn Note',    blurb: '“The dials remember the painting.”' },
  ironKey:     { name: 'Iron Door Key', blurb: 'Heavy. The last lock is not only numbers.' },
};

export const NOTE_ONE = [
  '“The dials remember the painting:',
  'first the moons, then the waves,',
  'then the stars. Count what the',
  'painter could not stop counting.”',
];

export const NOTE_TWO = [
  '“The door asks for four numbers.',
  'Count what watches you, in order:',
  'lamp moths → portrait eyes →',
  'red book spines → hook keys.',
  'Nothing here is decoration.”',
];

export const STORY = [
  'The apothecary locked her study at dusk and took the only key to market.',
  'You are her apprentice, the cat is asleep on the rug, and the moths are',
  'already counting. Three locks stand between you and the morning.',
];

export function objectiveFor(s) {
  if (s.escaped) return 'You are out. The moths keep the room.';
  if (!s.tinyKey) return 'Find a way into the locked desk drawer.';
  if (!s.drawerOpen) return 'The tiny key must fit the drawer padlock.';
  if (!s.crank && !s.clockWound) return 'Something in this room is screwed shut.';
  if (!s.clockWound) return 'Wind what has stopped ticking.';
  if (!s.safeOpen) return 'The dials remember the painting. Count it.';
  if (!s.ironKey) return 'Take what the safe was keeping.';
  return 'The door wants a number the room has been showing you — and the iron key.';
}

// Hints unlock only after the room has stalled (no progress for a while),
// then escalate one step per press for the current stage.
export const HINTS = [
  ['Something on the desk rattles when you lift it.',
   'Look inside the teapot.'],
  ['The drawer padlock is small. So is what you found.',
   'Click the desk drawer to unlock it.'],
  ['Four screws hold the vent grate beside the clock.',
   'Use the screwdriver on the vent to reach the crank.'],
  ['The grandfather clock has a square hole and no handle.',
   'Click the clock and wind it with the crank.'],
  ['Read the torn note, then study the painting up close.',
   'Moons, then waves, then stars: count each in the painting.'],
  ['The safe dials turn with the arrows or the + / − buttons.',
   'Set the three dials to the painting counts and press OPEN.'],
  ['The clock dropped a second note when it chimed.',
   'Count moths, portrait eyes, red book spines, keys on the hook — in that order.'],
];

export function hintStage(s) {
  if (!s.tinyKey) return 0;
  if (!s.drawerOpen) return 1;
  if (!s.crank && !s.clockWound) return 2;
  if (!s.clockWound) return 3;
  if (!s.safeOpen) return 4;
  if (!s.ironKey) return 5;
  return 6;
}

export const FLAVOR = {
  window: 'Moonlight, rooftops, and no ladder. The window is painted shut.',
  portrait: 'The apothecary, younger. Her amber eyes follow the lamp, not you.',
  books: 'Herbals, tide tables, a cookbook with suspicious stains. Red spines catch the light.',
  cat: 'Miso the cat opens one eye, judges you, and goes back to sleep.',
  plant: 'A fern that has survived three apprentices. Nothing hidden in the pot.',
  candles: 'Beeswax and dried lavender. The flames lean toward the door.',
  rug: 'A rug woven with diamonds. Underneath: floorboards and disappointment.',
  keys: 'Spare keys for cupboards long gone. None of them fits the door — you checked.',
  lamp: 'Four moths orbit the lamp like tiny, devoted moons.',
};

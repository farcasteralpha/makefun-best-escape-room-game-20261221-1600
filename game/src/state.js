// state.js — the whole puzzle chain of The Clockmaker's Last Hour.
// Three locks guard the door; every tool is earned from the room itself:
//   desk drawer -> screwdriver -> vent -> silver key -> cabinet -> crank
//   crank winds the grandfather clock -> it strikes 7:24 -> keypad code 0724
//   book spines (3 red, 1 teal, 4 gold) -> safe dial 3-1-4 -> brass key
//   painting motto "night yields to star, star to dawn" -> symbol dials
// Open all three locks before the ten minutes run out.

export const KEYPAD_CODE = '0724';
export const SAFE_COMBO = [3, 1, 4];
export const SYMBOL_ORDER = ['moon', 'star', 'sun'];
export const SYMBOLS = ['sun', 'moon', 'star', 'gear'];
export const TIME_LIMIT = 600; // seconds

export function newGame() {
  return {
    screen: 'title',          // title | room | win | lose
    panel: null,              // null | keypad | safe | symbols | note
    timeLeft: TIME_LIMIT,
    hintsLeft: 3,
    hintsUsed: 0,
    inventory: [],            // 'screwdriver' | 'silver-key' | 'crank' | 'brass-key'
    flags: {
      drawerOpen: false, ventOpen: false, cabinetOpen: false,
      clockWound: false, safeOpen: false, paintingStraight: false,
      booksRead: false, noteRead: false,
    },
    locks: { keypad: false, brass: false, symbols: false },
    keypadEntry: '',
    safeDial: [0, 0, 0],
    symbolDial: ['sun', 'sun', 'sun'],
    message: 'The door clicked shut behind you. Three locks. Ten minutes.',
    hover: null,
    focusIdx: 0,
    startedAt: null,
    finalTime: null,
    shake: 0,
  };
}

export function has(state, item) { return state.inventory.includes(item); }

export function give(state, item) {
  if (!has(state, item)) state.inventory.push(item);
}

export function locksOpen(state) {
  return (state.locks.keypad ? 1 : 0) + (state.locks.brass ? 1 : 0) + (state.locks.symbols ? 1 : 0);
}

export function score(state) {
  const base = locksOpen(state) * 300;
  const timeBonus = state.screen === 'win' ? Math.floor(state.timeLeft) * 2 : 0;
  return Math.max(0, base + timeBonus - state.hintsUsed * 75);
}

// One contextual hint per step of the chain, in the order a stuck player
// most likely needs them.
export function nextHint(state) {
  const f = state.flags, l = state.locks;
  if (!f.drawerOpen) return 'Start with the desk. Clockmakers keep tools close.';
  if (!f.ventOpen) return 'That screwdriver fits the vent screws above the cabinet.';
  if (!f.cabinetOpen) return 'The silver key from the vent opens the glass cabinet.';
  if (!f.clockWound) return 'Fit the crank to the grandfather clock and wind it. Listen.';
  if (!l.keypad) return 'The clock struck a time. Four digits, hour first, on the keypad.';
  if (!f.booksRead) return 'Count the book spines by colour: red, teal, gold.';
  if (!f.safeOpen) return 'Turn the safe dial to the book counts: red, teal, gold.';
  if (!l.brass) return 'The brass key from the safe fits the middle lock.';
  if (!l.symbols) return 'Read the painting motto: night, then star, then dawn.';
  return 'All three locks are open. Push the door.';
}

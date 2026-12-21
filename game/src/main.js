// main.js — input, the interaction chain, the clock, and screenshot staging.
// Mouse: click hotspots, panels and buttons. Keyboard: Tab / arrows move a
// dashed focus ring, Enter interacts, H asks for a hint, Esc steps back,
// digits type on the keypad panel.

import { newGame, has, give, locksOpen, nextHint, KEYPAD_CODE, SAFE_COMBO, SYMBOL_ORDER, SYMBOLS } from './state.js';
import { drawRoom, HOTSPOTS, W, H } from './room.js';
import { drawPanel, drawTitle, drawEnd } from './panels.js';
import { ensureAudio, sfx } from './audio.js';

const canvas = document.getElementById('game');
const c = canvas.getContext('2d');
let state = newGame();
let buttons = [];
let lastTickSecond = -1;

function say(msg) { state.message = msg; }

function checkWin() {
  if (locksOpen(state) === 3 && state.screen === 'room') {
    state.screen = 'win';
    state.panel = null;
    say('The third lock sighs open. Dawn, and the street beyond.');
    sfx.win();
  }
}

function interact(id) {
  const f = state.flags;
  ensureAudio();
  switch (id) {
    case 'window':
      say('Barred, and three storeys up. The clock tower keeps its own time.'); sfx.click(); break;
    case 'books':
      if (!f.booksRead) {
        f.booksRead = true;
        say('Odd shelving: exactly 3 red spines, 1 teal, 4 gold. A count, kept on purpose.');
        sfx.pickup();
      } else say('3 red · 1 teal · 4 gold. Someone counts in colours.');
      break;
    case 'painting':
      if (!f.paintingStraight) {
        f.paintingStraight = true;
        say('You straighten the painting. Moon, star, sun — in that order, dotted like a path.');
        sfx.click();
      } else say('“Night yields to star, star to dawn.” The dials on the door, surely.');
      break;
    case 'desk':
      if (!f.drawerOpen) {
        f.drawerOpen = true;
        say('The desk drawer slides open: a red-handled screwdriver.');
        sfx.click();
      } else if (!has(state, 'screwdriver')) {
        give(state, 'screwdriver');
        say('Taken: screwdriver. The vent screws suddenly look nervous.');
        sfx.pickup();
      } else say('Gear sketches and a note: “Wind my clock and listen.” (click desk again for the note)');
      if (f.drawerOpen && has(state, 'screwdriver') && !f.noteRead) { /* note opens below */ }
      break;
    case 'vent':
      if (!f.ventOpen) {
        if (has(state, 'screwdriver')) {
          f.ventOpen = true;
          say('Four screws, one screwdriver. Behind the vent: a silver key.');
          sfx.unlock();
        } else { say('Screwed shut. You need a screwdriver.'); sfx.denied(); }
      } else if (!has(state, 'silver-key') && !f.cabinetOpen) {
        give(state, 'silver-key');
        say('Taken: silver key. It matches the glass cabinet’s lock.');
        sfx.pickup();
      } else say('Dust, and the smell of machine oil.');
      break;
    case 'cabinet':
      if (!f.cabinetOpen) {
        if (has(state, 'silver-key')) {
          f.cabinetOpen = true;
          say('The silver key turns. Inside, among the gears: a crank handle.');
          sfx.unlock();
        } else { say('Locked glass. A crank handle waits inside, beside the gears.'); sfx.denied(); }
      } else if (!has(state, 'crank') && !f.clockWound) {
        give(state, 'crank');
        say('Taken: crank handle. The grandfather clock has a square hole for it.');
        sfx.pickup();
      } else say('Jars, gears, and clock faces that all disagree.');
      break;
    case 'clock':
      if (!f.clockWound) {
        if (has(state, 'crank')) {
          f.clockWound = true;
          state.inventory = state.inventory.filter(i => i !== 'crank');
          say('You wind the clock. It shudders, chimes, and the hands settle: 7:24.');
          sfx.chime();
        } else { say('Stopped at twelve. A square crank hole waits below the pendulum.'); sfx.denied(); }
      } else say('Ticking happily at 7:24. Four digits, if a keypad were asking.');
      break;
    case 'safe':
      if (f.safeOpen) {
        if (!has(state, 'brass-key') && !state.locks.brass) {
          give(state, 'brass-key');
          say('Taken: brass key, heavy and warm. Lock 2, presumably.');
          sfx.pickup();
        } else say('Empty now, except for a velvet key-shaped hollow.');
      } else { state.panel = 'safe'; sfx.click(); }
      break;
    case 'keypad':
      if (state.locks.keypad) say('Lock 1 stands open. 0724, the clock’s own time.');
      else { state.panel = 'keypad'; sfx.click(); }
      break;
    case 'brass':
      if (state.locks.brass) say('Lock 2 stands open, brass key still in it.');
      else if (has(state, 'brass-key')) {
        state.locks.brass = true;
        state.inventory = state.inventory.filter(i => i !== 'brass-key');
        say('The brass key turns with a deep, satisfied clunk. Lock 2 open.');
        sfx.unlock(); checkWin();
      } else { say('A brass keyhole. The key is somewhere in this room.'); sfx.denied(); }
      break;
    case 'symbols':
      if (state.locks.symbols) say('Lock 3 stands open: moon, star, sun.');
      else { state.panel = 'symbols'; sfx.click(); }
      break;
    case 'door':
      say(locksOpen(state) === 3 ? 'Push. Dawn is right there.'
        : `Three locks, ${locksOpen(state)} open. The door is patient; the clock is not.`);
      sfx.click();
      break;
  }
}

function useHint() {
  if (state.screen !== 'room' || state.hintsLeft <= 0) {
    if (state.hintsLeft <= 0) say('No hints left. The room believes in you now.');
    return;
  }
  state.hintsLeft--; state.hintsUsed++;
  say('💡 ' + nextHint(state));
  ensureAudio(); sfx.click();
}

function pressButton(id) {
  ensureAudio();
  if (id === 'start') { state.screen = 'room'; say('The door clicked shut behind you. Three locks. Ten minutes.'); sfx.unlock(); return; }
  if (id === 'restart') { state = newGame(); state.screen = 'room'; say('Midnight again. Three locks. Ten minutes.'); sfx.click(); return; }
  if (id.startsWith('key:')) {
    const k = id.slice(4);
    if (k === '⌫') state.keypadEntry = state.keypadEntry.slice(0, -1);
    else if (k === '⏎') return submitKeypad();
    else if (state.keypadEntry.length < 4) state.keypadEntry += k;
    sfx.dial();
    return;
  }
  if (id === 'safe:try') {
    if (state.safeDial.every((v, i) => v === SAFE_COMBO[i])) {
      state.flags.safeOpen = true; state.panel = null;
      say('3 – 1 – 4. The safe door swings wide: a brass key on velvet.');
      sfx.unlock();
    } else { say('The dial spins freely. Wrong counts.'); sfx.denied(); state.shake = 8; }
    return;
  }
  if (id.startsWith('safe:')) {
    const [, i, d] = id.split(':');
    state.safeDial[+i] = (state.safeDial[+i] + +d + 10) % 10;
    sfx.dial(); return;
  }
  if (id === 'sym:try') {
    if (state.symbolDial.every((v, i) => v === SYMBOL_ORDER[i])) {
      state.locks.symbols = true; state.panel = null;
      say('Moon, star, sun. Something deep in the door lets go. Lock 3 open.');
      sfx.unlock(); checkWin();
    } else { say('The dials resist. Night first, the painting said.'); sfx.denied(); state.shake = 8; }
    return;
  }
  if (id.startsWith('sym:')) {
    const [, i, d] = id.split(':');
    const cur = SYMBOLS.indexOf(state.symbolDial[+i]);
    state.symbolDial[+i] = SYMBOLS[(cur + +d + SYMBOLS.length) % SYMBOLS.length];
    sfx.dial(); return;
  }
}

function submitKeypad() {
  if (state.keypadEntry === KEYPAD_CODE) {
    state.locks.keypad = true; state.panel = null;
    say('0-7-2-4. A green light, a soft clunk. Lock 1 open.');
    sfx.unlock(); checkWin();
  } else {
    say('The keypad blinks red. Not that time.');
    sfx.denied(); state.shake = 8; state.keypadEntry = '';
  }
}

function canvasPos(ev) {
  const r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) * W / r.width, y: (ev.clientY - r.top) * H / r.height };
}

canvas.addEventListener('mousemove', ev => {
  const p = canvasPos(ev);
  const hit = [...HOTSPOTS].reverse().find(h => p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h);
  state.hover = state.screen === 'room' && !state.panel && hit ? hit.id : null;
});

canvas.addEventListener('click', ev => {
  const p = canvasPos(ev);
  const btn = buttons.find(b => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (btn) { pressButton(btn.id); return; }
  if (state.panel) { state.panel = null; return; }
  if (state.screen !== 'room') return;
  if (p.x >= 1056 && p.y >= 714) { useHint(); return; }
  const hit = [...HOTSPOTS].reverse().find(h => p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h);
  if (hit) {
    state.focusIdx = HOTSPOTS.indexOf(hit);
    // Second desk click after taking the screwdriver reads the note.
    if (hit.id === 'desk' && has(state, 'screwdriver') && !state.flags.noteRead) {
      state.flags.noteRead = true; state.panel = 'note'; ensureAudio(); sfx.click(); return;
    }
    interact(hit.id);
  }
});

window.addEventListener('keydown', ev => {
  if (ev.key === 'Escape') { state.panel = null; return; }
  if (state.screen === 'title' && (ev.key === 'Enter' || ev.key === ' ')) { pressButton('start'); return; }
  if ((state.screen === 'win' || state.screen === 'lose') && ev.key === 'Enter') { pressButton('restart'); return; }
  if (state.panel === 'keypad') {
    if (/^[0-9]$/.test(ev.key)) pressButton('key:' + ev.key);
    else if (ev.key === 'Backspace') pressButton('key:⌫');
    else if (ev.key === 'Enter') submitKeypad();
    return;
  }
  if (state.screen !== 'room' || state.panel) return;
  if (ev.key === 'h' || ev.key === 'H') { useHint(); return; }
  if (ev.key === 'Tab' || ev.key === 'ArrowRight' || ev.key === 'ArrowDown') {
    ev.preventDefault();
    state.focusIdx = (state.focusIdx + 1) % HOTSPOTS.length;
    state.hover = null;
  } else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') {
    ev.preventDefault();
    state.focusIdx = (state.focusIdx - 1 + HOTSPOTS.length) % HOTSPOTS.length;
    state.hover = null;
  } else if (ev.key === 'Enter' || ev.key === ' ') {
    ev.preventDefault();
    interact(HOTSPOTS[state.focusIdx % HOTSPOTS.length].id);
  }
});

// Deterministic screenshot staging: ?shot=room|keypad|safe|win
function stageShot(name) {
  state.screen = 'room';
  state.focusIdx = -1; state.hover = null;
  state.flags.drawerOpen = true; state.flags.ventOpen = true;
  state.flags.cabinetOpen = true; state.flags.clockWound = true;
  state.flags.booksRead = true; state.flags.paintingStraight = true;
  state.inventory = ['screwdriver', 'silver-key'];
  state.timeLeft = 437;
  if (name === 'room') {
    state.locks.keypad = true; state.keypadEntry = '0724';
    say('Lock 1 open — the clock told the time. The safe and the symbols remain.');
  } else if (name === 'keypad') {
    state.keypadEntry = '072';
    state.panel = 'keypad';
    say('The clock struck 7:24. Four digits on the keypad.');
  } else if (name === 'safe') {
    state.safeDial = [3, 1, 4];
    state.panel = 'safe';
    say('3 red, 1 teal, 4 gold — turn the safe dial to the book counts.');
  } else if (name === 'win') {
    state.locks = { keypad: true, brass: true, symbols: true };
    state.flags.safeOpen = true;
    state.inventory = ['screwdriver', 'silver-key'];
    state.timeLeft = 264; state.hintsUsed = 1; state.hintsLeft = 2;
    state.screen = 'win';
    say('The third lock sighs open. Dawn, and the street beyond.');
  }
}

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) stageShot(shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (state.screen === 'room' && !shot) {
    state.timeLeft -= dt;
    const sec = Math.ceil(state.timeLeft);
    if (sec !== lastTickSecond) {
      lastTickSecond = sec;
      if (sec <= 10 && sec > 0) sfx.tick();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0; state.screen = 'lose'; state.panel = null;
      say('Midnight, again. The locks reset themselves.');
      sfx.lose();
    }
  }
  c.save();
  if (state.shake > 0) {
    c.translate((Math.random() - 0.5) * state.shake, 0);
    state.shake = Math.max(0, state.shake - 0.6);
  }
  drawRoom(c, state, now);
  buttons = [];
  if (state.screen === 'title') buttons = drawTitle(c, state, now);
  else if (state.screen === 'win' || state.screen === 'lose') buttons = drawEnd(c, state, now);
  else if (state.panel) buttons = drawPanel(c, state);
  c.restore();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

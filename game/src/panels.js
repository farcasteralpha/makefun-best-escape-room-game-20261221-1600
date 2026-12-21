// panels.js — zoomed puzzle panels over the room: the door keypad, the
// safe combination dial, the three symbol dials, plus title / win / lose
// screens. Buttons are plain rects the main loop hit-tests.

import { drawSymbol, wrapText, W, H } from './room.js';
import { locksOpen, score } from './state.js';

const INK = '#f3e9d2', GOLD = '#e8b64c';

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function text(c, s, x, y, size, color = INK, align = 'center', weight = '') {
  c.fillStyle = color;
  c.font = `${weight} ${size}px Georgia, serif`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(s, x, y);
}

function dim(c) {
  c.fillStyle = 'rgba(6,8,18,0.72)';
  c.fillRect(0, 0, W, H);
}

function panelBox(c, w, h, title, subtitle) {
  const x = (W - w) / 2, y = (H - h) / 2 - 30;
  c.fillStyle = '#1b2138'; rr(c, x, y, w, h, 16); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 3; rr(c, x, y, w, h, 16); c.stroke();
  text(c, title, W / 2, y + 42, 30, INK, 'center', 'bold');
  if (subtitle) text(c, subtitle, W / 2, y + 76, 17, '#c9bfa5');
  text(c, 'Esc / click outside to step back', W / 2, y + h - 24, 14, '#8a93a8');
  return { x, y, w, h };
}

// Returns clickable buttons [{id,x,y,w,h}] for the open panel.
export function drawPanel(c, state) {
  if (!state.panel) return [];
  dim(c);
  if (state.panel === 'keypad') return drawKeypad(c, state);
  if (state.panel === 'safe') return drawSafeDial(c, state);
  if (state.panel === 'symbols') return drawSymbolDials(c, state);
  if (state.panel === 'note') return drawNote(c, state);
  return [];
}

function drawKeypad(c, state) {
  const box = panelBox(c, 460, 560, '🔢 LOCK 1 · KEYPAD',
    state.flags.clockWound ? 'The clock struck a time. Four digits.' : 'Four digits. Something in this room knows them.');
  const dx = box.x + 70, dy = box.y + 104;
  c.fillStyle = '#0d101c'; rr(c, dx, dy, 320, 64, 10); c.fill();
  c.strokeStyle = '#39415e'; c.lineWidth = 2.4; rr(c, dx, dy, 320, 64, 10); c.stroke();
  const shown = state.keypadEntry.padEnd(4, '·').split('').join('  ');
  c.fillStyle = '#8ae2ff'; c.font = 'bold 42px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(shown, W / 2, dy + 34);
  const buttons = [];
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '⏎'];
  keys.forEach((k, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = box.x + 70 + col * 112, y = dy + 88 + row * 72;
    const enter = k === '⏎';
    c.fillStyle = enter ? '#274d38' : '#2c3350'; rr(c, x, y, 96, 58, 10); c.fill();
    c.strokeStyle = enter ? '#7ee2a0' : '#4a5468'; c.lineWidth = 2.4; rr(c, x, y, 96, 58, 10); c.stroke();
    text(c, k, x + 48, y + 31, 30, enter ? '#7ee2a0' : INK, 'center', 'bold');
    buttons.push({ id: 'key:' + k, x, y, w: 96, h: 58 });
  });
  text(c, 'type digits on your keyboard too', W / 2, box.y + box.h - 52, 14.5, '#8a93a8');
  return buttons;
}

function drawSafeDial(c, state) {
  const box = panelBox(c, 620, 520, '🧭 IRON SAFE',
    state.flags.booksRead ? 'Red, teal, gold — the book counts turn the dial.' : 'Three numbers. The room is keeping count somewhere.');
  const buttons = [];
  state.safeDial.forEach((v, i) => {
    const cx = box.x + 130 + i * 180, cy = box.y + 240;
    c.fillStyle = '#0d101c'; c.beginPath(); c.arc(cx, cy, 72, 0, Math.PI * 2); c.fill();
    c.strokeStyle = GOLD; c.lineWidth = 3.4; c.beginPath(); c.arc(cx, cy, 72, 0, Math.PI * 2); c.stroke();
    for (let n = 0; n < 10; n++) {
      const a = (n - v) * Math.PI / 5;
      text(c, String(n), cx + Math.sin(a) * 52, cy - Math.cos(a) * 52, n === v ? 26 : 16,
        n === v ? GOLD : '#8a93a8', 'center', 'bold');
    }
    c.fillStyle = GOLD; c.beginPath();
    c.moveTo(cx, cy - 88); c.lineTo(cx - 9, cy - 72); c.lineTo(cx + 9, cy - 72); c.closePath(); c.fill();
    text(c, ['RED', 'TEAL', 'GOLD'][i], cx, cy + 102, 17, ['#ff9a8a', '#7adfd6', GOLD][i], 'center', 'bold');
    // up / down buttons
    [['▲', -1, cy - 148], ['▼', 1, cy + 124]].forEach(([arrow, delta, by]) => {
      c.fillStyle = '#2c3350'; rr(c, cx - 34, by, 68, 40, 9); c.fill();
      c.strokeStyle = '#4a5468'; c.lineWidth = 2.2; rr(c, cx - 34, by, 68, 40, 9); c.stroke();
      text(c, arrow, cx, by + 21, 20, INK, 'center', 'bold');
      buttons.push({ id: `safe:${i}:${delta}`, x: cx - 34, y: by, w: 68, h: 40 });
    });
  });
  const tx = box.x + 170, ty = box.y + box.h - 96;
  c.fillStyle = '#274d38'; rr(c, tx, ty, 280, 52, 10); c.fill();
  c.strokeStyle = '#7ee2a0'; c.lineWidth = 2.6; rr(c, tx, ty, 280, 52, 10); c.stroke();
  text(c, 'TRY THE COMBINATION', W / 2, ty + 27, 19, '#7ee2a0', 'center', 'bold');
  buttons.push({ id: 'safe:try', x: tx, y: ty, w: 280, h: 52 });
  return buttons;
}

function drawSymbolDials(c, state) {
  const box = panelBox(c, 620, 500, '☾ ★ ☀ LOCK 3 · SYMBOL DIALS',
    '“night yields to star, star to dawn” — set the three dials.');
  const buttons = [];
  state.symbolDial.forEach((s, i) => {
    const cx = box.x + 130 + i * 180, cy = box.y + 230;
    c.fillStyle = '#0d101c'; c.beginPath(); c.arc(cx, cy, 74, 0, Math.PI * 2); c.fill();
    c.strokeStyle = GOLD; c.lineWidth = 3.4; c.beginPath(); c.arc(cx, cy, 74, 0, Math.PI * 2); c.stroke();
    drawSymbol(c, s, cx, cy, 42, GOLD);
    text(c, s.toUpperCase(), cx, cy + 102, 17, '#c9bfa5', 'center', 'bold');
    [['◀', cy + 124], ['▶', cy + 124]].forEach(([arrow, by], j) => {
      const bx = cx + (j === 0 ? -76 : 12);
      c.fillStyle = '#2c3350'; rr(c, bx, by, 64, 42, 9); c.fill();
      c.strokeStyle = '#4a5468'; c.lineWidth = 2.2; rr(c, bx, by, 64, 42, 9); c.stroke();
      text(c, arrow, bx + 32, by + 22, 20, INK, 'center', 'bold');
      buttons.push({ id: `sym:${i}:${j === 0 ? -1 : 1}`, x: bx, y: by, w: 64, h: 42 });
    });
  });
  const tx = box.x + 190, ty = box.y + box.h - 96;
  c.fillStyle = '#274d38'; rr(c, tx, ty, 240, 52, 10); c.fill();
  c.strokeStyle = '#7ee2a0'; c.lineWidth = 2.6; rr(c, tx, ty, 240, 52, 10); c.stroke();
  text(c, 'TEST THE DIALS', W / 2, ty + 27, 19, '#7ee2a0', 'center', 'bold');
  buttons.push({ id: 'sym:try', x: tx, y: ty, w: 240, h: 52 });
  return buttons;
}

function drawNote(c, state) {
  const box = panelBox(c, 560, 430, '✉ THE CLOCKMAKER’S NOTE', '');
  c.fillStyle = '#e9dfc8'; rr(c, box.x + 50, box.y + 100, 460, 220, 6); c.fill();
  const lines = [
    'If you are reading this, the door',
    'has done what doors here do.',
    '',
    'Wind my clock and listen. Count my',
    'books by colour. Mind the painting.',
    '',
    'Three locks, ten minutes, one dawn.',
    '— E. Vane, clockmaker',
  ];
  lines.forEach((l, i) => text(c, l, W / 2, box.y + 140 + i * 24, 19, '#3a3226'));
  return [];
}

export function drawTitle(c, state, t) {
  dim(c);
  const box = panelBox(c, 760, 560, '', '');
  drawSymbol(c, 'moon', W / 2 - 120, box.y + 96, 34, '#f7e3ac');
  drawSymbol(c, 'star', W / 2, box.y + 82, 30, '#ffeec2');
  drawSymbol(c, 'sun', W / 2 + 120, box.y + 96, 34, '#ffb45e');
  text(c, "THE CLOCKMAKER'S", W / 2, box.y + 168, 52, INK, 'center', 'bold');
  text(c, 'LAST HOUR', W / 2, box.y + 226, 52, GOLD, 'center', 'bold');
  text(c, 'One room. Three locks. Ten minutes to dawn.', W / 2, box.y + 276, 21, '#d8c9a3');
  const lines = [
    '🔢  A keypad that wants a time the room remembers',
    '🗝  A brass key sleeping in an iron safe',
    '☾ ★ ☀  Symbol dials set by a painting’s motto',
  ];
  lines.forEach((l, i) => text(c, l, W / 2, box.y + 326 + i * 34, 19, INK));
  const bx = W / 2 - 150, by = box.y + 446;
  const pulse = 0.75 + 0.25 * Math.sin(t / 320);
  c.globalAlpha = pulse;
  c.fillStyle = '#274d38'; rr(c, bx, by, 300, 58, 12); c.fill();
  c.globalAlpha = 1;
  c.strokeStyle = '#7ee2a0'; c.lineWidth = 3; rr(c, bx, by, 300, 58, 12); c.stroke();
  text(c, '▶  ENTER THE ROOM', W / 2, by + 30, 23, '#7ee2a0', 'center', 'bold');
  text(c, 'Mouse: click the room · Keyboard: Tab / arrows + Enter · H = hint', W / 2, box.y + box.h - 24, 15, '#8a93a8');
  return [{ id: 'start', x: bx, y: by, w: 300, h: 58 }];
}

export function drawEnd(c, state, t) {
  const won = state.screen === 'win';
  if (!won) dim(c);
  const box = panelBox(c, 700, 470, '', '');
  if (won) {
    drawSymbol(c, 'sun', W / 2, box.y + 92, 44, '#ffb45e');
    text(c, 'YOU ESCAPED AT DAWN', W / 2, box.y + 176, 42, INK, 'center', 'bold');
    const used = 600 - Math.floor(state.timeLeft);
    text(c, `Out in ${Math.floor(used / 60)}:${String(used % 60).padStart(2, '0')} · ${state.hintsUsed} hint${state.hintsUsed === 1 ? '' : 's'} used`, W / 2, box.y + 226, 21, '#d8c9a3');
    text(c, `SCORE  ${score(state)}`, W / 2, box.y + 276, 34, GOLD, 'center', 'bold');
    text(c, 'The clockmaker would have approved. Probably.', W / 2, box.y + 322, 18, '#c9bfa5');
  } else {
    drawSymbol(c, 'moon', W / 2, box.y + 92, 40, '#f7e3ac');
    text(c, 'THE HOUR RAN OUT', W / 2, box.y + 176, 42, INK, 'center', 'bold');
    text(c, `${locksOpen(state)} of 3 locks opened. The room resets at midnight.`, W / 2, box.y + 226, 21, '#d8c9a3');
    text(c, `SCORE  ${score(state)}`, W / 2, box.y + 276, 34, GOLD, 'center', 'bold');
    text(c, 'Wind the clock. Count the books. Mind the painting.', W / 2, box.y + 322, 18, '#c9bfa5');
  }
  const bx = W / 2 - 150, by = box.y + 356;
  c.fillStyle = '#274d38'; rr(c, bx, by, 300, 56, 12); c.fill();
  c.strokeStyle = '#7ee2a0'; c.lineWidth = 3; rr(c, bx, by, 300, 56, 12); c.stroke();
  text(c, '↻  PLAY AGAIN', W / 2, by + 29, 22, '#7ee2a0', 'center', 'bold');
  return [{ id: 'restart', x: bx, y: by, w: 300, h: 56 }];
}

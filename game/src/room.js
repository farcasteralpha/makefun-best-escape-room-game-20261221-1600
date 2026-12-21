// room.js — draws the clockmaker's workshop: one room, one frame.
// Everything is canvas shapes and gradients; no image assets. The door on
// the right carries all three locks where the player (and a screenshot)
// can read them at a glance: keypad, brass keyhole, symbol dials.

import { has, locksOpen, score } from './state.js';

export const W = 1280, H = 800;

// Clickable regions, also cycled with Tab / arrow keys.
export const HOTSPOTS = [
  { id: 'window',   x: 44,  y: 92,  w: 176, h: 244, label: 'Arched window' },
  { id: 'books',    x: 252, y: 116, w: 178, h: 300, label: 'Bookshelf' },
  { id: 'painting', x: 462, y: 100, w: 188, h: 158, label: 'Tilted painting' },
  { id: 'vent',     x: 478, y: 282, w: 140, h: 52,  label: 'Wall vent' },
  { id: 'cabinet',  x: 458, y: 352, w: 180, h: 228, label: 'Glass cabinet' },
  { id: 'clock',    x: 668, y: 92,  w: 112, h: 488, label: 'Grandfather clock' },
  { id: 'safe',     x: 798, y: 438, w: 104, h: 142, label: 'Iron safe' },
  { id: 'desk',     x: 64,  y: 478, w: 356, h: 162, label: 'Work desk' },
  { id: 'keypad',   x: 946, y: 196, w: 138, h: 104, label: 'Lock 1 · keypad' },
  { id: 'brass',    x: 946, y: 322, w: 138, h: 84,  label: 'Lock 2 · brass keyhole' },
  { id: 'symbols',  x: 946, y: 428, w: 138, h: 84,  label: 'Lock 3 · symbol dials' },
  { id: 'door',     x: 928, y: 92,  w: 224, h: 488, label: 'The locked door' },
];

const INK = '#f3e9d2', GOLD = '#e8b64c', TEAL = '#3fa7a0', RED = '#c94f4f';

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function text(c, s, x, y, size, color = INK, align = 'left', font = 'Georgia, serif', weight = '') {
  c.fillStyle = color;
  c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(s, x, y);
}

export function drawSymbol(c, name, x, y, r, color = GOLD) {
  c.save();
  c.strokeStyle = color; c.fillStyle = color; c.lineWidth = Math.max(2, r / 6);
  if (name === 'sun') {
    c.beginPath(); c.arc(x, y, r * 0.45, 0, Math.PI * 2); c.fill();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      c.beginPath();
      c.moveTo(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62);
      c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      c.stroke();
    }
  } else if (name === 'moon') {
    c.beginPath(); c.arc(x, y, r * 0.8, Math.PI * 0.35, Math.PI * 1.65); c.stroke();
    c.beginPath(); c.arc(x + r * 0.42, y, r * 0.62, Math.PI * 1.5, Math.PI * 0.5, true); c.stroke();
  } else if (name === 'star') {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r;
      const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath(); c.fill();
  } else { // gear
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      c.save(); c.translate(x, y); c.rotate(a);
      c.fillRect(r * 0.55, -r * 0.16, r * 0.45, r * 0.32);
      c.restore();
    }
    c.beginPath(); c.arc(x, y, r * 0.62, 0, Math.PI * 2); c.fill();
    c.globalCompositeOperation = 'destination-out';
    c.beginPath(); c.arc(x, y, r * 0.28, 0, Math.PI * 2); c.fill();
    c.globalCompositeOperation = 'source-over';
  }
  c.restore();
}

function drawWallAndFloor(c) {
  const wall = c.createLinearGradient(0, 56, 0, 600);
  wall.addColorStop(0, '#2c3350'); wall.addColorStop(0.6, '#232a44'); wall.addColorStop(1, '#1b2138');
  c.fillStyle = wall; c.fillRect(0, 56, W, 544);
  // wallpaper diamonds
  c.fillStyle = 'rgba(232,182,76,0.07)';
  for (let x = 30; x < W; x += 64) for (let y = 92; y < 590; y += 64) {
    c.save(); c.translate(x, y); c.rotate(Math.PI / 4); c.fillRect(-5, -5, 10, 10); c.restore();
  }
  // wainscot + floor boards
  c.fillStyle = '#3a2c20'; c.fillRect(0, 556, W, 44);
  c.fillStyle = '#54402c'; c.fillRect(0, 556, W, 6);
  const floor = c.createLinearGradient(0, 600, 0, 700);
  floor.addColorStop(0, '#6b4c30'); floor.addColorStop(1, '#4a3320');
  c.fillStyle = floor; c.fillRect(0, 600, W, 100);
  c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 2;
  for (let x = -200; x < W + 200; x += 110) {
    c.beginPath(); c.moveTo(x, 700); c.lineTo(x + 130, 600); c.stroke();
  }
  // rug
  c.save(); c.translate(640, 648);
  c.fillStyle = '#7a2e3a'; c.beginPath(); c.ellipse(0, 0, 330, 42, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 3;
  c.beginPath(); c.ellipse(0, 0, 300, 34, 0, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.ellipse(0, 0, 210, 22, 0, 0, Math.PI * 2); c.stroke();
  c.restore();
  // hanging lamp glow
  const glow = c.createRadialGradient(640, 150, 20, 640, 150, 560);
  glow.addColorStop(0, 'rgba(255,205,110,0.20)'); glow.addColorStop(1, 'rgba(255,205,110,0)');
  c.fillStyle = glow; c.fillRect(0, 56, W, 644);
  c.strokeStyle = '#141824'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(640, 56); c.lineTo(640, 104); c.stroke();
  c.fillStyle = '#1d2438';
  c.beginPath(); c.moveTo(596, 138); c.lineTo(684, 138); c.lineTo(656, 104); c.lineTo(624, 104); c.closePath(); c.fill();
  c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(640, 142, 13, 0, Math.PI * 2); c.fill();
}

function drawWindow(c, t) {
  const x = 44, y = 92, w = 176, h = 244;
  c.fillStyle = '#4a3320'; rr(c, x - 8, y - 8, w + 16, h + 16, 70); c.fill();
  const sky = c.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#0d1533'); sky.addColorStop(1, '#27406e');
  c.fillStyle = sky; rr(c, x, y, w, h, 62); c.fill();
  c.save(); rr(c, x, y, w, h, 62); c.clip();
  // stars (fixed pseudo-random)
  c.fillStyle = '#ffeec2';
  for (let i = 0; i < 46; i++) {
    const sx = x + ((i * 67) % w), sy = y + ((i * 41) % (h - 40));
    c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t / 900 + i));
    c.fillRect(sx, sy, 2.4, 2.4);
  }
  c.globalAlpha = 1;
  drawSymbol(c, 'moon', x + 118, y + 62, 30, '#f7e3ac');
  // rooftops + clock tower silhouette
  c.fillStyle = '#0a0f22';
  c.fillRect(x, y + h - 58, w, 58);
  c.beginPath(); c.moveTo(x + 8, y + h - 58); c.lineTo(x + 52, y + h - 96); c.lineTo(x + 96, y + h - 58); c.closePath(); c.fill();
  c.fillRect(x + 118, y + h - 138, 34, 138);
  c.beginPath(); c.moveTo(x + 112, y + h - 138); c.lineTo(x + 135, y + h - 176); c.lineTo(x + 158, y + h - 138); c.closePath(); c.fill();
  c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(x + 135, y + h - 112, 11, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#0a0f22'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(x + 135, y + h - 112); c.lineTo(x + 135, y + h - 120); c.stroke();
  c.beginPath(); c.moveTo(x + 135, y + h - 112); c.lineTo(x + 141, y + h - 108); c.stroke();
  c.restore();
  c.strokeStyle = '#4a3320'; c.lineWidth = 7;
  c.beginPath(); c.moveTo(x + w / 2, y + 6); c.lineTo(x + w / 2, y + h); c.stroke();
  c.beginPath(); c.moveTo(x + 4, y + h * 0.55); c.lineTo(x + w - 4, y + h * 0.55); c.stroke();
  // curtains
  c.fillStyle = '#7a2e3a';
  c.beginPath(); c.moveTo(x - 14, y - 14); c.quadraticCurveTo(x + 34, y + 90, x + 16, y + h + 22);
  c.lineTo(x - 18, y + h + 22); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(x + w + 14, y - 14); c.quadraticCurveTo(x + w - 34, y + 90, x + w - 16, y + h + 22);
  c.lineTo(x + w + 18, y + h + 22); c.closePath(); c.fill();
}

function drawBookshelf(c, state) {
  const x = 252, y = 116, w = 178, h = 444;
  c.fillStyle = '#3d2b1a'; rr(c, x, y, w, h, 6); c.fill();
  c.fillStyle = '#2c1f12'; rr(c, x + 10, y + 10, w - 20, h - 20, 4); c.fill();
  // Shelf 1: the clue shelf — 3 red, 1 teal, 4 gold among grey spines.
  const clue = ['#8a8f9a', RED, RED, RED, '#767c88', TEAL, '#8a8f9a', GOLD, GOLD, GOLD, GOLD, '#767c88'];
  const rows = [clue,
    ['#5d6e8a', '#7a5a7e', '#4e7a5e', '#8a6a4a', '#5d6e8a', '#7e4a4a', '#4a6a7a', '#6e7a4a', '#7a5a7e', '#5d6e8a'],
    ['#4e7a5e', '#8a6a4a', '#7e4a4a', '#5d6e8a', '#6e7a4a', '#4a6a7a', '#7a5a7e', '#8a6a4a', '#5d6e8a', '#4e7a5e'],
    ['#7a5a7e', '#5d6e8a', '#8a6a4a', '#4a6a7a', '#7e4a4a', '#6e7a4a', '#5d6e8a', '#7a5a7e', '#4e7a5e', '#8a6a4a']];
  rows.forEach((row, r) => {
    const sy = y + 22 + r * 104;
    let bx = x + 18;
    row.forEach((col, i) => {
      const bw = r === 0 ? 12 : 13.5, bh = 66 + ((i * 13 + r * 7) % 14);
      c.fillStyle = col; c.fillRect(bx, sy + 80 - bh, bw, bh);
      c.fillStyle = 'rgba(255,240,200,0.55)';
      c.fillRect(bx + 2, sy + 80 - bh + 8, bw - 4, 2.4);
      c.fillRect(bx + 2, sy + 80 - bh + 15, bw - 4, 2.4);
      bx += bw + 1.6;
    });
    c.fillStyle = '#54402c'; c.fillRect(x + 10, sy + 80, w - 20, 9);
  });
  if (state.flags.booksRead) {
    c.strokeStyle = GOLD; c.lineWidth = 2.5; rr(c, x + 12, y + 16, w - 24, 96, 6); c.stroke();
    text(c, '3 red · 1 teal · 4 gold', x + w / 2, y + 122, 15, GOLD, 'center', 'Georgia, serif', 'italic');
  }
}

function drawPainting(c, state) {
  const x = 462, y = 100, w = 188, h = 158;
  c.save();
  c.translate(x + w / 2, y + h / 2);
  c.rotate(state.flags.paintingStraight ? 0 : -0.045);
  c.fillStyle = '#8a6428'; rr(c, -w / 2, -h / 2, w, h, 4); c.fill();
  c.fillStyle = '#c9a24e'; rr(c, -w / 2 + 7, -h / 2 + 7, w - 14, h - 14, 3); c.fill();
  const sky = c.createLinearGradient(0, -h / 2, 0, h / 2);
  sky.addColorStop(0, '#16224d'); sky.addColorStop(0.65, '#5a4a7e'); sky.addColorStop(1, '#d98a4e');
  c.fillStyle = sky; c.fillRect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28);
  drawSymbol(c, 'moon', -52, -34, 21, '#f7e3ac');
  drawSymbol(c, 'star', 0, -44, 17, '#ffeec2');
  drawSymbol(c, 'sun', 54, -30, 20, '#ffb45e');
  c.strokeStyle = 'rgba(255,238,194,0.6)'; c.lineWidth = 2; c.setLineDash([4, 5]);
  c.beginPath(); c.moveTo(-34, -36); c.quadraticCurveTo(-16, -58, -8, -48); c.stroke();
  c.beginPath(); c.moveTo(10, -48); c.quadraticCurveTo(28, -56, 40, -38); c.stroke();
  c.setLineDash([]);
  c.fillStyle = '#101830';
  c.beginPath(); c.moveTo(-w / 2 + 14, h / 2 - 14);
  c.quadraticCurveTo(-30, 18, 8, h / 2 - 34);
  c.quadraticCurveTo(46, 26, w / 2 - 14, h / 2 - 14);
  c.closePath(); c.fill();
  c.restore();
  text(c, '“night yields to star, star to dawn”', x + w / 2, y + h + 16, 14.5, '#d8c9a3', 'center', 'Georgia, serif', 'italic');
}

function drawVentAndCabinet(c, state) {
  // vent
  const vx = 478, vy = 282;
  c.fillStyle = state.flags.ventOpen ? '#0d101c' : '#39415e';
  rr(c, vx, vy, 140, 52, 5); c.fill();
  c.strokeStyle = '#141824'; c.lineWidth = 3; rr(c, vx, vy, 140, 52, 5); c.stroke();
  if (!state.flags.ventOpen) {
    c.strokeStyle = '#20263e'; c.lineWidth = 5;
    for (let i = 0; i < 4; i++) {
      c.beginPath(); c.moveTo(vx + 14, vy + 11 + i * 11); c.lineTo(vx + 126, vy + 11 + i * 11); c.stroke();
    }
    c.fillStyle = '#c9cfdd';
    [[vx + 9, vy + 9], [vx + 131, vy + 9], [vx + 9, vy + 43], [vx + 131, vy + 43]].forEach(([sx, sy]) => {
      c.beginPath(); c.arc(sx, sy, 4, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#39415e'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(sx - 3, sy); c.lineTo(sx + 3, sy); c.stroke();
    });
  } else if (!has(state, 'silver-key') && !state.flags.cabinetOpen) {
    drawKey(c, vx + 70, vy + 27, 1, '#d7dde8');
  } else {
    text(c, 'vent — open', vx + 70, vy + 27, 14, '#8a93a8', 'center', 'Georgia, serif', 'italic');
  }
  // cabinet
  const x = 458, y = 352, w = 180, h = 228;
  c.fillStyle = '#3d2b1a'; rr(c, x, y, w, h, 6); c.fill();
  c.fillStyle = 'rgba(160,200,230,0.13)'; rr(c, x + 12, y + 12, w - 24, h - 24, 4); c.fill();
  c.strokeStyle = '#54402c'; c.lineWidth = 5; rr(c, x + 12, y + 12, w - 24, h - 24, 4); c.stroke();
  c.beginPath(); c.moveTo(x + w / 2, y + 12); c.lineTo(x + w / 2, y + h - 12); c.stroke();
  // shelves with jars, gears, clock faces
  [y + 86, y + 156].forEach(sy => { c.fillStyle = '#54402c'; c.fillRect(x + 14, sy, w - 28, 7); });
  drawSymbol(c, 'gear', x + 48, y + 52, 24, '#b08a4a');
  drawSymbol(c, 'gear', x + 96, y + 46, 17, '#8a9ab0');
  c.fillStyle = '#e9dfc8'; c.beginPath(); c.arc(x + 140, y + 50, 22, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#333'; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(x + 140, y + 50); c.lineTo(x + 140, y + 36); c.stroke();
  c.beginPath(); c.moveTo(x + 140, y + 50); c.lineTo(x + 150, y + 55); c.stroke();
  c.fillStyle = 'rgba(63,167,160,0.5)'; rr(c, x + 30, y + 112, 30, 44, 6); c.fill();
  c.fillStyle = 'rgba(201,79,79,0.5)'; rr(c, x + 70, y + 122, 26, 34, 6); c.fill();
  if (!has(state, 'crank') && !state.flags.clockWound) drawCrank(c, x + 128, y + 128, 1.15);
  drawSymbol(c, 'gear', x + 52, y + 196, 20, '#b08a4a');
  c.fillStyle = '#e9dfc8'; c.beginPath(); c.arc(x + 116, y + 196, 18, 0, Math.PI * 2); c.fill();
  if (state.flags.cabinetOpen) {
    c.strokeStyle = 'rgba(255,217,138,0.75)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x + w - 14, y + 14); c.lineTo(x + w + 26, y + 44); c.stroke();
    c.beginPath(); c.moveTo(x + w - 14, y + h - 14); c.lineTo(x + w + 26, y + h - 44); c.stroke();
  } else {
    c.fillStyle = GOLD; c.beginPath(); c.arc(x + w / 2 + 12, y + h / 2, 6, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#2c1f12'; c.beginPath(); c.arc(x + w / 2 + 12, y + h / 2 - 2, 2.6, 0, Math.PI * 2); c.fill();
    c.fillRect(x + w / 2 + 10.6, y + h / 2 - 2, 2.8, 6);
  }
}

export function drawKey(c, x, y, s = 1, color = GOLD) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = color; c.fillStyle = color; c.lineWidth = 4;
  c.beginPath(); c.arc(-16, 0, 9, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.moveTo(-8, 0); c.lineTo(24, 0); c.stroke();
  c.fillRect(14, 0, 4, 9); c.fillRect(22, 0, 4, 12);
  c.restore();
}

export function drawCrank(c, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = '#d7dde8'; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-18, 14); c.lineTo(2, 14); c.lineTo(2, -8); c.lineTo(20, -8); c.stroke();
  c.fillStyle = '#8a4a3a'; rr(c, 16, -14, 16, 12, 5); c.fill();
  c.fillStyle = GOLD; c.beginPath(); c.arc(-18, 14, 6, 0, Math.PI * 2); c.fill();
  c.restore();
}

function drawClock(c, state, t) {
  const x = 668, y = 92, w = 112, h = 488;
  c.fillStyle = '#33241a'; rr(c, x, y, w, h, 10); c.fill();
  c.fillStyle = '#453122'; rr(c, x + 8, y + 8, w - 16, h - 16, 8); c.fill();
  c.fillStyle = GOLD;
  [-1, 0, 1].forEach(i => { c.beginPath(); c.arc(x + w / 2 + i * 38, y + 2, 8, 0, Math.PI * 2); c.fill(); });
  // face
  const cx = x + w / 2, cy = y + 78;
  c.fillStyle = '#8a6428'; c.beginPath(); c.arc(cx, cy, 50, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#f3e9d2'; c.beginPath(); c.arc(cx, cy, 44, 0, Math.PI * 2); c.fill();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    text(c, String(i === 0 ? 12 : i), cx + Math.sin(a) * 34, cy - Math.cos(a) * 34, 13, '#33302a', 'center', 'Georgia, serif', 'bold');
  }
  const wound = state.flags.clockWound;
  const hour = wound ? 7 + 24 / 60 : 12, minute = wound ? 24 : 0;
  const ha = (hour % 12) * Math.PI / 6, ma = minute * Math.PI / 30;
  c.strokeStyle = '#22201c'; c.lineCap = 'round';
  c.lineWidth = 5; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(ha) * 24, cy - Math.cos(ha) * 24); c.stroke();
  c.lineWidth = 3.4; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(ma) * 36, cy - Math.cos(ma) * 36); c.stroke();
  c.fillStyle = RED; c.beginPath(); c.arc(cx, cy, 4.4, 0, Math.PI * 2); c.fill();
  if (wound) text(c, '7:24', cx, cy + 64, 19, GOLD, 'center', 'Georgia, serif', 'bold');
  // glass pendulum case
  c.fillStyle = 'rgba(13,16,28,0.85)'; rr(c, x + 20, y + 150, w - 40, 250, 8); c.fill();
  c.strokeStyle = '#8a6428'; c.lineWidth = 3; rr(c, x + 20, y + 150, w - 40, 250, 8); c.stroke();
  const swing = wound ? Math.sin(t / 480) * 0.34 : 0.1;
  const px = cx + Math.sin(swing) * 170, py = y + 150 + Math.cos(swing) * 170;
  c.strokeStyle = '#c9a24e'; c.lineWidth = 3.4;
  c.beginPath(); c.moveTo(cx, y + 150); c.lineTo(px, py); c.stroke();
  const bob = c.createRadialGradient(px - 6, py - 6, 3, px, py, 26);
  bob.addColorStop(0, '#ffe9a8'); bob.addColorStop(1, '#b8862e');
  c.fillStyle = bob; c.beginPath(); c.arc(px, py + 16, 24, 0, Math.PI * 2); c.fill();
  // weights + crank hole
  c.fillStyle = '#8a6428';
  c.fillRect(x + 30, y + 300, 11, 74); c.fillRect(x + w - 41, y + 330, 11, 74);
  c.fillStyle = '#141824'; c.beginPath(); c.arc(cx, y + 436, 8, 0, Math.PI * 2); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 2.4; c.beginPath(); c.arc(cx, y + 436, 8, 0, Math.PI * 2); c.stroke();
  if (wound) drawCrank(c, cx + 14, y + 436, 0.8);
  else text(c, 'crank?', cx, y + 462, 13, '#d8c9a3', 'center', 'Georgia, serif', 'italic');
}

function drawSafe(c, state) {
  const x = 798, y = 438, w = 104, h = 142;
  c.fillStyle = '#2a3040'; rr(c, x, y, w, h, 8); c.fill();
  c.strokeStyle = '#4a5468'; c.lineWidth = 4; rr(c, x + 6, y + 6, w - 12, h - 12, 6); c.stroke();
  const cx = x + w / 2, cy = y + 56;
  c.fillStyle = '#39415e'; c.beginPath(); c.arc(cx, cy, 34, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#c9cfdd'; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, 34, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5;
    text(c, String(i), cx + Math.sin(a) * 25, cy - Math.cos(a) * 25, 11, '#d7dde8', 'center', 'monospace', 'bold');
  }
  c.fillStyle = GOLD; c.beginPath();
  c.moveTo(cx, cy - 42); c.lineTo(cx - 6, cy - 32); c.lineTo(cx + 6, cy - 32); c.closePath(); c.fill();
  c.fillStyle = '#141824'; c.beginPath(); c.arc(cx, cy, 9, 0, Math.PI * 2); c.fill();
  text(c, state.flags.safeOpen ? 'OPEN' : state.safeDial.join(' – '), cx, y + 116, 17,
    state.flags.safeOpen ? '#7ee2a0' : INK, 'center', 'monospace', 'bold');
  if (state.flags.safeOpen && !has(state, 'brass-key') && !state.locks.brass) drawKey(c, cx, y + 96, 0.9);
}

function drawDesk(c, state) {
  const x = 64, y = 478, w = 356, h = 162;
  // papers, gears, tools on top
  c.fillStyle = '#4a3320'; rr(c, x, y + 34, w, 20, 4); c.fill();
  c.fillStyle = '#3d2b1a'; c.fillRect(x + 14, y + 54, 26, h - 54); c.fillRect(x + w - 40, y + 54, 26, h - 54);
  c.fillStyle = '#e9dfc8';
  c.save(); c.translate(x + 92, y + 22); c.rotate(-0.08); c.fillRect(-52, -16, 104, 34); c.restore();
  c.save(); c.translate(x + 210, y + 24); c.rotate(0.06); c.fillRect(-46, -14, 92, 30); c.restore();
  c.strokeStyle = '#8a7a5a'; c.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) {
    c.beginPath(); c.moveTo(x + 52, y + 14 + i * 9); c.lineTo(x + 128, y + 12 + i * 9); c.stroke();
  }
  drawSymbol(c, 'gear', x + 292, y + 20, 17, '#b08a4a');
  drawSymbol(c, 'gear', x + 326, y + 26, 12, '#8a9ab0');
  // desk lamp
  c.strokeStyle = '#22263a'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(x + 330, y + 34); c.lineTo(x + 306, y - 26); c.stroke();
  c.fillStyle = '#2e7a6e';
  c.beginPath(); c.moveTo(x + 282, y - 18); c.lineTo(x + 330, y - 18); c.lineTo(x + 316, y - 44); c.lineTo(x + 296, y - 44); c.closePath(); c.fill();
  const lg = c.createRadialGradient(x + 306, y - 10, 4, x + 306, y - 10, 130);
  lg.addColorStop(0, 'rgba(255,217,138,0.35)'); lg.addColorStop(1, 'rgba(255,217,138,0)');
  c.fillStyle = lg; c.fillRect(x + 170, y - 90, 280, 190);
  // drawer
  const dx = x + 96, dy = y + 66, dw = 196, dh = 62;
  c.fillStyle = state.flags.drawerOpen ? '#5d4430' : '#453122';
  rr(c, dx, dy + (state.flags.drawerOpen ? 14 : 0), dw, dh, 5); c.fill();
  c.strokeStyle = '#2c1f12'; c.lineWidth = 3;
  rr(c, dx, dy + (state.flags.drawerOpen ? 14 : 0), dw, dh, 5); c.stroke();
  if (state.flags.drawerOpen) {
    c.fillStyle = '#14100c'; c.fillRect(dx + 6, dy - 2, dw - 12, 20);
    if (!has(state, 'screwdriver')) {
      c.save(); c.translate(dx + dw / 2, dy + 8); c.rotate(-0.06);
      c.fillStyle = RED; rr(c, -44, -6, 40, 12, 6); c.fill();
      c.fillStyle = '#d7dde8'; c.fillRect(-4, -3, 48, 6);
      c.restore();
    }
  }
  c.strokeStyle = GOLD; c.lineWidth = 4;
  c.beginPath(); c.arc(dx + dw / 2, dy + (state.flags.drawerOpen ? 14 : 0) + dh / 2, 13, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  // stool + plant
  c.fillStyle = '#54402c'; c.beginPath(); c.ellipse(x + 70, y + 128, 40, 12, 0, 0, Math.PI * 2); c.fill();
  c.fillRect(x + 62, y + 128, 7, 34); c.fillRect(x + 76, y + 128, 7, 34);
}

function drawDoor(c, state, t) {
  const x = 928, y = 92, w = 224, h = 488;
  const open = locksOpen(state) === 3;
  // frame + light beyond
  c.fillStyle = '#2c1f12'; rr(c, x - 12, y - 12, w + 24, h + 12, 8); c.fill();
  if (open) {
    const dawn = c.createLinearGradient(0, y, 0, y + h);
    dawn.addColorStop(0, '#ffe9b0'); dawn.addColorStop(0.55, '#ffb45e'); dawn.addColorStop(1, '#e87a4e');
    c.fillStyle = dawn; c.fillRect(x, y, w, h);
    drawSymbol(c, 'sun', x + w / 2, y + 190, 52, '#fff3cf');
    c.fillStyle = 'rgba(90,40,30,0.85)';
    c.beginPath(); c.moveTo(x, y + h); c.quadraticCurveTo(x + 70, y + h - 90, x + 130, y + h - 40);
    c.quadraticCurveTo(x + 180, y + h - 70, x + w, y + h - 30); c.lineTo(x + w, y + h); c.closePath(); c.fill();
    // door swung inward, foreshortened on the left
    c.fillStyle = '#4a3320';
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 58, y + 34); c.lineTo(x + 58, y + h - 30); c.lineTo(x, y + h); c.closePath(); c.fill();
    c.strokeStyle = '#2c1f12'; c.lineWidth = 3; c.stroke();
    text(c, 'DAWN — YOU ARE OUT', x + w / 2 + 18, y + 84, 21, '#5a2c18', 'center', 'Georgia, serif', 'bold');
    return;
  }
  const wood = c.createLinearGradient(x, y, x + w, y);
  wood.addColorStop(0, '#5d4030'); wood.addColorStop(0.5, '#6e4c36'); wood.addColorStop(1, '#523828');
  c.fillStyle = wood; c.fillRect(x, y, w, h);
  c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 2.4;
  for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x + i * w / 4, y); c.lineTo(x + i * w / 4, y + h); c.stroke(); }
  [[x + 22, y + 26, w - 44, 128], [x + 22, y + 416, w - 44, 52]].forEach(([px, py, pw, ph]) => {
    c.strokeStyle = '#3d2b1a'; c.lineWidth = 5; rr(c, px, py, pw, ph, 6); c.stroke();
    c.strokeStyle = 'rgba(255,220,160,0.25)'; c.lineWidth = 2; rr(c, px + 7, py + 7, pw - 14, ph - 14, 5); c.stroke();
  });
  text(c, '✦ THREE LOCKS ✦', x + w / 2, y + 56, 19, GOLD, 'center', 'Georgia, serif', 'bold');
  text(c, 'no one leaves before dawn', x + w / 2, y + 84, 14, '#e8d9b8', 'center', 'Georgia, serif', 'italic');
  drawSymbol(c, 'gear', x + w / 2, y + 122, 20, '#c9a24e');

  // Lock plates
  const plates = [
    { key: 'keypad', y: 196, h: 104, title: 'LOCK 1 · KEYPAD' },
    { key: 'brass', y: 322, h: 84, title: 'LOCK 2 · BRASS KEY' },
    { key: 'symbols', y: 428, h: 84, title: 'LOCK 3 · SYMBOLS' },
  ];
  plates.forEach(p => {
    const done = state.locks[p.key];
    c.fillStyle = done ? '#274d38' : '#232a44';
    rr(c, x + 18, p.y, w - 36, p.h, 10); c.fill();
    c.strokeStyle = done ? '#7ee2a0' : GOLD; c.lineWidth = 3;
    rr(c, x + 18, p.y, w - 36, p.h, 10); c.stroke();
    text(c, p.title, x + 30, p.y + 17, 14.5, done ? '#7ee2a0' : GOLD, 'left', 'Georgia, serif', 'bold');
    text(c, done ? '✓ OPEN' : '🔒', x + w - 34, p.y + 17, 13, done ? '#7ee2a0' : '#ff9a8a', 'center', 'Georgia, serif', 'bold');
  });
  // keypad mini
  const kx = x + 40, ky = 196 + 34;
  c.fillStyle = '#0d101c'; rr(c, kx, ky, 92, 26, 4); c.fill();
  text(c, state.locks.keypad ? '0 7 2 4 ✓' : (state.keypadEntry.padEnd(4, '·').split('').join(' ')),
    kx + 46, ky + 14, 17, state.locks.keypad ? '#7ee2a0' : '#8ae2ff', 'center', 'monospace', 'bold');
  for (let r = 0; r < 2; r++) for (let col = 0; col < 5; col++) {
    c.fillStyle = '#39415e'; rr(c, kx + col * 19, ky + 32 + r * 17, 15, 13, 3); c.fill();
  }
  text(c, 'click to type', x + w - 52, 196 + 72, 13, '#d8c9a3', 'center', 'Georgia, serif', 'italic');
  // brass keyhole
  const bx = x + 66, by = 322 + 52;
  c.fillStyle = '#c9a24e'; c.beginPath(); c.arc(bx, by, 21, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#8a6428'; c.beginPath(); c.arc(bx, by, 16, 0, Math.PI * 2); c.fill();
  if (state.locks.brass) drawKey(c, bx + 8, by, 0.85);
  else {
    c.fillStyle = '#14100c'; c.beginPath(); c.arc(bx, by - 4, 5.4, 0, Math.PI * 2); c.fill();
    c.fillRect(bx - 3, by - 4, 6, 13);
  }
  text(c, state.locks.brass ? 'the brass key turned' : has(state, 'brass-key') ? 'click: use brass key' : 'a keyhole, waiting',
    x + 150, by, 14.5, '#e8d9b8', 'center', 'Georgia, serif', 'italic');
  // symbol dials mini
  state.symbolDial.forEach((s, i) => {
    const sx = x + 62 + i * 52, sy = 428 + 54;
    c.fillStyle = '#0d101c'; c.beginPath(); c.arc(sx, sy, 21, 0, Math.PI * 2); c.fill();
    c.strokeStyle = state.locks.symbols ? '#7ee2a0' : GOLD; c.lineWidth = 2.6;
    c.beginPath(); c.arc(sx, sy, 21, 0, Math.PI * 2); c.stroke();
    drawSymbol(c, s, sx, sy, 13, state.locks.symbols ? '#7ee2a0' : GOLD);
  });
  // knob
  c.fillStyle = GOLD; c.beginPath(); c.arc(x + w - 30, y + 262, 10, 0, Math.PI * 2); c.fill();
}

function drawHud(c, state) {
  c.fillStyle = '#12172a'; c.fillRect(0, 0, W, 56);
  c.fillStyle = GOLD; c.fillRect(0, 56, W, 3);
  text(c, "THE CLOCKMAKER'S LAST HOUR", 24, 29, 21, INK, 'left', 'Georgia, serif', 'bold');
  const mm = Math.floor(Math.max(0, state.timeLeft) / 60);
  const ss = Math.floor(Math.max(0, state.timeLeft) % 60);
  const urgent = state.timeLeft < 60 && state.screen === 'room';
  c.fillStyle = urgent ? '#4d1f24' : '#1d2438'; rr(c, 520, 8, 150, 40, 8); c.fill();
  c.strokeStyle = urgent ? RED : GOLD; c.lineWidth = 2; rr(c, 520, 8, 150, 40, 8); c.stroke();
  text(c, `⏱ ${mm}:${String(ss).padStart(2, '0')}`, 595, 29, 24, urgent ? '#ff9a8a' : INK, 'center', 'monospace', 'bold');
  // lock checklist
  const items = [['keypad', 'Keypad'], ['brass', 'Brass key'], ['symbols', 'Symbols']];
  items.forEach(([k, label], i) => {
    const x = 700 + i * 128, done = state.locks[k];
    c.fillStyle = done ? '#274d38' : '#1d2438'; rr(c, x, 10, 118, 36, 8); c.fill();
    c.strokeStyle = done ? '#7ee2a0' : '#4a5468'; c.lineWidth = 2; rr(c, x, 10, 118, 36, 8); c.stroke();
    text(c, `${done ? '✓' : '🔒'} ${label}`, x + 59, 29, 15.5, done ? '#7ee2a0' : '#c9cfdd', 'center', 'Georgia, serif', 'bold');
  });
  text(c, `SCORE ${score(state)}`, 1256, 29, 17, GOLD, 'right', 'monospace', 'bold');
}

const ITEM_LABELS = {
  'screwdriver': 'Screwdriver', 'silver-key': 'Silver key',
  'crank': 'Crank handle', 'brass-key': 'Brass key',
};

function drawItemIcon(c, item, x, y) {
  if (item === 'screwdriver') {
    c.save(); c.translate(x, y); c.rotate(-0.5);
    c.fillStyle = RED; rr(c, -26, -6, 26, 12, 6); c.fill();
    c.fillStyle = '#d7dde8'; c.fillRect(0, -3, 28, 6);
    c.restore();
  } else if (item === 'silver-key') drawKey(c, x, y, 0.95, '#d7dde8');
  else if (item === 'brass-key') drawKey(c, x, y, 0.95, GOLD);
  else if (item === 'crank') drawCrank(c, x, y, 0.95);
}

function drawBottomBar(c, state) {
  c.fillStyle = '#12172a'; c.fillRect(0, 700, W, 100);
  c.fillStyle = GOLD; c.fillRect(0, 700, W, 3);
  text(c, 'INVENTORY', 24, 720, 13, '#9aa5bd', 'left', 'Georgia, serif', 'bold');
  for (let i = 0; i < 4; i++) {
    const x = 24 + i * 108, y = 734;
    c.fillStyle = '#1d2438'; rr(c, x, y, 98, 54, 8); c.fill();
    c.strokeStyle = '#39415e'; c.lineWidth = 2; rr(c, x, y, 98, 54, 8); c.stroke();
    const item = state.inventory[i];
    if (item) {
      drawItemIcon(c, item, x + 49, y + 20);
      text(c, ITEM_LABELS[item], x + 49, y + 44, 12.5, INK, 'center', 'Georgia, serif');
    } else {
      text(c, '· · ·', x + 49, y + 28, 16, '#4a5468', 'center');
    }
  }
  // message
  c.fillStyle = '#1d2438'; rr(c, 472, 714, 560, 72, 10); c.fill();
  c.strokeStyle = '#39415e'; c.lineWidth = 2; rr(c, 472, 714, 560, 72, 10); c.stroke();
  wrapText(c, state.message, 492, 750, 520, 18.5, INK);
  // hint button
  const hx = 1056, hy = 714;
  c.fillStyle = state.hintsLeft > 0 ? '#3a2c5a' : '#1d2438'; rr(c, hx, hy, 200, 72, 10); c.fill();
  c.strokeStyle = '#8a7ae2'; c.lineWidth = 2.4; rr(c, hx, hy, 200, 72, 10); c.stroke();
  text(c, `💡 HINT  (H)`, hx + 100, hy + 26, 19, '#d8ccff', 'center', 'Georgia, serif', 'bold');
  text(c, `${state.hintsLeft} left · −75 pts`, hx + 100, hy + 52, 14, '#b3a8dd', 'center', 'Georgia, serif');
}

export function wrapText(c, s, x, cy, maxW, size, color) {
  c.font = `${size}px Georgia, serif`;
  const words = s.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    if (c.measureText(line + ' ' + w).width > maxW && line) { lines.push(line); line = w; }
    else line = line ? line + ' ' + w : w;
  }
  if (line) lines.push(line);
  lines.slice(0, 3).forEach((l, i) => {
    text(c, l, x, cy + (i - (Math.min(lines.length, 3) - 1) / 2) * (size + 5), size, color, 'left');
  });
}

export function drawRoom(c, state, t) {
  drawWallAndFloor(c);
  drawWindow(c, t);
  drawBookshelf(c, state);
  drawPainting(c, state);
  drawVentAndCabinet(c, state);
  drawClock(c, state, t);
  drawSafe(c, state);
  drawDesk(c, state);
  drawDoor(c, state, t);
  // hover / keyboard focus highlight + label
  const active = HOTSPOTS.find(h => h.id === state.hover) ||
    (state.screen === 'room' && !state.panel ? HOTSPOTS[state.focusIdx % HOTSPOTS.length] : null);
  if (active && state.screen === 'room' && !state.panel) {
    c.strokeStyle = 'rgba(255,217,138,0.95)'; c.lineWidth = 3;
    c.setLineDash([8, 6]); rr(c, active.x - 4, active.y - 4, active.w + 8, active.h + 8, 10); c.stroke();
    c.setLineDash([]);
    const label = active.label;
    c.font = 'bold 16px Georgia, serif';
    const tw = c.measureText(label).width + 24;
    const lx = Math.min(Math.max(active.x + active.w / 2 - tw / 2, 8), W - tw - 8);
    const ly = Math.max(active.y - 40, 66);
    c.fillStyle = 'rgba(13,16,28,0.92)'; rr(c, lx, ly, tw, 30, 8); c.fill();
    c.strokeStyle = GOLD; c.lineWidth = 1.8; rr(c, lx, ly, tw, 30, 8); c.stroke();
    text(c, label, lx + tw / 2, ly + 16, 16, INK, 'center', 'Georgia, serif', 'bold');
  }
  drawHud(c, state);
  drawBottomBar(c, state);
}

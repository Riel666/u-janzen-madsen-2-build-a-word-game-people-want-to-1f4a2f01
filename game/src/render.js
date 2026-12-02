// Wordlink — Chain Reaction: canvas rendering.
// The board is one screen: the rack of tiles, the word being built, the chain
// panel, the timer, the score, and the words already played.
import { FIELD, GAME, LETTER_VALUES, PALETTE } from './config.js';
import { SCREEN_DONE, SCREEN_PLAY, SCREEN_TITLE, currentWord } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.hudPanel;
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
}

export function tileRect(index) {
  const size = 104;
  const gap = 16;
  const total = GAME.tiles * size + (GAME.tiles - 1) * gap;
  const x0 = (FIELD.width - total) / 2;
  return { x: x0 + index * (size + gap), y: 470, size };
}

function fmtTime(t) {
  const s = Math.max(0, Math.ceil(t));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** One letter tile: the letter big, its value small in the corner. */
function drawTile(ctx, world, index) {
  const r = tileRect(index);
  const picked = world.picked.includes(index);
  const last = world.lastWord;
  const letter = world.tiles[index];
  const shared = last && last.includes(letter);
  ctx.fillStyle = picked ? PALETTE.tileShared : PALETTE.tile;
  if (picked) ctx.globalAlpha = 0.55;
  roundRect(ctx, r.x, r.y, r.size, r.size, 14);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#1b2530';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 58px system-ui, sans-serif';
  ctx.fillText(letter, r.x + r.size / 2, r.y + r.size / 2 - 4);
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText(String(LETTER_VALUES[letter]), r.x + r.size - 18, r.y + r.size - 18);
  if (shared && !picked) {
    ctx.strokeStyle = PALETTE.accent;
    ctx.lineWidth = 4;
    roundRect(ctx, r.x + 3, r.y + 3, r.size - 6, r.size - 6, 12);
    ctx.stroke();
  }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function drawWordBar(ctx, world) {
  const word = currentWord(world);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText(word || '—', FIELD.width / 2, 420);
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillStyle = '#c8d2e0';
  const hint = world.lastWord
    ? `Link it: share a letter with ${world.lastWord} — shared letters score double`
    : 'First word is free — any word in the list, 3+ letters';
  ctx.fillText(hint, FIELD.width / 2, 452);
  ctx.textAlign = 'left';
}

function drawTimer(ctx, world) {
  const w = FIELD.width - 80;
  const frac = Math.max(0, world.timeLeft / GAME.roundSeconds);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, 40, 96, w, 22, 11);
  ctx.fill();
  ctx.fillStyle = frac < 0.2 ? PALETTE.bad : PALETTE.accent;
  roundRect(ctx, 40, 96, Math.max(22, w * frac), 22, 11);
  ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(fmtTime(world.timeLeft), FIELD.width / 2, 88);
  ctx.textAlign = 'left';
}

function drawHud(ctx, world) {
  // Score, top left; chain, top right.
  panel(ctx, 40, 16, 300, 66);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 32px system-ui, sans-serif';
  ctx.fillText(`SCORE ${world.score}`, 58, 58);
  panel(ctx, FIELD.width - 340, 16, 300, 66);
  ctx.textAlign = 'right';
  ctx.fillStyle = world.chain > 1 ? PALETTE.accent : PALETTE.text;
  ctx.fillText(world.chain > 0 ? `CHAIN ${world.chain}  x${(1 + GAME.chainStep * Math.min(world.chain, GAME.chainCap)).toFixed(2)}` : 'CHAIN 0', FIELD.width - 58, 58);
  ctx.textAlign = 'left';
  drawTimer(ctx, world);
  // Words played, left column.
  ctx.fillStyle = '#c8d2e0';
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillText('PLAYED', 40, 660);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '21px system-ui, sans-serif';
  const played = world.wordsPlayed.slice(-8);
  played.forEach((entry, i) => {
    ctx.fillText(`${entry.word}  +${entry.points}`, 40, 690 + i * 26);
  });
  // Feedback message under the tiles.
  if (world.message && world.timeLeft > world.messageUntil) {
    ctx.textAlign = 'center';
    ctx.fillStyle = world.messageGood ? PALETTE.good : PALETTE.bad;
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText(world.message, FIELD.width / 2, 620);
    ctx.textAlign = 'left';
  }
  // Controls, bottom right.
  ctx.fillStyle = '#c8d2e0';
  ctx.font = '17px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Click tiles or type letters • Enter scores • Backspace undo • N new tile (−3s) • R restarts', FIELD.width - 40, 782);
  ctx.textAlign = 'left';
}

function overlay(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(8,14,26,0.88)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  panel(ctx, FIELD.width / 2 - 380, 130, 760, 420);
  ctx.textAlign = 'center';
  ctx.fillStyle = accent || PALETTE.text;
  ctx.font = 'bold 46px system-ui, sans-serif';
  ctx.fillText(title, FIELD.width / 2, 200);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '21px system-ui, sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, FIELD.width / 2, 252 + i * 34));
  ctx.textAlign = 'left';
}

function drawTitle(ctx) {
  overlay(ctx, 'WORDLINK', [
    'Chain Reaction — a 90-second word sprint with one twist.',
    '',
    'Build words from 7 letter tiles. Every new word must share',
    'a letter with the last word — shared letters score double,',
    'and the chain multiplier grows with every linked word.',
    '',
    'Click tiles or type letters • Enter scores the word',
    'Backspace undoes a letter • N draws a new tile (−3s)',
    'R restarts • Enter to play',
  ], PALETTE.accent);
}

function drawDone(ctx, world) {
  const rows = world.wordsPlayed.slice(-4).map((e) => `${e.word}   +${e.points}`);
  overlay(ctx, 'TIME!', [
    `Final score: ${world.score}   •   Best chain: ${world.bestChain}   •   Words: ${world.wordsPlayed.length}`,
    '',
    ...rows,
    '',
    'Press R to play another round.',
  ], world.score >= 100 ? PALETTE.good : PALETTE.accent);
}

/** Draw one frame. */
export function draw(ctx, world) {
  ctx.fillStyle = PALETTE.board;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.boardDark;
  for (let i = 0; i < 40; i += 1) {
    const x = (i * 197) % FIELD.width;
    const y = (i * 131) % FIELD.height;
    ctx.globalAlpha = 0.12;
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText('AaBbCc', x, y);
  }
  ctx.globalAlpha = 1;
  if (world.screen === SCREEN_TITLE) {
    drawTitle(ctx);
    return;
  }
  drawHud(ctx, world);
  drawWordBar(ctx, world);
  for (let i = 0; i < GAME.tiles; i += 1) drawTile(ctx, world, i);
  if (world.screen === SCREEN_DONE) drawDone(ctx, world);
}

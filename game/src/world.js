// Wordlink — Chain Reaction: the round state and the rules.
// One fixed step (STEP) advances the world; rendering only reads it.
import { GAME, LETTER_BAG, LETTER_VALUES } from './config.js';
import { isWord } from './words.js';

export const STEP = 1 / 60;
export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_DONE = 'done';

/** mulberry32: a small seeded RNG, so the screenshot scenes are repeatable. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createWorld(seed) {
  const world = {
    seed: seed || 1,
    rng: mulberry32(seed || 1),
    screen: SCREEN_TITLE,
    tiles: [],
    picked: [],
    timeLeft: GAME.roundSeconds,
    score: 0,
    chain: 0,
    bestChain: 0,
    lastWord: '',
    wordsPlayed: [],
    message: '',
    messageGood: true,
    messageUntil: 0,
    best: 0,
  };
  resetRound(world);
  return world;
}

export function drawTile(world) {
  return LETTER_BAG[Math.floor(world.rng() * LETTER_BAG.length)];
}

/** Deal a fresh rack of 7 tiles. */
export function resetRound(world) {
  world.tiles = [];
  for (let i = 0; i < GAME.tiles; i += 1) world.tiles.push(drawTile(world));
  world.picked = [];
  world.timeLeft = GAME.roundSeconds;
  world.score = 0;
  world.chain = 0;
  world.bestChain = 0;
  world.lastWord = '';
  world.wordsPlayed = [];
  world.message = '';
  world.messageUntil = 0;
}

/** The word currently picked, as a string. */
export function currentWord(world) {
  return world.picked.map((i) => world.tiles[i]).join('');
}

/** Letters shared between two words (each letter counted once per word). */
export function sharedLetters(a, b) {
  const setB = new Set(b.split(''));
  const seen = new Set();
  const shared = [];
  for (const ch of a) {
    if (setB.has(ch) && !seen.has(ch)) { seen.add(ch); shared.push(ch); }
  }
  return shared;
}

/** Can `word` be spelled from the current rack (each tile once)? */
export function spellable(world, word) {
  const rack = [...world.tiles];
  for (const ch of word) {
    const i = rack.indexOf(ch);
    if (i === -1) return false;
    rack.splice(i, 1);
  }
  return true;
}

function setMessage(world, text, good) {
  world.message = text;
  world.messageGood = good;
  world.messageUntil = world.timeLeft - 2.5;
}

/** Pick tile `i` into the current word (or unpick it if it is last). */
export function pickTile(world, i) {
  if (world.screen !== SCREEN_PLAY) return;
  const at = world.picked.indexOf(i);
  if (at !== -1) {
    if (at === world.picked.length - 1) world.picked.pop();
    return;
  }
  if (world.picked.length >= GAME.maxWord) return;
  world.picked.push(i);
}

/** Remove the last picked letter. */
export function backspace(world) {
  world.picked.pop();
}

/** Draw a fresh tile over a random one, for 3 seconds of the clock: the way
 * out when no word can be linked from the rack. */
export function newTile(world) {
  if (world.screen !== SCREEN_PLAY || world.timeLeft <= 3) return false;
  const i = Math.floor(world.rng() * GAME.tiles);
  world.tiles[i] = drawTile(world);
  world.picked = [];
  world.timeLeft -= 3;
  setMessage(world, 'New tile (−3s).', true);
  return true;
}

/** Score for a word: letter values, shared letters doubled, chain multiplier. */
export function scoreWord(world, word) {
  const shared = world.lastWord ? sharedLetters(word, world.lastWord) : [];
  let base = 0;
  for (const ch of word) {
    base += LETTER_VALUES[ch] * (shared.includes(ch) ? 2 : 1);
  }
  const mult = 1 + GAME.chainStep * Math.min(world.chain, GAME.chainCap);
  return { points: Math.round(base * mult), shared, mult };
}

/** Submit the picked word. Returns true when it scores. */
export function submitWord(world) {
  const word = currentWord(world);
  if (word.length < GAME.minWord) {
    setMessage(world, `Too short — words need ${GAME.minWord}+ letters.`, false);
    return false;
  }
  if (!isWord(word)) {
    setMessage(world, `"${word}" is not in the word list.`, false);
    return false;
  }
  if (world.lastWord) {
    const shared = sharedLetters(word, world.lastWord);
    if (shared.length === 0) {
      setMessage(world, `Link it! Share a letter with ${world.lastWord}.`, false);
      return false;
    }
  }
  const { points, shared, mult } = scoreWord(world, word);
  world.score += points;
  world.chain += 1;
  if (world.chain > world.bestChain) world.bestChain = world.chain;
  world.wordsPlayed.push({ word, points, chain: world.chain });
  world.lastWord = word;
  const used = [...world.picked];
  world.picked = [];
  for (const i of used) world.tiles[i] = drawTile(world);
  // The chain must stay playable: at least one tile on the rack has to link
  // to the word just played, or the next word is impossible by luck alone.
  // If the fresh tiles hold no letter of it, force one to carry one.
  if (!world.tiles.some((t) => word.includes(t))) {
    const slot = used[Math.floor(world.rng() * used.length)];
    world.tiles[slot] = word[Math.floor(world.rng() * word.length)];
  }
  const chainNote = world.chain > 1 ? ` — chain x${mult.toFixed(2)}` : '';
  const sharedNote = shared.length ? ` (${shared.join('')} x2)` : '';
  setMessage(world, `+${points}  ${word}${sharedNote}${chainNote}`, true);
  return true;
}

/** Advance the world one fixed step. */
export function stepWorld(world, dt) {
  if (world.screen !== SCREEN_PLAY) return;
  world.timeLeft -= dt;
  if (world.timeLeft <= 0) {
    world.timeLeft = 0;
    world.screen = SCREEN_DONE;
    if (world.score > world.best) world.best = world.score;
  }
}

export function playerScore(world) {
  return world.score;
}

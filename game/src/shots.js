// Wordlink — Chain Reaction: staged screenshot scenes behind ?shot=start|play|end.
// Each scene plays the real rules forward from a fresh rack with a fixed
// seed, driven by an autopilot that picks the best-scoring word it can spell,
// so every frame is what a real round looks like.
import { STEP, SCREEN_DONE, SCREEN_PLAY, SCREEN_TITLE, createWorld, newTile, pickTile, spellable, submitWord } from './world.js';
import { WORDS } from './words.js';

const PLAY_WORDS = 3;

/** The best word the autopilot can play now: valid, spellable, linked. */
function bestWord(world) {
  let best = null;
  let bestScore = -1;
  for (const word of WORDS) {
    if (word.length < 3 || word.length > 7) continue;
    if (!spellable(world, word)) continue;
    if (world.lastWord) {
      const shared = word.split('').some((ch) => world.lastWord.includes(ch));
      if (!shared) continue;
    }
    let value = 0;
    for (const ch of word) value += 1;
    const score = value * 10 + word.length;
    if (score > bestScore) { bestScore = score; best = word; }
  }
  return best;
}

/** Pick the tiles for `word` and submit it, letter by letter. */
function playWord(world, word) {
  const rack = [...world.tiles];
  for (const ch of word) {
    const i = rack.indexOf(ch);
    pickTile(world, i);
    rack[i] = '';
  }
  return submitWord(world);
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * start: the title screen. play: mid-round, three words played, the chain
 * running. end: the results screen after a full 90-second round.
 */
export function stageShot(name, seed) {
  const world = createWorld(seed || 1);
  if (name !== 'play' && name !== 'end') {
    return { world, screen: SCREEN_TITLE };
  }
  world.screen = SCREEN_PLAY;
  const target = name === 'end' ? Infinity : PLAY_WORDS;
  let played = 0;
  let guard = 0;
  while (played < target && guard < 400) {
    guard += 1;
    let word = bestWord(world);
    if (!word) {
      // Stuck: draw fresh tiles until a word links again, or give up.
      let tries = 0;
      while (!word && tries < 5) {
        if (!newTile(world)) break;
        tries += 1;
        word = bestWord(world);
      }
    }
    if (!word) break;
    if (playWord(world, word)) played += 1;
    else break;
    // Let a few seconds pass between words, as a player would.
    for (let i = 0; i < 4 / STEP; i += 1) {
      if (world.screen === SCREEN_DONE) break;
      stepWorldTime(world);
    }
    if (world.screen === SCREEN_DONE) break;
  }
  if (name === 'end') {
    // Run the clock out.
    while (world.screen !== SCREEN_DONE) stepWorldTime(world);
  }
  return { world, screen: world.screen === SCREEN_DONE ? SCREEN_DONE : SCREEN_PLAY };
}

/** Advance the clock one step (a tiny local step: the world has no input). */
function stepWorldTime(world) {
  world.timeLeft -= STEP;
  if (world.timeLeft <= 0) {
    world.timeLeft = 0;
    world.screen = SCREEN_DONE;
    if (world.score > world.best) world.best = world.score;
  }
}

// Wordlink — Chain Reaction: entry point.
// A ?shot=start|play|end URL stages one honest scene and paints it once,
// then sets window.__shotReady so a headless browser can screenshot it.
import { FIELD } from './config.js';
import { createInput, consumeEdges } from './input.js';
import { clickSound, rejectSound, scoreSound, unlockAudio } from './audio.js';
import { draw } from './render.js';
import { stageShot } from './shots.js';
import { SCREEN_DONE, SCREEN_PLAY, SCREEN_TITLE, backspace, createWorld, currentWord, newTile, pickTile, resetRound, stepWorld, submitWord } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = FIELD.width;
canvas.height = FIELD.height;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  const seed = Number(params.get('seed') || '1');
  const staged = stageShot(shot, seed);
  draw(ctx, staged.world);
  window.__shotReady = true;
} else {
  const world = createWorld(20261202);
  const actions = {
    pickTile(i) {
      if (world.screen !== SCREEN_PLAY) return;
      const before = currentWord(world).length;
      pickTile(world, i);
      if (currentWord(world).length !== before) clickSound();
    },
    typeLetter(letter) {
      if (world.screen !== SCREEN_PLAY) return;
      const free = world.tiles.findIndex((t, i) => t === letter && !world.picked.includes(i));
      if (free !== -1) actions.pickTile(free);
    },
    backspace() {
      backspace(world);
    },
    newTile() {
      newTile(world);
    },
    submit() {
      if (world.screen !== SCREEN_PLAY) return;
      if (submitWord(world)) scoreSound(world.chain);
      else rejectSound();
    },
  };
  const input = createInput(canvas, world, actions);

  let last = performance.now();
  let acc = 0;
  const STEP = 1 / 60;
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    acc += dt;
    const edges = consumeEdges(input);
    if (edges.start) unlockAudio();
    if (edges.restart || (world.screen === SCREEN_DONE && edges.start)) {
      resetRound(world);
      world.screen = SCREEN_TITLE;
    }
    if (world.screen === SCREEN_TITLE && edges.start) {
      resetRound(world);
      world.screen = SCREEN_PLAY;
      unlockAudio();
    }
    while (acc >= STEP) {
      stepWorld(world, STEP);
      acc -= STEP;
    }
    draw(ctx, world);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

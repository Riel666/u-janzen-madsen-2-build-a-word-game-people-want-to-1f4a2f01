// Wordlink — Chain Reaction: keyboard and mouse input.
// Typing a letter picks the first free tile showing it; Enter scores the
// word; Backspace undoes a letter; R restarts; clicking a tile picks it.
import { tileRect } from './render.js';

export function createInput(canvas, world, actions) {
  const state = { restart: false, start: false };
  const down = (e) => {
    if (e.code === 'KeyR') { state.restart = true; return; }
    if (e.code === 'Enter' || e.code === 'Space') {
      if (world.screen === 'title') state.start = true;
      else actions.submit();
      e.preventDefault();
      return;
    }
    if (e.code === 'Backspace') { actions.backspace(); e.preventDefault(); return; }
    if (e.code === 'KeyN') { actions.newTile(); return; }
    if (/^Key[A-Z]$/.test(e.code)) {
      actions.typeLetter(e.code.slice(3));
      e.preventDefault();
    }
  };
  const click = (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);
    for (let i = 0; i < 7; i += 1) {
      const r = tileRect(i);
      if (x >= r.x && x <= r.x + r.size && y >= r.y && y <= r.y + r.size) {
        actions.pickTile(i);
        return;
      }
    }
  };
  window.addEventListener('keydown', down);
  canvas.addEventListener('click', click);
  return state;
}

/** Edge-triggered flags: read once per frame, then cleared by main.js. */
export function consumeEdges(state) {
  const edges = { restart: state.restart, start: state.start };
  state.restart = false;
  state.start = false;
  return edges;
}

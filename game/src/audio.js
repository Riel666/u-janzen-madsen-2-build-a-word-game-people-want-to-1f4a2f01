// Wordlink — Chain Reaction: tiny WebAudio sound.
// A soft click for a picked tile, a two-note chime for a scored word, and a
// low buzz for a rejected one. No audio files.
let ctx = null;

function ensure() {
  if (ctx) return true;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    return true;
  } catch {
    return false;
  }
}

/** Call from the first key press: browsers need a gesture to start audio. */
export function unlockAudio() {
  if (ensure() && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

function tone(freq, seconds, when, type) {
  if (!ensure()) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type || 'sine';
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.14, ctx.currentTime + when);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + seconds);
  o.connect(g);
  g.connect(ctx.destination);
  o.start(ctx.currentTime + when);
  o.stop(ctx.currentTime + when + seconds);
}

export function clickSound() {
  tone(620, 0.06, 0, 'triangle');
}

export function scoreSound(chain) {
  tone(523, 0.12, 0);
  tone(659 + Math.min(chain, 6) * 24, 0.18, 0.09);
}

export function rejectSound() {
  tone(180, 0.16, 0, 'sawtooth');
}

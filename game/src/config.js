// Wordlink — Chain Reaction: config and letter values.
// One 90-second round: build words from 7 tiles; every new word must share
// at least one letter with the previous word, and shared letters score double.
export const FIELD = { width: 1280, height: 800 };

export const GAME = {
  tiles: 7,
  roundSeconds: 90,
  minWord: 3,
  maxWord: 7,
  chainStep: 0.25,
  chainCap: 3,
};

export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5,
  L: 1, M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4,
  W: 4, X: 8, Y: 4, Z: 10,
};

// Weighted letter bag for drawing fresh tiles (Scrabble-like frequencies).
export const LETTER_BAG =
  'AAAAAAAAABBCCDDDDEEEEEEEEEEEEFFGGGHHIIIIIIIIIJKLLLLMMNNNNNNOOOOOOOOPPQRRRRRRSSSSTTTTTTUUUUVVWWXYYZ';

export const PALETTE = {
  board: '#2b3a55',
  boardDark: '#223047',
  tile: '#f5f2e6',
  tileUsed: '#5a6b84',
  tileShared: '#ffb02e',
  text: '#f5f2e6',
  accent: '#ffb02e',
  good: '#7ee081',
  bad: '#ff7a6b',
  hudPanel: 'rgba(10, 18, 28, 0.78)',
};

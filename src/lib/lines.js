// MTA subway lines, grouped by trunk color (one row per color group).
export const LINE_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7'],
  ['A', 'C', 'E'],
  ['B', 'D', 'F', 'M'],
  ['G'],
  ['J', 'Z'],
  ['N', 'Q', 'R', 'W'],
  ['L', 'S', 'SIR'],
];

const COLORS = {
  red: ['#EE352E', '#FFFFFF'],
  green: ['#00933C', '#FFFFFF'],
  purple: ['#B933AD', '#FFFFFF'],
  blue: ['#0039A6', '#FFFFFF'],
  orange: ['#FF6319', '#1C1A1F'],
  lime: ['#6CBE45', '#1C1A1F'],
  brown: ['#996633', '#FFFFFF'],
  yellow: ['#FCCC0A', '#1C1A1F'],
  gray: ['#A7A9AC', '#1C1A1F'],
  shuttle: ['#808183', '#FFFFFF'],
};

const LINE_COLOR = {
  1: 'red', 2: 'red', 3: 'red',
  4: 'green', 5: 'green', 6: 'green',
  7: 'purple',
  A: 'blue', C: 'blue', E: 'blue', SIR: 'blue',
  B: 'orange', D: 'orange', F: 'orange', M: 'orange',
  G: 'lime',
  J: 'brown', Z: 'brown',
  N: 'yellow', Q: 'yellow', R: 'yellow', W: 'yellow',
  L: 'gray',
  S: 'shuttle',
};

export function lineColors(id) {
  return COLORS[LINE_COLOR[id]] || ['#808183', '#FFFFFF'];
}

// The MTA feed uses its own route ids for a few lines (express variants, shuttles, SIR).
const FEED_ALIASES = {
  '6X': '6', '7X': '7', FX: 'F',
  GS: 'S', FS: 'S', H: 'S',
  SI: 'SIR', SS: 'SIR',
};

export function normalizeRouteId(id) {
  if (!id) return null;
  const up = String(id).toUpperCase();
  return FEED_ALIASES[up] || up;
}

export function isKnownLine(id) {
  return Boolean(LINE_COLOR[normalizeRouteId(id)]);
}

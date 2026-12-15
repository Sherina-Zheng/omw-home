import data from '../data/stations.json';
import ZH from '../data/stationNamesZh.json'; // English name -> [Simplified, Traditional]

// Official MTA static GTFS (stops, transfers), trimmed to what the app needs.
// Each station: n = name, c = complex number, r = lines, la/lo = position.
const STATIONS = data.stations;
const TRANSFERS = data.transfers; // "from>to" -> seconds

const byComplex = {};
for (const [id, s] of Object.entries(STATIONS)) (byComplex[s.c] = byComplex[s.c] || []).push(id);

const LINE_ORDER = ['1', '2', '3', '4', '5', '6', '7', 'A', 'C', 'E', 'B', 'D', 'F', 'M', 'G', 'J', 'Z', 'N', 'Q', 'R', 'W', 'L', 'S', 'SIR'];
const sortLines = (ls) => [...new Set(ls)].sort((a, b) => LINE_ORDER.indexOf(a) - LINE_ORDER.indexOf(b));

// One place per name inside a complex, e.g. all "Times Sq-42 St" platforms together.
export const PLACES = (() => {
  const map = {};
  for (const [id, s] of Object.entries(STATIONS)) {
    const key = s.c + ':' + s.n;
    const p = (map[key] = map[key] || { key: id, name: s.n, ids: [], lines: [] });
    p.ids.push(id);
    p.lines.push(...s.r);
  }
  return Object.values(map)
    .map((p) => ({ ...p, lines: sortLines(p.lines) }))
    .sort((a, b) => a.name.localeCompare(b.name));
})();

const PLACE_BY_KEY = Object.fromEntries(PLACES.map((p) => [p.key, p]));
const PLACE_OF_STATION = {};
for (const p of PLACES) for (const id of p.ids) PLACE_OF_STATION[id] = p;

export function placeByKey(key) {
  return PLACE_BY_KEY[key] || null;
}

export function placeOfStation(id) {
  return PLACE_OF_STATION[id] || null;
}

export function stationName(id) {
  return STATIONS[id] ? STATIONS[id].n : id;
}

// Every station id you can walk to inside the station complex.
export function complexIds(stationIds) {
  const out = new Set();
  for (const id of stationIds) {
    const s = STATIONS[id];
    if (!s) continue;
    for (const x of byComplex[s.c]) out.add(x);
  }
  return out;
}

export function sameComplex(a, b) {
  return STATIONS[a] && STATIONS[b] && STATIONS[a].c === STATIONS[b].c;
}

// Seconds to change trains between two platforms (same station or complex).
export function transferSeconds(a, b) {
  const t = TRANSFERS[a + '>' + b] ?? TRANSFERS[b + '>' + a];
  if (t !== undefined) return Math.max(t, 60); // at least a minute to change platforms
  return a === b ? 120 : 300;
}

// Chinese name of a station, for Chinese mode only. Signs in the station are in
// English, so screens show the English name next to it.
export function zhName(name, prefs) {
  if (!prefs || prefs.lang !== 'zh') return null;
  const z = ZH[name];
  return z ? (prefs.script === 'hant' ? z[1] : z[0]) : null;
}

// One-line label for sentences: "时代广场-42街 (Times Sq-42 St)".
export function nameLabel(name, prefs) {
  const z = zhName(name, prefs);
  return z ? z + ' (' + name + ')' : name;
}

export function stationLabel(id, prefs) {
  return nameLabel(stationName(id), prefs);
}

export function searchPlaces(query) {
  const q = query.trim().toLowerCase();
  if (!q) return PLACES;
  const words = q.split(/\s+/);
  const lineQuery = q.toUpperCase();
  return PLACES.filter((p) => {
    const z = ZH[p.name];
    const name = (p.name + ' ' + (z ? z.join(' ') : '')).toLowerCase();
    return words.every((w) => name.includes(w)) || p.lines.includes(lineQuery);
  });
}

import { complexIds, sameComplex, stationName, transferSeconds } from './stations';

// Plans rides from one station to another with live MTA train times:
// direct trains, and trips with one change of train. Times already include
// delays, because they come from the real-time predictions.

const MAX_OPTIONS = 6;
const NEXT_COUNT = 3;

function leg(trip, i, j) {
  return {
    line: trip.line,
    tripId: trip.id,
    fromId: trip.stops[i].id,
    toId: trip.stops[j].id,
    dep: trip.stops[i].t,
    arr: trip.stops[j].t,
    rides: j - i,
    towards: stationName(trip.stops[trip.stops.length - 1].id),
    towardsId: trip.stops[trip.stops.length - 1].id,
  };
}

export function planTrips({ fromIds, toIds, trips, now = Date.now() / 1000 }) {
  const from = complexIds(fromIds);
  const to = complexIds(toIds);
  if (from.size === 0 || to.size === 0) return [];
  const found = [];

  // Trips that reach the destination, indexed by every station they stop at before it.
  const toDest = {};
  for (const trip of trips) {
    const m = trip.stops.findIndex((s) => to.has(s.id));
    if (m <= 0) continue;
    for (let k = 0; k < m; k++) {
      const s = trip.stops[k];
      (toDest[s.id] = toDest[s.id] || []).push({ trip, k, m });
    }
  }

  for (const trip of trips) {
    const i = trip.stops.findIndex((s) => from.has(s.id));
    if (i < 0 || trip.stops[i].t < now) continue;
    const rest = trip.stops.slice(i + 1);
    const jDirect = rest.findIndex((s) => to.has(s.id));
    if (jDirect >= 0) {
      found.push({ legs: [leg(trip, i, i + 1 + jDirect)] });
      continue;
    }
    // One change: ride to station x, walk to x2 in the same complex, catch a train to the destination.
    for (let j = i + 1; j < trip.stops.length; j++) {
      const x = trip.stops[j];
      if (from.has(x.id)) continue;
      for (const x2 of complexIds([x.id])) {
        const cands = toDest[x2];
        if (!cands) continue;
        const ready = x.t + transferSeconds(x.id, x2);
        let best = null;
        for (const c of cands) {
          if (c.trip.line === trip.line) continue;
          const dep = c.trip.stops[c.k].t;
          if (dep < ready) continue;
          if (!best || c.trip.stops[c.m].t < best.trip.stops[best.m].t) best = c;
        }
        if (best) found.push({ legs: [leg(trip, i, j), leg(best.trip, best.k, best.m)] });
      }
    }
  }

  // Group by the same lines and change station; keep the earliest arrival in each group.
  const groups = {};
  for (const opt of found) {
    const sig = opt.legs.map((l) => l.line + '@' + l.fromId).join('>');
    opt.sig = sig;
    opt.depart = opt.legs[0].dep;
    opt.arrive = opt.legs[opt.legs.length - 1].arr;
    const g = (groups[sig] = groups[sig] || []);
    g.push(opt);
  }
  let options = Object.values(groups).map((g) => {
    g.sort((a, b) => a.arrive - b.arrive);
    const best = g[0];
    const next = [...new Set(g.map((o) => o.depart))].sort((a, b) => a - b).slice(0, NEXT_COUNT);
    return { ...best, next, lines: best.legs.map((l) => l.line), ...hints(best, next) };
  });
  options.sort((a, b) => a.arrive - b.arrive);

  // Show every direct and one-change option, fastest first, so riders can compare.

  // Only one change option per pair of lines.
  const seen = new Set();
  options = options.filter((o) => {
    const k = o.lines.join('>');
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  // Never drop a direct train to make room for a change.
  const keep = new Set(options.filter((o) => o.legs.length === 1));
  for (const o of options) if (keep.size < MAX_OPTIONS) keep.add(o);
  return options.filter((o) => keep.has(o));
}

// Late-night hints: how long the next train after this one is, and how much
// time there is to change trains (after walking between platforms).
function hints(opt, next) {
  const out = { missWait: next.length > 1 ? Math.round((next[1] - next[0]) / 60) : null, changeWait: null, changeSpare: null };
  if (opt.legs.length === 2) {
    const [a, b] = opt.legs;
    out.changeWait = Math.round((b.dep - a.arr) / 60);
    out.changeSpare = Math.round((b.dep - a.arr - transferSeconds(a.toId, b.fromId)) / 60);
  }
  return out;
}

export const LONG_WAIT_MIN = 12;
export const TIGHT_CHANGE_MIN = 2;

// Short warnings for one route option, in the rider's language.
export function routeWarnings(o, t) {
  const w = [];
  if (o.changeSpare !== null && o.changeSpare <= TIGHT_CHANGE_MIN) w.push(t.tightChange(Math.max(1, o.changeWait)));
  else if (o.changeWait !== null && o.changeWait >= LONG_WAIT_MIN) w.push(t.longChange(o.changeWait));
  if (o.missWait !== null && o.missWait >= LONG_WAIT_MIN) w.push(t.missWait(o.missWait));
  return w;
}

export function isLateNight(d = new Date()) {
  const h = d.getHours();
  return h >= 23 || h < 5;
}

export function isTransfer(a, b) {
  return a !== b && sameComplex(a, b);
}

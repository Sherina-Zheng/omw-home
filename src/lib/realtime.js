import { decodeTripUpdates } from './gtfsrt';
import { normalizeRouteId } from './lines';

// MTA subway real-time train feeds (GTFS-realtime, public, no key).
// The phone reads them straight from the MTA; nothing goes to our server.
const BASE = 'https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/nyct%2F';
const FEED_OF_LINE = {
  1: 'gtfs', 2: 'gtfs', 3: 'gtfs', 4: 'gtfs', 5: 'gtfs', 6: 'gtfs', 7: 'gtfs',
  A: 'gtfs-ace', C: 'gtfs-ace', E: 'gtfs-ace',
  B: 'gtfs-bdfm', D: 'gtfs-bdfm', F: 'gtfs-bdfm', M: 'gtfs-bdfm',
  G: 'gtfs-g',
  J: 'gtfs-jz', Z: 'gtfs-jz',
  N: 'gtfs-nqrw', Q: 'gtfs-nqrw', R: 'gtfs-nqrw', W: 'gtfs-nqrw',
  L: 'gtfs-l',
  SIR: 'gtfs-si',
};
const FEEDS_OF_S = ['gtfs', 'gtfs-ace', 'gtfs-bdfm']; // 42 St, Rockaway Park and Franklin Av shuttles
const CACHE_MS = 30 * 1000;
const TIMEOUT_MS = 15 * 1000; // give up on a feed that hangs, so the page can show an error and retry
const cache = {}; // feed -> { at, trips, pending }

export function feedsForLines(lines) {
  const out = new Set();
  for (const l of lines) {
    if (l === 'S') FEEDS_OF_S.forEach((f) => out.add(f));
    else if (FEED_OF_LINE[l]) out.add(FEED_OF_LINE[l]);
  }
  return [...out];
}

// A trip: { id, line, dir: 'N'|'S', stops: [{ id: parent station id, t: unix seconds }] }
export function toTrips(raw) {
  const trips = [];
  for (const r of raw) {
    const line = normalizeRouteId(r.routeId);
    const stops = [];
    let dir = '';
    for (const s of r.stops) {
      const t = s.departure || s.arrival;
      if (!t || !s.stopId) continue;
      const last = s.stopId.slice(-1);
      if (last === 'N' || last === 'S') dir = dir || last;
      stops.push({ id: last === 'N' || last === 'S' ? s.stopId.slice(0, -1) : s.stopId, t });
    }
    if (line && stops.length > 1) trips.push({ id: r.tripId, line, dir, stops });
  }
  return trips;
}

async function loadFeed(feed) {
  const c = cache[feed];
  if (c && Date.now() - c.at < CACHE_MS) return c.trips;
  if (c && c.pending) return c.pending;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const pending = fetch(BASE + feed, { signal: controller.signal })
    .then((res) => {
      if (!res.ok) throw new Error('MTA ' + res.status);
      return res.arrayBuffer();
    })
    .then((buf) => {
      const trips = toTrips(decodeTripUpdates(buf));
      cache[feed] = { at: Date.now(), trips };
      return trips;
    })
    .catch((e) => {
      if (cache[feed]) cache[feed].pending = null;
      throw controller.signal.aborted ? new Error('MTA timeout') : e;
    })
    .finally(() => clearTimeout(timer));
  cache[feed] = { ...(c || { at: 0, trips: [] }), pending };
  return pending;
}

export async function tripsForLines(lines) {
  const lists = await Promise.all(feedsForLines(lines).map(loadFeed));
  return lists.flat();
}

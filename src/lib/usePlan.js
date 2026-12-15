import { useCallback, useEffect, useState } from 'react';
import { planTrips } from './planner';
import { tripsForLines } from './realtime';
import { placeByKey } from './stations';

const REFRESH_MS = 30 * 1000;
const last = {}; // "from>to" -> latest result, shared by the home and route pages

export function usePlan(fromKey, toKey) {
  const id = fromKey + '>' + toKey;
  const [state, setState] = useState(last[id] || { status: 'idle', options: [], at: 0, error: '' });

  const refresh = useCallback(async () => {
    const from = placeByKey(fromKey);
    const to = placeByKey(toKey);
    if (!from || !to) return;
    setState((s) => ({ ...s, status: s.options.length ? 'ok' : 'loading' }));
    try {
      const trips = await tripsForLines([...from.lines, ...to.lines]);
      const options = planTrips({ fromIds: from.ids, toIds: to.ids, trips });
      const next = { status: 'ok', options, at: Date.now() / 1000, error: '' };
      last[id] = next;
      setState(next);
    } catch (e) {
      setState((s) => ({ ...s, status: 'error', error: String(e && e.message) }));
    }
  }, [fromKey, toKey, id]);

  useEffect(() => {
    if (!fromKey || !toKey) return undefined;
    setState(last[id] || { status: 'loading', options: [], at: 0, error: '' });
    refresh();
    const t = setInterval(refresh, REFRESH_MS);
    return () => clearInterval(t);
  }, [fromKey, toKey, id, refresh]);

  return { ...state, refresh };
}

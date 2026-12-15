import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchAlerts } from './mta';
import { usePrefs } from './prefs';
import { cacheKey, targetFor, translateAlerts, translationConfigured } from './translate';

const AlertsContext = createContext(null);
const REFRESH_MS = 60 * 1000;

export function AlertsProvider({ children }) {
  const { prefs, ready } = usePrefs();
  const [state, setState] = useState({ status: 'loading', alerts: [], at: 0, error: '' });
  const [tr, setTr] = useState({}); // cacheKey -> translation
  const [trStatus, setTrStatus] = useState('idle'); // idle | working | error
  const [trError, setTrError] = useState('');

  const load = useCallback(async () => {
    try {
      const all = await fetchAlerts();
      setState({ status: 'ok', alerts: all, at: Date.now() / 1000, error: '' });
    } catch (e) {
      setState((s) => ({ ...s, status: 'error', error: String(e && e.message) }));
    }
  }, []);

  useEffect(() => {
    if (!ready) return undefined;
    load();
    const id = setInterval(load, REFRESH_MS);
    return () => clearInterval(id);
  }, [ready, load]);

  const target = targetFor(prefs);
  const mine = useMemo(
    () => state.alerts.filter((a) => a.lines.some((l) => prefs.lines.includes(l))),
    [state.alerts, prefs.lines],
  );

  // Translate only the alerts on the rider's own lines.
  useEffect(() => {
    if (!target || mine.length === 0) return;
    let cancelled = false;
    setTrStatus('working');
    translateAlerts(mine, target)
      .then((found) => {
        if (cancelled) return;
        setTr((prev) => ({ ...prev, ...found }));
        setTrStatus('idle');
        setTrError('');
      })
      .catch((e) => {
        if (cancelled) return;
        setTrStatus('error');
        setTrError(String((e && e.message) || e));
      });
    return () => {
      cancelled = true;
    };
  }, [target, mine]);

  const value = useMemo(() => {
    const translationOf = (alert) => (target ? tr[cacheKey(alert, target)] || null : null);
    const byId = (id) => state.alerts.find((a) => a.id === id) || null;
    return { ...state, mine, load, translationOf, byId, trStatus, trError, translationConfigured, target };
  }, [state, mine, load, tr, trStatus, trError, target]);

  return createElement(AlertsContext.Provider, { value }, children);
}

export function useAlerts() {
  const ctx = useContext(AlertsContext);
  if (!ctx) throw new Error('useAlerts must be used inside AlertsProvider');
  return ctx;
}

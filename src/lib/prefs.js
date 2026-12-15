import { createContext, createElement, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'omw-home/prefs/v1';
const DEFAULTS = {
  onboarded: false,
  lang: 'zh',
  script: 'hans',
  lines: [],
  theme: 'warm',
  showOriginal: true,
  contacts: [], // { id, name, rel, via, handle, lang } — saved on this phone only
  start: '', // station or place the rider usually leaves from
  home: '', // home address or station, used for map directions
};

const PrefsContext = createContext(null);

export function PrefsProvider({ children }) {
  const [prefs, setPrefs] = useState(DEFAULTS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setPrefs({ ...DEFAULTS, ...JSON.parse(raw) });
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const value = useMemo(() => {
    const update = (patch) =>
      setPrefs((prev) => {
        const next = { ...prev, ...patch };
        AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
        return next;
      });
    return { prefs, ready, update };
  }, [prefs, ready]);

  return createElement(PrefsContext.Provider, { value }, children);
}

export function usePrefs() {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error('usePrefs must be used inside PrefsProvider');
  return ctx;
}

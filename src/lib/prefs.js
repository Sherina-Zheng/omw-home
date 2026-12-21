import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'omw-home/prefs/v1';
export const QUICK_LANG_MS = 5 * 60 * 1000; // quick language switch lasts 5 minutes
const DEFAULTS = {
  onboarded: false,
  lang: 'zh',
  script: 'hans',
  lines: [],
  theme: 'light',
  showOriginal: true,
  contacts: [], // { id, name, rel, via, handle, lang } — saved on this phone only
  tripFrom: '', // station key (src/lib/stations.js) the rider usually leaves from
  tripTo: '', // station key nearest home
  seenQuickLangTip: false,
  shareLocation: false, // default for "attach my location" when sending a message
  remindOn: false, // daily departure reminder (local notification)
  remindAt: '23:30',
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

  // Quick language switch: a temporary language kept in memory only.
  const [temp, setTemp] = useState(null); // { lang, script, until }
  useEffect(() => {
    if (!temp) return undefined;
    const t = setTimeout(() => setTemp(null), Math.max(0, temp.until - Date.now()));
    return () => clearTimeout(t);
  }, [temp]);
  const setTempLang = useCallback((lang, script) => setTemp({ lang, script, until: Date.now() + QUICK_LANG_MS }), []);
  const clearTempLang = useCallback(() => setTemp(null), []);

  const value = useMemo(() => {
    const update = (patch) =>
      setPrefs((prev) => {
        const next = { ...prev, ...patch };
        AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
        return next;
      });
    // Changing the language for good (settings, welcome) ends any quick switch.
    const updateLang = (patch) => {
      setTemp(null);
      update(patch);
    };
    const shown = temp ? { ...prefs, lang: temp.lang, script: temp.script } : prefs;
    return { prefs: shown, basePrefs: prefs, ready, update, updateLang, quickLang: temp, setTempLang, clearTempLang };
  }, [prefs, ready, temp, setTempLang, clearTempLang]);

  return createElement(PrefsContext.Provider, { value }, children);
}

export function usePrefs() {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error('usePrefs must be used inside PrefsProvider');
  return ctx;
}

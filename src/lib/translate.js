import AsyncStorage from '@react-native-async-storage/async-storage';

// Our own Supabase function. The phone sends only alert ids and the target
// language; the function reads the alert text from the MTA feed itself.
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
// The publishable (public) key from Supabase > Settings > API Keys.
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_KEY || process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';
const CACHE_KEY = 'omw-home/translations/v1';
const MAX_CACHED = 400;

export const translationConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export function targetFor(prefs) {
  if (prefs.lang === 'zh') return prefs.script === 'hant' ? 'zh-Hant' : 'zh-Hans';
  if (prefs.lang === 'es') return 'es';
  return null; // English: show the MTA text as is
}

// One cache entry per alert version and language.
export function cacheKey(alert, target) {
  return alert.id + '@' + alert.updatedAt + ':' + target;
}

let memory = null;

export async function loadCache() {
  if (memory) return memory;
  try {
    memory = JSON.parse((await AsyncStorage.getItem(CACHE_KEY)) || '{}');
  } catch {
    memory = {};
  }
  return memory;
}

async function saveCache() {
  const keys = Object.keys(memory);
  if (keys.length > MAX_CACHED) {
    keys
      .sort((a, b) => (memory[a].at || 0) - (memory[b].at || 0))
      .slice(0, keys.length - MAX_CACHED)
      .forEach((k) => delete memory[k]);
  }
  await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(memory)).catch(() => {});
}

// Returns { [cacheKey]: { title, text, details, meaning } } for the alerts given.
export async function translateAlerts(alerts, target) {
  const cache = await loadCache();
  const out = {};
  const missing = [];
  for (const a of alerts) {
    const k = cacheKey(a, target);
    if (cache[k]) out[k] = cache[k];
    else missing.push(a);
  }
  if (!translationConfigured || missing.length === 0) return out;

  for (let i = 0; i < missing.length; i += 10) {
    const batch = missing.slice(i, i + 10);
    const res = await fetch(SUPABASE_URL + '/functions/v1/translate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + SUPABASE_ANON_KEY,
        apikey: SUPABASE_ANON_KEY,
      },
      body: JSON.stringify({ target, ids: batch.map((a) => a.id) }),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      throw new Error('translate ' + res.status + ' ' + body.slice(0, 120));
    }
    const json = await res.json();
    for (const a of batch) {
      const tr = json.translations && json.translations[a.id];
      // Only keep a translation made from this exact version of the alert.
      if (tr && Number(tr.updatedAt) === Number(a.updatedAt)) {
        const k = cacheKey(a, target);
        out[k] = cache[k] = { title: tr.title, text: tr.text, details: tr.details || '', meaning: tr.meaning || '', at: Date.now() };
      }
    }
  }
  await saveCache();
  return out;
}

// Alert language choices on the settings page (6b).
export const LANG_OPTIONS = [
  { id: 'hans', lang: 'zh', script: 'hans', native: '中文（简体）', note: '简体中文' },
  { id: 'hant', lang: 'zh', script: 'hant', native: '中文（繁體）', note: '繁體中文' },
  { id: 'en', lang: 'en', script: 'hans', native: 'English', note: 'Plain English' },
  { id: 'es', lang: 'es', script: 'hans', native: 'Español', note: 'Avisos en español' },
];

export function langOptionId(prefs) {
  return prefs.lang === 'zh' ? prefs.script : prefs.lang;
}

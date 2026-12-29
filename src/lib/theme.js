import { usePrefs } from './prefs';

// The 10 background themes from the design (page 6a), in the design's order.
// [name zh-Hans, name zh-Hant, name en/es, ground, surface, border, sec, accent, selected, muted, off]
const RAW = {
  blue: ['蓝调时刻', '藍調時刻', 'Blue hour', '#16264D', '#1F3361', '#345089', '#B9C8E6', '#FFC21A', '#294079', '#6F86B8', '#4A6299'],
  light: ['白日梦想家', '白日夢想家', 'Daydreamer', '#F6F3EE', '#FFFFFF', '#DDD5CA', '#5E5866', '#A35F00', '#FFF4E2', '#9A9198', '#A9A19A'],
  warm: ['归家暖灰', '歸家暖灰', 'Warm gray', '#1C1A1F', '#2A2730', '#433E4B', '#C9C2CF', '#FFC46B', '#36323E', '#7D7588', '#57505F'],
  indigo: ['深夜靛蓝', '深夜靛藍', 'Midnight indigo', '#121A33', '#1B2547', '#2E3D6E', '#B3BEDA', '#FFB547', '#24315C', '#6878A3', '#3E4C78'],
  plum: ['暮色紫', '暮色紫', 'Dusk plum', '#1E1830', '#2B2342', '#433865', '#C7BEDC', '#FFB86B', '#372D55', '#7F72A0', '#574A78'],
  green: ['墨绿夜', '墨綠夜', 'Night green', '#0F2A2A', '#17393A', '#2A5856', '#B5D3CF', '#F5C24B', '#1F4847', '#6A948F', '#3D6B68'],
  ember: ['炭木棕 · 琥珀', '炭木棕 · 琥珀', 'Ember', '#201A17', '#2E2522', '#4A3D37', '#D3C6BE', '#FFB870', '#3B302C', '#85766D', '#5E4F48'],
  graphite: ['石墨暖灰 · 浅黄', '石墨暖灰 · 淺黃', 'Graphite', '#232124', '#302D31', '#4A464C', '#CFC9CF', '#FFD27A', '#3C383E', '#837D85', '#5C5760'],
  cream: ['暖灰 · 奶油灯', '暖灰 · 奶油燈', 'Cream lamp', '#1C1A1F', '#2A2730', '#433E4B', '#C9C2CF', '#F3D9A4', '#36323E', '#7D7588', '#57505F'],
  coral: ['暖灰 · 珊瑚', '暖灰 · 珊瑚', 'Coral', '#1C1A1F', '#2A2730', '#433E4B', '#C9C2CF', '#FF9F7F', '#36323E', '#7D7588', '#57505F'],
};

export const THEME_ORDER = Object.keys(RAW);
export const DEFAULT_THEME = 'light';

function build(key) {
  const a = RAW[key] || RAW[DEFAULT_THEME];
  const isLight = key === 'light';
  return {
    key,
    isLight,
    ground: a[3], surface: a[4], border: a[5], sec: a[6], accent: a[7], selected: a[8], muted: a[9], off: a[10],
    text: isLight ? '#1C1A1F' : '#F4F6FA',
    onAccent: isLight ? '#FFFFFF' : a[3],
    // Dark themes use a filled mint pill: a dark green one disappears into the card, above all in Night green.
    okBg: isLight ? '#DDF3E5' : '#8FDDB0',
    okText: isLight ? '#1E6B3D' : '#0F2A1D',
    okIcon: isLight ? '#1E6B3D' : '#A9F0C4', // drawn straight on a card, so it stays light in dark themes
  };
}

const CACHE = Object.fromEntries(THEME_ORDER.map((k) => [k, build(k)]));

export function themeName(key, prefs) {
  const a = RAW[key] || RAW[DEFAULT_THEME];
  if (prefs.lang === 'zh') return prefs.script === 'hant' ? a[1] : a[0];
  return a[2];
}

export function getTheme(key) {
  return CACHE[key] || CACHE[DEFAULT_THEME];
}

export function useTheme() {
  const { prefs } = usePrefs();
  return getTheme(prefs.theme);
}

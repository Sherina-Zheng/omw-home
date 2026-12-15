// Clock times in the phone's own time zone.
export function clock(sec, lang) {
  const d = new Date(sec * 1000);
  const h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, '0');
  if (lang === 'en') return ((h + 11) % 12) + 1 + ':' + m + (h < 12 ? ' AM' : ' PM');
  return h + ':' + m;
}

export function minutesFromNow(sec) {
  return Math.max(0, Math.round((sec - Date.now() / 1000) / 60));
}

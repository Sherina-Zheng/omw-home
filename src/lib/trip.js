import { isDisruption, kindLabel } from './mta';

// Status of one line from the live alerts: the most recent disruption wins.
export function lineStatus(line, alerts, prefs) {
  const onLine = alerts.filter((a) => a.lines.includes(line));
  const disruption = onLine.find((a) => isDisruption(a.kind));
  return {
    alerts: onLine,
    ok: !disruption,
    label: disruption ? kindLabel(disruption.kind, prefs.lang, prefs.script) : null,
    worst: disruption || null,
  };
}

// Worst alert across the lines of a route, or null when all is fine.
export function routeStatus(lines, alerts, prefs) {
  for (const l of lines) {
    const st = lineStatus(l, alerts, prefs);
    if (!st.ok) return st;
  }
  return null;
}

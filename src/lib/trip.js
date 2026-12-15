import { Linking, Platform } from 'react-native';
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

// Transit directions in the phone's own maps app. Origin is left empty when
// unknown, so Maps uses the rider's current location on the phone itself.
export function openDirections(start, home) {
  const enc = encodeURIComponent;
  const url =
    Platform.OS === 'ios'
      ? 'https://maps.apple.com/?' + (start ? 'saddr=' + enc(start) + '&' : '') + 'daddr=' + enc(home) + '&dirflg=r'
      : 'https://www.google.com/maps/dir/?api=1' + (start ? '&origin=' + enc(start) : '') + '&destination=' + enc(home) + '&travelmode=transit';
  return Linking.openURL(url);
}

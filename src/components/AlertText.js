import { Text, View } from 'react-native';
import { LineBullet } from './LineBullet';
import { isKnownLine, normalizeRouteId } from '../lib/lines';

// MTA alert text marks lines like [E] or [7] and uses a few icon words.
// Show real line bullets instead of the bracket text.
const ICONS = { 'accessibility icon': '♿', 'shuttle bus icon': '🚌', 'ad': '' };

export function AlertText({ children, style, numberOfLines }) {
  const text = String(children || '');
  const size = Math.round(((style && style.fontSize) || 16) * 1.15);
  const parts = [];
  const re = /\[([^\]\n]{1,30})\]/g;
  let last = 0;
  let m;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const token = m[1].trim();
    if (isKnownLine(token)) {
      parts.push(
        <View key={m.index} style={{ transform: [{ translateY: Math.round(size * 0.2) }] }}>
          <LineBullet id={normalizeRouteId(token)} size={size} />
        </View>,
      );
    } else if (ICONS[token.toLowerCase()] !== undefined) {
      parts.push(ICONS[token.toLowerCase()]);
    } else {
      parts.push(m[0]);
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return (
    <Text style={style} numberOfLines={numberOfLines}>
      {parts}
    </Text>
  );
}

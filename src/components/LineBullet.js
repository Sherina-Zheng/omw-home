import { Text, View } from 'react-native';
import { lineColors } from '../lib/lines';

export function LineBullet({ id, size = 32, ring }) {
  const [bg, fg] = lineColors(id);
  const big = size >= 56;
  return (
    <View
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', borderWidth: ring ? 3 : 0, borderColor: ring || 'transparent' }}
      accessibilityLabel={id + ' line'}
    >
      <Text style={{ color: fg, fontWeight: '700', fontSize: id.length > 1 ? (big ? 17 : size * 0.32) : (big ? 26 : size * 0.55) }}>{id}</Text>
    </View>
  );
}

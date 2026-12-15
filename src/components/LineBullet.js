import { Text, View } from 'react-native';
import { lineColors } from '../lib/lines';

export function LineBullet({ id, size = 32 }) {
  const [bg, fg] = lineColors(id);
  return (
    <View
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}
      accessibilityLabel={id + ' line'}
    >
      <Text style={{ color: fg, fontWeight: '700', fontSize: id.length > 1 ? size * 0.32 : size * 0.52 }}>{id}</Text>
    </View>
  );
}

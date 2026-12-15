import { View } from 'react-native';
import { LineBullet } from './LineBullet';
import { Icon } from './Icon';
import { useTheme } from '../lib/theme';

export function RouteBullets({ lines, size = 32 }) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      {lines.map((l, i) => (
        <View key={l + i} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          {i > 0 ? <Icon name="chevron" size={14} color={theme.sec} /> : null}
          <LineBullet id={l} size={size} />
        </View>
      ))}
    </View>
  );
}

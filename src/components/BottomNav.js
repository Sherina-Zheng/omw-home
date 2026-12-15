import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../lib/theme';
import { Icon } from './Icon';

const TABS = [
  { key: 'alerts', href: '/alerts', icon: 'bell' },
  { key: 'home', href: '/home', icon: 'plane' },
  { key: 'settings', href: '/settings', icon: 'settings' },
];

export function BottomNav({ active, labels }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: theme.border, backgroundColor: theme.ground, paddingTop: 8, paddingBottom: Math.max(insets.bottom, 16), paddingHorizontal: 24, gap: 8 }}
    >
      {TABS.map((t) => {
        const on = t.key === active;
        const color = on ? theme.accent : theme.sec;
        return (
          <Pressable
            key={t.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => { if (!on) router.replace(t.href); }}
            style={{ flex: 1, minHeight: 52, alignItems: 'center', justifyContent: 'center', gap: 4 }}
          >
            <Icon name={t.icon} size={24} color={color} />
            <Text style={{ color, fontSize: 12, fontWeight: '600' }}>{labels[t.key]}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

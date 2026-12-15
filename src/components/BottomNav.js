import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '../lib/theme';

const TABS = [
  { key: 'alerts', href: '/alerts', glyph: '◉' },
  { key: 'home', href: '/home', glyph: '➤' },
  { key: 'settings', href: '/settings', glyph: '⚙' },
];

export function BottomNav({ active, labels }) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: theme.border, backgroundColor: theme.ground, paddingTop: 8, paddingBottom: Math.max(insets.bottom, 12), paddingHorizontal: 24, gap: 8 }}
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
            style={{ flex: 1, minHeight: 52, alignItems: 'center', justifyContent: 'center', gap: 2 }}
          >
            <Text style={{ color, fontSize: 20 }}>{t.glyph}</Text>
            <Text style={{ color, fontSize: 12, fontWeight: '600' }}>{labels[t.key]}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

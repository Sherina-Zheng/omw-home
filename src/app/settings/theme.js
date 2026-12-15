import { Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../../components/Screen';
import { Icon } from '../../components/Icon';
import { BackHeader, PrimaryButton } from '../../components/ui';
import { usePrefs } from '../../lib/prefs';
import { strings } from '../../lib/strings';
import { getTheme, THEME_ORDER, themeName, useTheme } from '../../lib/theme';

export default function ThemeSetting() {
  const theme = useTheme();
  const { prefs, update } = usePrefs();
  const t = strings(prefs);
  return (
    <Screen>
      <BackHeader title={t.themeTitle} label={t.back} fallback="/settings" />
      <ScrollView style={{ flex: 1, marginTop: 16 }} contentContainerStyle={{ gap: 10, paddingBottom: 16 }}>
        {THEME_ORDER.map((key) => {
          const on = key === theme.key;
          const sw = getTheme(key);
          return (
            <Pressable
              key={key}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              onPress={() => update({ theme: key })}
              style={{ minHeight: 60, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 14, borderWidth: on ? 2 : 1, borderColor: on ? theme.accent : theme.border, backgroundColor: on ? theme.selected : theme.surface, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: sw.ground, borderWidth: 1, borderColor: key === 'light' ? '#C9C2BC' : sw.border }} />
                <Text style={{ color: theme.text, fontSize: 17, fontWeight: on ? '700' : '500' }}>{themeName(key, prefs)}</Text>
              </View>
              {on ? <Icon name="check" size={22} color={theme.accent} strokeWidth={2.4} /> : null}
            </Pressable>
          );
        })}
      </ScrollView>
      <PrimaryButton label={t.done} onPress={() => router.back()} style={{ marginBottom: 32 }} />
    </Screen>
  );
}

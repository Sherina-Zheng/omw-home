import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../../components/Screen';
import { Icon } from '../../components/Icon';
import { BackHeader, PrimaryButton } from '../../components/ui';
import { usePrefs } from '../../lib/prefs';
import { strings } from '../../lib/strings';
import { useTheme } from '../../lib/theme';
import { LANG_OPTIONS, langOptionId } from '../../lib/langs';

export default function LanguageSetting() {
  const theme = useTheme();
  const { prefs, basePrefs, updateLang } = usePrefs();
  const t = strings(prefs);
  const current = langOptionId(basePrefs);
  return (
    <Screen>
      <BackHeader title={t.langTitle} label={t.back} fallback="/settings" />
      <View style={{ gap: 12, marginTop: 20, flex: 1 }}>
        {LANG_OPTIONS.map((o) => {
          const on = o.id === current;
          return (
            <Pressable
              key={o.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              onPress={() => updateLang({ lang: o.lang, script: o.script })}
              style={{ minHeight: 72, paddingHorizontal: 20, borderRadius: 16, borderWidth: 2, borderColor: on ? theme.accent : theme.border, backgroundColor: on ? theme.selected : theme.surface, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
            >
              <View>
                <Text style={{ color: theme.text, fontSize: 20, fontWeight: '700' }}>{o.native}</Text>
                <Text style={{ color: theme.sec, fontSize: 14 }}>{o.note}</Text>
              </View>
              {on ? <Icon name="check" size={24} color={theme.accent} strokeWidth={2.4} /> : null}
            </Pressable>
          );
        })}
      </View>
      <PrimaryButton label={t.done} onPress={() => router.back()} style={{ marginBottom: 32 }} />
    </Screen>
  );
}

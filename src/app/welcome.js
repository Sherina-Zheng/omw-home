import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../components/Screen';
import { Icon } from '../components/Icon';
import { usePrefs } from '../lib/prefs';
import { useTheme } from '../lib/theme';

const LANGS = [
  { id: 'zh', native: '中文', note: '简体 · 繁體' },
  { id: 'en', native: 'English' },
  { id: 'es', native: 'Español' },
];

// The button follows the language picked above.
const CONTINUE = { zh: '继续', en: 'Continue', es: 'Continuar' };
// The title follows the picked language too.
const TITLE = {
  zh: '这里有你每一次晚归时令人安心的陪伴，没错还是你熟悉的语言。',
  en: 'A reassuring companion for every late ride home, and yes, still in the language you know.',
  es: 'Una compañía tranquilizadora en cada regreso tarde a casa, y sí, todavía en el idioma que conoces.',
};

export default function Welcome() {
  const theme = useTheme();
  const { prefs, updateLang: update } = usePrefs();
  return (
    <Screen>
      <Text style={{ color: theme.sec, fontSize: 15, fontWeight: '600' }}>归 · OMW Home</Text>
      <Text accessibilityRole="header" style={{ color: theme.text, fontSize: 30, lineHeight: 40, fontWeight: '700', marginTop: 32 }}>
        {TITLE[prefs.lang] || TITLE.zh}
      </Text>
      <Text style={{ color: theme.sec, fontSize: 13, fontWeight: '600', letterSpacing: 0.6, marginTop: 28 }}>
        选择语言 · CHOOSE A LANGUAGE · IDIOMA
      </Text>
      <View style={{ marginTop: 12, gap: 12 }}>
        {LANGS.map((l) => {
          const on = prefs.lang === l.id;
          return (
            <Pressable
              key={l.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              onPress={() => update({ lang: l.id })}
              style={{ minHeight: 72, paddingHorizontal: 20, borderRadius: 16, borderWidth: 2, borderColor: on ? theme.accent : theme.border, backgroundColor: on ? theme.selected : theme.surface, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
            >
              <View>
                <Text style={{ color: theme.text, fontSize: 22, fontWeight: '700' }}>{l.native}</Text>
                {l.note ? <Text style={{ color: theme.sec, fontSize: 14 }}>{l.note}</Text> : null}
              </View>
              {on ? <Icon name="check" size={24} color={theme.accent} strokeWidth={2.4} /> : null}
            </Pressable>
          );
        })}
      </View>
      <View style={{ flex: 1 }} />
      <Text style={{ color: theme.sec, fontSize: 14, lineHeight: 21, marginBottom: 12 }}>
        信息来源于纽约地铁官方。我们为您提供直译服务。{'\n'}Alerts come straight from the official MTA.
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/lines')}
        style={{ height: 56, borderRadius: 14, backgroundColor: theme.accent, alignItems: 'center', justifyContent: 'center', marginBottom: 32 }}
      >
        <Text style={{ color: theme.onAccent, fontSize: 18, fontWeight: '700' }}>{CONTINUE[prefs.lang] || CONTINUE.zh}</Text>
      </Pressable>
    </Screen>
  );
}

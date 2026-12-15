import { Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../components/Screen';
import { BottomNav } from '../components/BottomNav';
import { LineBullet } from '../components/LineBullet';
import { usePrefs } from '../lib/prefs';
import { strings } from '../lib/strings';
import { theme } from '../lib/theme';

const LANG_NAME = { zh: { hans: '中文 · 简体', hant: '中文 · 繁體' }, en: 'English', es: 'Español' };

function Row({ label, value, onPress, children }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{ minHeight: 56, paddingHorizontal: 16, borderRadius: 14, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
    >
      {children || <Text style={{ color: theme.text, fontSize: 16 }}>{label}</Text>}
      <Text style={{ color: theme.sec, fontSize: 15 }}>{value} ›</Text>
    </Pressable>
  );
}

export default function Settings() {
  const { prefs } = usePrefs();
  const t = strings(prefs);
  const langName = prefs.lang === 'zh' ? LANG_NAME.zh[prefs.script] : LANG_NAME[prefs.lang];
  return (
    <View style={{ flex: 1, backgroundColor: theme.ground }}>
      <Screen>
        <Text accessibilityRole="header" style={{ color: theme.text, fontSize: 30, fontWeight: '700' }}>{t.settingsTitle}</Text>
        <ScrollView style={{ flex: 1, marginTop: 20 }} contentContainerStyle={{ gap: 12, paddingBottom: 16 }}>
          <Row label={t.langRow} value={langName} onPress={() => router.push('/welcome')} />
          <Row value={t.edit} onPress={() => router.push('/lines')}>
            <View style={{ flexDirection: 'row', gap: 6, flexShrink: 1, flexWrap: 'wrap' }}>
              {prefs.lines.map((id) => <LineBullet key={id} id={id} size={28} />)}
            </View>
          </Row>
          <Text style={{ color: theme.sec, fontSize: 14, lineHeight: 21, marginTop: 12 }}>{t.about}</Text>
        </ScrollView>
      </Screen>
      <BottomNav active="settings" labels={{ alerts: t.tabAlerts, home: t.tabHome, settings: t.tabSettings }} />
    </View>
  );
}

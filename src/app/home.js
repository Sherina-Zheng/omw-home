import { Text, View } from 'react-native';
import { Screen } from '../components/Screen';
import { BottomNav } from '../components/BottomNav';
import { usePrefs } from '../lib/prefs';
import { strings } from '../lib/strings';
import { theme } from '../lib/theme';

export default function Home() {
  const { prefs } = usePrefs();
  const t = strings(prefs);
  return (
    <View style={{ flex: 1, backgroundColor: theme.ground }}>
      <Screen>
        <Text accessibilityRole="header" style={{ color: theme.text, fontSize: 30, fontWeight: '700' }}>{t.tabHome}</Text>
        <Text style={{ color: theme.sec, fontSize: 16, marginTop: 16 }}>{t.homeSoon}</Text>
      </Screen>
      <BottomNav active="home" labels={{ alerts: t.tabAlerts, home: t.tabHome, settings: t.tabSettings }} />
    </View>
  );
}

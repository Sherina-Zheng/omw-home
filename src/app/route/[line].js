import { ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen } from '../../components/Screen';
import { LineBullet } from '../../components/LineBullet';
import { AlertCard } from '../../components/AlertCard';
import { BackHeader, Pill, PrimaryButton, SecondaryButton, SectionLabel } from '../../components/ui';
import { useAlerts } from '../../lib/alerts';
import { usePrefs } from '../../lib/prefs';
import { strings } from '../../lib/strings';
import { useTheme } from '../../lib/theme';
import { lineStatus, openDirections } from '../../lib/trip';

export default function RouteDetail() {
  const theme = useTheme();
  const { line } = useLocalSearchParams();
  const id = String(line);
  const { prefs } = usePrefs();
  const t = strings(prefs);
  const { alerts } = useAlerts();
  const st = lineStatus(id, alerts, prefs);

  return (
    <Screen>
      <BackHeader label={t.back} fallback="/home" />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingTop: 8, paddingBottom: 24 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <LineBullet id={id} size={52} />
          <View style={{ gap: 6 }}>
            <Text accessibilityRole="header" style={{ color: theme.text, fontSize: 28, fontWeight: '700' }}>{t.lineName(id)}</Text>
            <Pill label={st.ok ? t.statusOk : st.label} ok={st.ok} />
          </View>
        </View>
        <View style={{ marginTop: 20, gap: 8 }}>
          {prefs.home ? (
            <PrimaryButton icon="map" label={t.openMaps} onPress={() => openDirections(prefs.start, prefs.home)} />
          ) : (
            <Text style={{ color: theme.sec, fontSize: 15, lineHeight: 22 }}>{t.setHomeFirst}</Text>
          )}
          <Text style={{ color: theme.muted, fontSize: 12, lineHeight: 17 }}>{t.openMapsNote}</Text>
        </View>
        <SectionLabel>{t.routeAlerts}</SectionLabel>
        <View style={{ gap: 12 }}>
          {st.alerts.length ? st.alerts.map((a) => <AlertCard key={a.id} alert={a} />) : <Text style={{ color: theme.sec, fontSize: 15 }}>{t.noAlertsOnLine}</Text>}
        </View>
      </ScrollView>
      <View style={{ paddingBottom: 32 }}>
        <SecondaryButton icon="send" label={t.routeShareCta} onPress={() => router.push({ pathname: '/share', params: { line: id } })} />
      </View>
    </Screen>
  );
}

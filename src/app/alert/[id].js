import { ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen } from '../../components/Screen';
import { LineBullet } from '../../components/LineBullet';
import { AlertText } from '../../components/AlertText';
import { QuickLang, QuickLangBar } from '../../components/QuickLang';
import { BackHeader, Pill, PrimaryButton, SecondaryButton } from '../../components/ui';
import { useAlerts } from '../../lib/alerts';
import { kindLabel, timeAgo } from '../../lib/mta';
import { usePrefs } from '../../lib/prefs';
import { strings } from '../../lib/strings';
import { useTheme } from '../../lib/theme';
import { requestTab } from '../../lib/tabs';

export default function AlertDetail() {
  const theme = useTheme();
  const { id } = useLocalSearchParams();
  const { prefs } = usePrefs();
  const t = strings(prefs);
  const { byId, translationOf } = useAlerts();
  const alert = byId(String(id));

  if (!alert) {
    return (
      <Screen>
        <BackHeader label={t.back} />
        <Text style={{ color: theme.sec, fontSize: 16, marginTop: 24 }}>{t.alertGone}</Text>
      </Screen>
    );
  }

  const tr = translationOf(alert);
  const title = tr && tr.title ? tr.title : null;
  const text = tr ? tr.text : alert.header;
  const details = tr ? tr.details : alert.description;
  const showOriginal = tr && prefs.showOriginal;

  return (
    <Screen>
      <BackHeader label={t.back} right={<QuickLang />} />
      <QuickLangBar />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 16, paddingTop: 8, paddingBottom: 24 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          {alert.lines.map((l) => <LineBullet key={l} id={l} size={36} />)}
          <Pill label={kindLabel(alert.kind, prefs.lang, prefs.script)} />
          <Text style={{ color: theme.sec, fontSize: 14 }}>{timeAgo(alert.updatedAt, prefs.lang, prefs.script)}</Text>
        </View>
        {title ? <Text accessibilityRole="header" style={{ color: theme.text, fontSize: 26, lineHeight: 34, fontWeight: '700' }}>{title}</Text> : null}
        <AlertText style={{ color: theme.text, fontSize: 18, lineHeight: 28 }}>{text}</AlertText>
        {details ? <AlertText style={{ color: theme.sec, fontSize: 16, lineHeight: 25 }}>{details}</AlertText> : null}
        {tr && tr.meaning ? (
          <View style={{ padding: 16, borderRadius: 16, backgroundColor: theme.selected, borderLeftWidth: 4, borderLeftColor: theme.accent, gap: 6 }}>
            <Text style={{ color: theme.accent, fontSize: 13, fontWeight: '700', letterSpacing: 0.4 }}>{t.meaningLabel}</Text>
            <Text style={{ color: theme.text, fontSize: 16, lineHeight: 24 }}>{tr.meaning}</Text>
          </View>
        ) : null}
        {showOriginal ? (
          <View style={{ padding: 16, borderRadius: 16, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, gap: 6 }}>
            <Text style={{ color: theme.sec, fontSize: 12, fontWeight: '700', letterSpacing: 0.6 }}>{t.original}</Text>
            <AlertText style={{ color: theme.sec, fontSize: 15, lineHeight: 22 }}>{alert.header}</AlertText>
            {alert.description ? <AlertText style={{ color: theme.sec, fontSize: 14, lineHeight: 21 }}>{alert.description}</AlertText> : null}
          </View>
        ) : null}
      </ScrollView>
      <View style={{ gap: 10, paddingBottom: 32 }}>
        <PrimaryButton icon="send" label={t.shareCta} onPress={() => router.push({ pathname: '/share', params: { alert: alert.id } })} />
        <SecondaryButton icon="route" label={t.routeCta} onPress={() => (requestTab('home') && router.canGoBack() ? router.back() : router.replace('/home'))} />
      </View>
    </Screen>
  );
}

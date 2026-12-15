import { ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen } from '../../components/Screen';
import { LineBullet } from '../../components/LineBullet';
import { RouteBullets } from '../../components/RouteBullets';
import { Icon } from '../../components/Icon';
import { AlertText } from '../../components/AlertText';
import { BackHeader, Card, Pill, PrimaryButton, SecondaryButton, SectionLabel } from '../../components/ui';
import { routeWarnings } from '../../lib/planner';
import { useAlerts } from '../../lib/alerts';
import { usePrefs } from '../../lib/prefs';
import { stationLabel } from '../../lib/stations';
import { strings } from '../../lib/strings';
import { useTheme } from '../../lib/theme';
import { clock, minutesFromNow } from '../../lib/time';
import { routeStatus } from '../../lib/trip';
import { usePlan } from '../../lib/usePlan';

function Step({ mark, title, time, note, last }) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 14 }}>
      <View style={{ alignItems: 'center', width: 32 }}>
        {mark}
        {!last ? <View style={{ flex: 1, width: 3, minHeight: 24, backgroundColor: theme.border, marginVertical: 4 }} /> : null}
      </View>
      <View style={{ flex: 1, paddingBottom: last ? 0 : 16, gap: 2 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
          <Text style={{ color: theme.text, fontSize: 16, fontWeight: '700', flex: 1 }}>{title}</Text>
          <Text style={{ color: theme.text, fontSize: 15, fontWeight: '600' }}>{time}</Text>
        </View>
        {note ? <Text style={{ color: theme.sec, fontSize: 14, lineHeight: 20 }}>{note}</Text> : null}
      </View>
    </View>
  );
}

export default function TripDetail() {
  const theme = useTheme();
  const { sig } = useLocalSearchParams();
  const { prefs } = usePrefs();
  const t = strings(prefs);
  const { alerts, translationOf } = useAlerts();
  const plan = usePlan(prefs.tripFrom, prefs.tripTo);
  const option = plan.options.find((o) => o.sig === String(sig));
  const others = plan.options.filter((o) => o.sig !== String(sig));

  if (!option) {
    return (
      <Screen>
        <BackHeader label={t.back} fallback="/home" />
        <Text style={{ color: theme.sec, fontSize: 16, lineHeight: 24, marginTop: 24 }}>{plan.status === 'loading' ? t.planLoading : t.routeGone}</Text>
      </Screen>
    );
  }

  const st = routeStatus(option.lines, alerts, prefs);
  const L = prefs.lang;
  const steps = [];
  option.legs.forEach((leg, i) => {
    const prev = option.legs[i - 1];
    steps.push({
      key: 'leg' + i,
      mark: <LineBullet id={leg.line} size={28} />,
      title: i === 0 ? t.stepBoard(stationLabel(leg.fromId, prefs), leg.line) : t.stepChange(stationLabel(leg.fromId, prefs), leg.line),
      time: clock(leg.dep, L),
      note: (i > 0 && prev ? t.stepWalk(Math.max(1, Math.round((leg.dep - prev.arr) / 60))) + ' · ' : '') + t.stepTowards(leg.towardsId ? stationLabel(leg.towardsId, prefs) : leg.towards, leg.rides),
    });
  });
  const lastLeg = option.legs[option.legs.length - 1];
  steps.push({
    key: 'arrive',
    mark: <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: theme.accent, marginTop: 4 }} />,
    title: t.stepArrive(stationLabel(lastLeg.toId, prefs)),
    time: clock(lastLeg.arr, L),
  });

  return (
    <Screen>
      <BackHeader label={t.back} fallback="/home" right={<RouteBullets lines={option.lines} size={36} />} />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingTop: 4, paddingBottom: 24, gap: 4 }}>
        <Text accessibilityRole="header" style={{ color: theme.text, fontSize: 32, fontWeight: '700' }}>{t.aboutMin(minutesFromNow(option.arrive))}</Text>
        <Text style={{ color: theme.sec, fontSize: 15 }}>{t.arriveAt(clock(option.arrive, L)) + ' · ' + t.liveNote}</Text>
        {routeWarnings(option, t).map((w) => <Text key={w} style={{ color: theme.accent, fontSize: 15, fontWeight: '600', marginTop: 4 }}>{'⚠︎ ' + w}</Text>)}

        {st && st.worst ? (
          <Card onPress={() => router.push('/alert/' + encodeURIComponent(st.worst.id))} style={{ marginTop: 16, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Pill label={st.label} />
            <AlertText numberOfLines={2} style={{ color: theme.text, fontSize: 14, lineHeight: 20, flex: 1 }}>{(translationOf(st.worst) || {}).text || st.worst.header}</AlertText>
            <Icon name="chevron" size={18} color={theme.sec} />
          </Card>
        ) : null}

        <SectionLabel>{t.nextTrains(option.lines[0])}</SectionLabel>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {option.next.map((dep, i) => (
            <View key={dep} style={{ flex: 1, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 14, backgroundColor: i === 0 ? theme.selected : theme.surface, borderWidth: i === 0 ? 2 : 1, borderColor: i === 0 ? theme.accent : theme.border, gap: 2 }}>
              <Text style={{ color: theme.text, fontSize: 20, fontWeight: '700' }}>{t.nextIn(minutesFromNow(dep))}</Text>
              <Text style={{ color: theme.sec, fontSize: 12 }}>{i === 0 ? t.nextFirst : t.nextLater + ' · ' + clock(dep, L)}</Text>
            </View>
          ))}
        </View>

        <SectionLabel>{t.howTo}</SectionLabel>
        <Card>
          {steps.map((s, i) => <Step key={s.key} {...s} last={i === steps.length - 1} />)}
        </Card>

        {others.length ? <SectionLabel>{t.otherOption}</SectionLabel> : null}
        {others.map((o) => (
          <Card key={o.sig} onPress={() => router.replace('/trip/' + encodeURIComponent(o.sig))} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <RouteBullets lines={o.lines} size={26} />
            <Text style={{ color: theme.sec, fontSize: 14, flex: 1 }}>{t.aboutMin(minutesFromNow(o.arrive)) + ' · ' + (o.legs.length === 1 ? t.direct : t.transferOnce)}</Text>
            <Icon name="chevron" size={18} color={theme.sec} />
          </Card>
        ))}
        <Text style={{ color: theme.muted, fontSize: 12, marginTop: 8 }}>{t.realtimeSource}</Text>
      </ScrollView>
      <View style={{ paddingBottom: 32, gap: 10 }}>
        <PrimaryButton icon="send" label={t.shareEta} onPress={() => router.push({ pathname: '/share', params: { eta: String(option.arrive), via: option.lines.join('/') } })} />
        <SecondaryButton icon="check" label={t.imHome} onPress={() => router.push({ pathname: '/share', params: { arrived: '1' } })} />
      </View>
    </Screen>
  );
}

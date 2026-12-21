import { ActivityIndicator, Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../components/Screen';
import { LineBullet } from '../components/LineBullet';
import { RouteBullets } from '../components/RouteBullets';
import { Icon } from '../components/Icon';
import { QuickLang, QuickLangBar } from '../components/QuickLang';
import { Card, Pill, SecondaryButton, SectionLabel } from '../components/ui';
import { isLateNight, routeWarnings } from '../lib/planner';
import { useAlerts } from '../lib/alerts';
import { usePrefs } from '../lib/prefs';
import { placeByKey, zhName } from '../lib/stations';
import { strings } from '../lib/strings';
import { useTheme } from '../lib/theme';
import { clock, minutesFromNow } from '../lib/time';
import { lineStatus, routeStatus } from '../lib/trip';
import { usePlan } from '../lib/usePlan';

function StationButton({ label, place, hint, onPress }) {
  const theme = useTheme();
  const { prefs } = usePrefs();
  const zh = place ? zhName(place.name, prefs) : null;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label + ' ' + (place ? (zh ? zh + ' ' : '') + place.name : hint)} onPress={onPress} style={{ gap: 2, minHeight: 44, justifyContent: 'center' }}>
      <Text style={{ color: theme.sec, fontSize: 13 }}>{label}</Text>
      <Text style={{ color: place ? theme.text : theme.muted, fontSize: 17, fontWeight: '600' }}>{place ? zh || place.name : hint}</Text>
      {zh ? <Text style={{ color: theme.sec, fontSize: 13 }}>{place.name}</Text> : null}
    </Pressable>
  );
}

export function HomeTab() {
  const theme = useTheme();
  const { prefs, update } = usePrefs();
  const t = strings(prefs);
  const { alerts } = useAlerts();
  const from = placeByKey(prefs.tripFrom);
  const to = placeByKey(prefs.tripTo);
  const plan = usePlan(prefs.tripFrom, prefs.tripTo);

  return (
    <View style={{ flex: 1, backgroundColor: theme.ground }}>
      <Screen>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <Text accessibilityRole="header" style={{ color: theme.text, fontSize: 30, fontWeight: '700', flex: 1 }}>{t.homeTitle}</Text>
          <QuickLang />
        </View>
        <QuickLangBar />
        <ScrollView style={{ flex: 1, marginTop: 16 }} contentContainerStyle={{ paddingBottom: 16 }}>
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View style={{ alignItems: 'center', gap: 4 }}>
              <View style={{ width: 10, height: 10, borderRadius: 5, borderWidth: 2, borderColor: theme.sec }} />
              <View style={{ width: 2, height: 30, backgroundColor: theme.border }} />
              <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: theme.accent }} />
            </View>
            <View style={{ flex: 1, gap: 10 }}>
              <StationButton label={t.fromLabel} place={from} hint={t.pickFrom} onPress={() => router.push('/pick/from')} />
              <StationButton label={t.toLabel} place={to} hint={t.pickTo} onPress={() => router.push('/pick/to')} />
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel={t.swap} onPress={() => update({ tripFrom: prefs.tripTo, tripTo: prefs.tripFrom })} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.selected }}>
              <Icon name="swapV" size={20} color={theme.text} />
            </Pressable>
          </Card>

          <SectionLabel>{t.recommended}</SectionLabel>
          {from && to && isLateNight() ? <Text style={{ color: theme.sec, fontSize: 13, lineHeight: 19, marginBottom: 8 }}>{t.nightNote}</Text> : null}
          {!from || !to ? (
            <Text style={{ color: theme.sec, fontSize: 15, lineHeight: 22 }}>{t.needStations}</Text>
          ) : plan.status === 'loading' ? (
            <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
              <ActivityIndicator color={theme.accent} />
              <Text style={{ color: theme.sec }}>{t.planLoading}</Text>
            </View>
          ) : plan.status === 'error' && plan.options.length === 0 ? (
            <Pressable accessibilityRole="button" onPress={plan.refresh} style={{ gap: 6 }}>
              <Text style={{ color: theme.sec, fontSize: 15, lineHeight: 22 }}>{t.planError}</Text>
              <Text style={{ color: theme.accent, fontSize: 15, fontWeight: '600' }}>{t.retry}</Text>
              {plan.error ? <Text style={{ color: theme.muted, fontSize: 11 }}>{'debug: ' + plan.error}</Text> : null}
            </Pressable>
          ) : plan.options.length === 0 ? (
            <Text style={{ color: theme.sec, fontSize: 15, lineHeight: 22 }}>{t.noRoute}</Text>
          ) : (
            <View style={{ gap: 12 }}>
              {plan.options.map((o, idx) => {
                const st = routeStatus(o.lines, alerts, prefs);
                const warn = routeWarnings(o, t);
                return (
                  <Card key={o.sig} onPress={() => router.push('/trip/' + encodeURIComponent(o.sig))} style={{ gap: 10 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <RouteBullets lines={o.lines} />
                        {idx === 0 && plan.options.length > 1 ? (
                          <View style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, backgroundColor: theme.accent }}>
                            <Text style={{ color: theme.onAccent, fontSize: 12, fontWeight: '700' }}>{t.fastest}</Text>
                          </View>
                        ) : null}
                      </View>
                      <Text style={{ color: theme.text, fontSize: 20, fontWeight: '700' }}>{t.aboutMin(minutesFromNow(o.arrive))}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <Pill label={st ? st.label : t.statusOk} ok={!st} />
                      <Text style={{ color: theme.sec, fontSize: 13 }}>
                        {(o.legs.length === 1 ? t.direct : t.transferOnce) + ' · ' + t.nextFirst + ' ' + t.nextIn(minutesFromNow(o.depart)) + ' · ' + t.arriveAt(clock(o.arrive, prefs.lang))}
                      </Text>
                    </View>
                    {warn.length ? <Text style={{ color: theme.accent, fontSize: 13, fontWeight: '600' }}>{'⚠︎ ' + warn.join(' · ')}</Text> : null}
                  </Card>
                );
              })}
              <Text style={{ color: theme.muted, fontSize: 12 }}>{t.realtimeSource}</Text>
            </View>
          )}

          <View style={{ marginTop: 16 }}>
            <SecondaryButton icon="check" label={t.imHome} onPress={() => router.push({ pathname: '/share', params: { arrived: '1' } })} />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t.emergency}
              onPress={() => Linking.openURL('tel:911').catch(() => {})}
              hitSlop={8}
              style={({ pressed }) => ({ marginTop: 12, minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, opacity: pressed ? 0.6 : 1 })}
            >
              <Icon name="phone" size={16} color="#D7263D" />
              <Text style={{ color: '#D7263D', fontSize: 15, fontWeight: '600', textDecorationLine: 'underline' }}>{t.emergency}</Text>
            </Pressable>
          </View>

          <SectionLabel>{t.myLinesLabel}</SectionLabel>
          <View style={{ gap: 10 }}>
            {prefs.lines.map((line) => {
              const st = lineStatus(line, alerts, prefs);
              return (
                <Card key={line} onPress={() => router.push('/route/' + encodeURIComponent(line))} accessibilityLabel={t.lineName(line)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 }}>
                  <LineBullet id={line} size={32} />
                  <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <Pill label={st.ok ? t.statusOk : st.label} ok={st.ok} />
                    <Text style={{ color: theme.sec, fontSize: 13 }}>{st.alerts.length ? t.alertsOnLine(st.alerts.length) : t.noAlertsOnLine}</Text>
                  </View>
                  <Icon name="chevron" size={18} color={theme.sec} />
                </Card>
              );
            })}
          </View>

        </ScrollView>
      </Screen>
    </View>
  );
}

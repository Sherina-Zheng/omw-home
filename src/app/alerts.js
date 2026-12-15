import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, Text, View } from 'react-native';
import { Screen } from '../components/Screen';
import { BottomNav } from '../components/BottomNav';
import { LineBullet } from '../components/LineBullet';
import { AlertCard } from '../components/AlertCard';
import { useAlerts } from '../lib/alerts';
import { timeAgo } from '../lib/mta';
import { usePrefs } from '../lib/prefs';
import { strings } from '../lib/strings';
import { useTheme } from '../lib/theme';

const LANG_TABS = [['zh', '中文'], ['es', 'Español'], ['en', 'English']];

export default function Alerts() {
  const theme = useTheme();
  const { prefs, update } = usePrefs();
  const t = strings(prefs);
  const { status, error, at, alerts, mine, load, target, trStatus, translationConfigured, translationOf } = useAlerts();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const untranslated = target && mine.some((a) => !translationOf(a));
  const note = !untranslated ? '' : trStatus === 'working' ? t.translating : !translationConfigured || trStatus === 'error' ? t.notTranslated : '';

  return (
    <View style={{ flex: 1, backgroundColor: theme.ground }}>
      <Screen>
        <Text accessibilityRole="header" style={{ color: theme.text, fontSize: 30, fontWeight: '700' }}>{t.alertsTitle}</Text>
        <View style={{ flexDirection: 'row', gap: 4, padding: 4, borderRadius: 14, backgroundColor: theme.surface, marginTop: 16 }}>
          {LANG_TABS.map(([id, name]) => {
            const on = prefs.lang === id;
            return (
              <Pressable
                key={id}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                onPress={() => update({ lang: id })}
                style={{ flex: 1, minHeight: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? theme.accent : 'transparent' }}
              >
                <Text style={{ fontSize: 15, fontWeight: '600', color: on ? theme.onAccent : theme.text }}>{name}</Text>
              </Pressable>
            );
          })}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
          {prefs.lines.map((id) => <LineBullet key={id} id={id} size={28} />)}
          {at ? <Text style={{ color: theme.sec, fontSize: 14, marginLeft: 4 }}>{t.updated(timeAgo(at, prefs.lang, prefs.script))}</Text> : null}
        </View>
        {note ? <Text style={{ color: theme.sec, fontSize: 13, lineHeight: 19, marginTop: 10 }}>{note}</Text> : null}

        {status === 'loading' ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
            <ActivityIndicator color={theme.accent} />
            <Text style={{ color: theme.sec }}>{t.loading}</Text>
          </View>
        ) : status === 'error' && alerts.length === 0 ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 16 }}>
            <Text style={{ color: theme.text, fontSize: 18, fontWeight: '700' }}>{t.errorTitle}</Text>
            <Text style={{ color: theme.sec, textAlign: 'center' }}>{t.errorBody}</Text>
            <Text style={{ color: theme.muted, fontSize: 12 }}>{error}</Text>
            <Pressable accessibilityRole="button" onPress={load} style={{ marginTop: 8, minHeight: 44, paddingHorizontal: 20, borderRadius: 12, backgroundColor: theme.accent, justifyContent: 'center' }}>
              <Text style={{ color: theme.onAccent, fontWeight: '700' }}>{t.retry}</Text>
            </Pressable>
          </View>
        ) : (
          <FlatList
            style={{ flex: 1, marginTop: 12 }}
            contentContainerStyle={{ gap: 12, paddingBottom: 16 }}
            data={mine}
            keyExtractor={(a) => a.id}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.accent} />}
            ListEmptyComponent={<Text style={{ color: theme.sec, fontSize: 16, marginTop: 24 }}>{t.empty}</Text>}
            renderItem={({ item }) => <AlertCard alert={item} onlyLines={prefs.lines} />}
          />
        )}
      </Screen>
      <BottomNav active="alerts" labels={{ alerts: t.tabAlerts, home: t.tabHome, settings: t.tabSettings }} />
    </View>
  );
}

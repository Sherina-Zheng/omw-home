import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../components/Screen';
import { BottomNav } from '../components/BottomNav';
import { LineBullet } from '../components/LineBullet';
import { fetchAlerts, kindLabel, timeAgo } from '../lib/mta';
import { usePrefs } from '../lib/prefs';
import { strings } from '../lib/strings';
import { theme } from '../lib/theme';

export default function Alerts() {
  const { prefs } = usePrefs();
  const t = strings(prefs);
  const [state, setState] = useState({ status: 'loading', alerts: [], at: 0 });
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const all = await fetchAlerts();
      setState({ status: 'ok', alerts: all, at: Date.now() / 1000 });
    } catch (e) {
      setState((s) => ({ ...s, status: 'error', error: String(e && e.message) }));
    }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, 60 * 1000);
    return () => clearInterval(id);
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const mine = state.alerts.filter((a) => a.lines.some((l) => prefs.lines.includes(l)));
  const navLabels = { alerts: t.tabAlerts, home: t.tabHome, settings: t.tabSettings };

  return (
    <View style={{ flex: 1, backgroundColor: theme.ground }}>
      <Screen>
        <Text accessibilityRole="header" style={{ color: theme.text, fontSize: 30, fontWeight: '700' }}>{t.alertsTitle}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
          {prefs.lines.map((id) => <LineBullet key={id} id={id} size={30} />)}
          {state.at ? <Text style={{ color: theme.sec, fontSize: 14, marginLeft: 4 }}>{t.updated(timeAgo(state.at, prefs.lang))}</Text> : null}
        </View>
        {prefs.lang !== 'en' && t.translatingSoon ? (
          <Text style={{ color: theme.sec, fontSize: 13, lineHeight: 19, marginTop: 10 }}>{t.translatingSoon}</Text>
        ) : null}

        {state.status === 'loading' ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
            <ActivityIndicator color={theme.accent} />
            <Text style={{ color: theme.sec }}>{t.loading}</Text>
          </View>
        ) : state.status === 'error' && state.alerts.length === 0 ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 16 }}>
            <Text style={{ color: theme.text, fontSize: 18, fontWeight: '700' }}>{t.errorTitle}</Text>
            <Text style={{ color: theme.sec, textAlign: 'center' }}>{t.errorBody}</Text>
            <Text style={{ color: theme.muted, fontSize: 12 }}>{state.error}</Text>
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
            renderItem={({ item }) => (
              <View style={{ padding: 16, borderRadius: 16, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, gap: 10 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  {item.lines.filter((l) => prefs.lines.includes(l)).map((l) => <LineBullet key={l} id={l} size={28} />)}
                  <View style={{ backgroundColor: theme.accent, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 }}>
                    <Text style={{ color: theme.onAccent, fontSize: 13, fontWeight: '700' }}>{kindLabel(item.kind, prefs.lang)}</Text>
                  </View>
                  <Text style={{ marginLeft: 'auto', color: theme.sec, fontSize: 13 }}>{timeAgo(item.updatedAt, prefs.lang)}</Text>
                </View>
                <Text style={{ color: theme.text, fontSize: 16, lineHeight: 24 }}>{item.header}</Text>
              </View>
            )}
          />
        )}
      </Screen>
      <BottomNav active="alerts" labels={navLabels} />
    </View>
  );
}

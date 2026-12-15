import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../components/Screen';
import { BottomNav } from '../components/BottomNav';
import { LineBullet } from '../components/LineBullet';
import { Icon } from '../components/Icon';
import { Card, Pill, PrimaryButton, SectionLabel } from '../components/ui';
import { useAlerts } from '../lib/alerts';
import { usePrefs } from '../lib/prefs';
import { strings } from '../lib/strings';
import { useTheme } from '../lib/theme';
import { lineStatus } from '../lib/trip';

function TripField({ label, value, hint, editing, onChange }) {
  const theme = useTheme();
  return (
    <View style={{ gap: 2 }}>
      <Text style={{ color: theme.sec, fontSize: 13 }}>{label}</Text>
      {editing ? (
        <TextInput
          value={value}
          onChangeText={onChange}
          placeholder={hint}
          placeholderTextColor={theme.muted}
          accessibilityLabel={label}
          style={{ color: theme.text, fontSize: 17, fontWeight: '600', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: theme.accent }}
        />
      ) : (
        <Text style={{ color: value ? theme.text : theme.muted, fontSize: 17, fontWeight: '600' }}>{value || hint}</Text>
      )}
    </View>
  );
}

export default function Home() {
  const theme = useTheme();
  const { prefs, update } = usePrefs();
  const t = strings(prefs);
  const { alerts } = useAlerts();
  const [editing, setEditing] = useState(!prefs.home);
  const [start, setStart] = useState(prefs.start);
  const [home, setHome] = useState(prefs.home);

  const toggleEdit = () => {
    if (editing) update({ start: start.trim(), home: home.trim() });
    setEditing(!editing);
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.ground }}>
      <Screen>
        <Text accessibilityRole="header" style={{ color: theme.text, fontSize: 30, fontWeight: '700' }}>{t.homeTitle}</Text>
        <Text style={{ color: theme.sec, fontSize: 15, lineHeight: 22, marginTop: 6 }}>{t.homeSub}</Text>
        <ScrollView style={{ flex: 1, marginTop: 16 }} contentContainerStyle={{ paddingBottom: 16 }} keyboardShouldPersistTaps="handled">
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View style={{ alignItems: 'center', gap: 4 }}>
              <View style={{ width: 10, height: 10, borderRadius: 5, borderWidth: 2, borderColor: theme.sec }} />
              <View style={{ width: 2, height: 26, backgroundColor: theme.border }} />
              <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: theme.accent }} />
            </View>
            <View style={{ flex: 1, gap: 12 }}>
              <TripField label={t.fromLabel} value={start} hint={t.fromHint} editing={editing} onChange={setStart} />
              <TripField label={t.toLabel} value={home} hint={t.toHint} editing={editing} onChange={setHome} />
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel={editing ? t.done : t.editTrip} onPress={toggleEdit} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: editing ? theme.accent : theme.selected }}>
              <Icon name={editing ? 'check' : 'edit'} size={20} color={editing ? theme.onAccent : theme.text} />
            </Pressable>
          </Card>

          <SectionLabel>{t.myLinesLabel}</SectionLabel>
          <View style={{ gap: 12 }}>
            {prefs.lines.map((line) => {
              const st = lineStatus(line, alerts, prefs);
              return (
                <Card key={line} onPress={() => router.push('/route/' + encodeURIComponent(line))} accessibilityLabel={t.lineName(line)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <LineBullet id={line} size={36} />
                  <View style={{ flex: 1, gap: 6 }}>
                    <Text style={{ color: theme.text, fontSize: 17, fontWeight: '700' }}>{t.lineName(line)}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <Pill label={st.ok ? t.statusOk : st.label} ok={st.ok} />
                      <Text style={{ color: theme.sec, fontSize: 13 }}>{st.alerts.length ? t.alertsOnLine(st.alerts.length) : t.noAlertsOnLine}</Text>
                    </View>
                  </View>
                  <Icon name="chevron" size={18} color={theme.sec} />
                </Card>
              );
            })}
          </View>

          <Card style={{ marginTop: 20, gap: 12 }}>
            <Text style={{ color: theme.text, fontSize: 16, lineHeight: 23 }}>{t.homeShareText}</Text>
            <PrimaryButton icon="send" label={t.shareCta} onPress={() => router.push('/share')} />
          </Card>
        </ScrollView>
      </Screen>
      <BottomNav active="home" labels={{ alerts: t.tabAlerts, home: t.tabHome, settings: t.tabSettings }} />
    </View>
  );
}

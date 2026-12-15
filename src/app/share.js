import { useEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen } from '../components/Screen';
import { Icon } from '../components/Icon';
import { Avatar, BackHeader, PrimaryButton, SectionLabel, SwitchRow } from '../components/ui';
import { useAlerts } from '../lib/alerts';
import { kindLabel, isDisruption } from '../lib/mta';
import { usePrefs } from '../lib/prefs';
import { sendTo } from '../lib/send';
import { currentPosition, mapLink } from '../lib/location';
import { strings } from '../lib/strings';
import { clock } from '../lib/time';
import { useTheme } from '../lib/theme';
import { lineStatus } from '../lib/trip';

function draftMessage({ alertId, line, eta, via, arrived }, { byId, alerts }, prefs, t) {
  if (arrived) return t.msgArrived;
  if (eta && via) return t.msgEta(String(via), clock(Number(eta), prefs.lang));
  const alert = alertId ? byId(String(alertId)) : null;
  if (alert && isDisruption(alert.kind)) {
    const l = alert.lines.find((x) => prefs.lines.includes(x)) || alert.lines[0];
    return t.msgAlert(l, kindLabel(alert.kind, prefs.lang, prefs.script));
  }
  if (line) {
    const st = lineStatus(String(line), alerts, prefs);
    return st.ok ? t.msgHome(String(line)) : t.msgAlert(String(line), st.label);
  }
  return t.msgHome(prefs.lines.slice(0, 2).join(' / '));
}

export default function ShareScreen() {
  const theme = useTheme();
  const params = useLocalSearchParams();
  const { prefs } = usePrefs();
  const t = strings(prefs);
  const alertsCtx = useAlerts();
  const initial = useMemo(() => draftMessage({ alertId: params.alert, line: params.line, eta: params.eta, via: params.via, arrived: params.arrived }, alertsCtx, prefs, t), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [message, setMessage] = useState(initial);
  const [editing, setEditing] = useState(false);
  const arrived = Boolean(params.arrived);
  // "I'm home" goes to everyone by default; other messages to the first contact.
  const [selected, setSelected] = useState(arrived ? prefs.contacts.map((c) => c.id) : prefs.contacts.length ? [prefs.contacts[0].id] : []);
  const [sent, setSent] = useState([]);
  const [withLoc, setWithLoc] = useState(!arrived && Boolean(prefs.shareLocation));
  const [loc, setLoc] = useState({ status: 'idle' }); // idle | working | ok | denied | failed

  const getLocation = async () => {
    setLoc({ status: 'working' });
    try {
      const p = await currentPosition();
      const next = { status: 'ok', pos: p, at: Date.now() };
      setLoc(next);
      return next;
    } catch (e) {
      const next = { status: e && e.message === 'denied' ? 'denied' : 'failed' };
      setLoc(next);
      return next;
    }
  };
  useEffect(() => {
    if (withLoc && loc.status === 'idle') getLocation();
  }, [withLoc]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const queue = prefs.contacts.filter((c) => selected.includes(c.id) && !sent.includes(c.id));
  const next = queue[0];
  const sendNext = async () => {
    if (!next) return router.back();
    try {
      let body = message.trim();
      if (withLoc) {
        // Read the position fresh if the last one is more than a minute old.
        const l = loc.status === 'ok' && Date.now() - loc.at < 60 * 1000 ? loc : await getLocation();
        if (l.status === 'ok') body += '\n' + t.locationLine(mapLink(l.pos));
      }
      await sendTo(next, body);
      setSent((s) => [...s, next.id]);
    } catch {
      // The app could not be opened; leave this contact in the queue.
    }
  };
  const buttonLabel = !next ? t.allSent : sent.length === 0 ? t.send : t.sendNext(next.name);

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <BackHeader title={t.shareTitle} label={t.back} />
        <ScrollView style={{ flex: 1, marginTop: 12 }} contentContainerStyle={{ gap: 10, paddingBottom: 16 }} keyboardShouldPersistTaps="handled">
          {prefs.contacts.length === 0 ? (
            <View style={{ gap: 12 }}>
              <Text style={{ color: theme.sec, fontSize: 16, lineHeight: 24 }}>{t.noContacts}</Text>
              <PrimaryButton icon="plus" label={t.addContact} onPress={() => router.push('/settings/contact')} />
            </View>
          ) : (
            prefs.contacts.map((c) => {
              const on = selected.includes(c.id);
              const done = sent.includes(c.id);
              return (
                <Pressable
                  key={c.id}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                  onPress={() => toggle(c.id)}
                  style={{ minHeight: 64, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 14, borderWidth: on ? 2 : 1, borderColor: on ? theme.accent : theme.border, backgroundColor: on ? theme.selected : theme.surface, flexDirection: 'row', alignItems: 'center', gap: 12 }}
                >
                  <Avatar name={c.name} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: theme.text, fontSize: 16, fontWeight: '600' }}>{c.name}</Text>
                    <Text style={{ color: theme.sec, fontSize: 13 }}>{[t.rel[c.rel], t.via[c.via]].filter(Boolean).join(' · ')}</Text>
                  </View>
                  {done ? <Icon name="check" size={22} color={theme.okText} strokeWidth={2.4} /> : on ? <Icon name="checkBadge" size={22} color={theme.ground} /> : null}
                </Pressable>
              );
            })
          )}

          <SectionLabel>{t.previewLabel}</SectionLabel>
          <View style={{ padding: 16, borderRadius: 16, backgroundColor: theme.surface, borderWidth: editing ? 2 : 1, borderColor: editing ? theme.accent : theme.border, gap: 10 }}>
            {editing ? (
              <TextInput
                value={message}
                onChangeText={setMessage}
                multiline
                autoFocus
                accessibilityLabel={t.previewLabel}
                style={{ color: theme.text, fontSize: 16, lineHeight: 24, minHeight: 96, textAlignVertical: 'top' }}
              />
            ) : (
              <Text style={{ color: theme.text, fontSize: 16, lineHeight: 24 }}>{message}</Text>
            )}
            <Pressable accessibilityRole="button" onPress={() => setEditing(!editing)} style={{ alignSelf: 'flex-end', minHeight: 36, paddingHorizontal: 12, borderRadius: 18, backgroundColor: theme.selected, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Icon name={editing ? 'check' : 'edit'} size={16} color={theme.text} />
              <Text style={{ color: theme.text, fontSize: 14, fontWeight: '600' }}>{editing ? t.editMsgDone : t.editMsg}</Text>
            </Pressable>
          </View>
          <SwitchRow label={t.attachLocation} value={withLoc} onChange={setWithLoc} />
          {withLoc ? (
            <Text style={{ color: loc.status === 'denied' || loc.status === 'failed' ? theme.accent : theme.sec, fontSize: 13, lineHeight: 19 }}>
              {loc.status === 'working' ? t.locating : loc.status === 'ok' ? t.locationReady(Math.round(loc.pos.accuracy || 0)) : loc.status === 'denied' ? t.locationDenied : loc.status === 'failed' ? t.locationFailed : ''}
            </Text>
          ) : null}
          <Text style={{ color: theme.sec, fontSize: 13, lineHeight: 19 }}>{withLoc ? t.attachLocationNote : t.privacyNote}</Text>
        </ScrollView>
        {prefs.contacts.length ? (
          <PrimaryButton icon={next ? 'send' : 'check'} label={buttonLabel} disabled={(selected.length === 0 && !sent.length) || !message.trim()} onPress={sendNext} style={{ marginBottom: 32 }} />
        ) : null}
      </KeyboardAvoidingView>
    </Screen>
  );
}

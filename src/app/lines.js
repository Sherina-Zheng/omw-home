import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../components/Screen';
import { Icon } from '../components/Icon';
import { LineBullet } from '../components/LineBullet';
import { LINE_ROWS } from '../lib/lines';
import { usePrefs } from '../lib/prefs';
import { strings } from '../lib/strings';
import { useTheme } from '../lib/theme';

export default function PickLines() {
  const theme = useTheme();
  const { prefs, update } = usePrefs();
  const [picked, setPicked] = useState(prefs.lines.length ? prefs.lines : []);
  const t = strings(prefs);
  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const finish = () => {
    const firstTime = !prefs.onboarded;
    update({ lines: picked, onboarded: true });
    if (!firstTime && router.canGoBack()) { router.back(); return; }
    // First run: clear welcome and language screens so a swipe can't go back to them.
    if (router.canDismiss()) router.dismissAll();
    router.replace('/home');
  };

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable accessibilityRole="button" accessibilityLabel="返回" onPress={() => (router.canGoBack() ? router.back() : router.replace('/welcome'))} style={{ width: 44, height: 44, justifyContent: 'center' }}>
          <Icon name="back" size={24} color={theme.text} />
        </Pressable>
        {prefs.lang === 'zh' ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={prefs.script === 'hant' ? '切換為简体' : '切换为繁體'}
            onPress={() => update({ script: prefs.script === 'hant' ? 'hans' : 'hant' })}
            style={{ minHeight: 44, paddingHorizontal: 14, borderRadius: 22, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, flexDirection: 'row', alignItems: 'center', gap: 6 }}
          >
            <Text style={{ fontSize: 17, fontWeight: '700', color: prefs.script === 'hant' ? theme.muted : theme.accent }}>简</Text>
            <Icon name="swap" size={16} color={theme.sec} />
            <Text style={{ fontSize: 17, fontWeight: '700', color: prefs.script === 'hant' ? theme.accent : theme.muted }}>繁</Text>
          </Pressable>
        ) : null}
      </View>
      <Text accessibilityRole="header" style={{ color: theme.text, fontSize: 30, fontWeight: '700', marginTop: 12 }}>{t.pickLinesTitle}</Text>
      <Text style={{ color: theme.sec, fontSize: 16, lineHeight: 24, marginTop: 10 }}>{t.pickLinesSub}</Text>
      <ScrollView style={{ flex: 1, marginTop: 16 }} contentContainerStyle={{ gap: 14, paddingVertical: 8 }} indicatorStyle="white" persistentScrollbar>
        {LINE_ROWS.map((row) => (
          <View key={row.join('')} style={{ flexDirection: 'row', gap: 14 }}>
            {row.map((id) => {
              const on = picked.includes(id);
              return (
                <Pressable
                  key={id}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={id + ' line'}
                  onPress={() => toggle(id)}
                  style={{ opacity: on || picked.length === 0 ? 1 : 0.8 }}
                >
                  <LineBullet id={id} size={60} ring={on ? (theme.isLight ? theme.text : '#FFFFFF') : (theme.isLight ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.22)')} />
                  {on ? (
                    <View style={{ position: 'absolute', right: -5, top: -5 }}>
                      <Icon name="checkBadge" size={20} color={theme.ground} />
                    </View>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        ))}
      </ScrollView>
      <Text style={{ color: theme.sec, fontSize: 15, marginVertical: 14 }}>{t.picked(picked.length)}</Text>
      <Pressable
        accessibilityRole="button"
        disabled={picked.length === 0}
        onPress={finish}
        style={{ height: 56, borderRadius: 14, backgroundColor: theme.accent, opacity: picked.length ? 1 : 0.5, alignItems: 'center', justifyContent: 'center', marginBottom: 32 }}
      >
        <Text style={{ color: theme.onAccent, fontSize: 18, fontWeight: '700' }}>{t.done}</Text>
      </Pressable>
    </Screen>
  );
}

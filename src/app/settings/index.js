import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../../components/Screen';
import { BottomNav } from '../../components/BottomNav';
import { LineBullet } from '../../components/LineBullet';
import { Icon } from '../../components/Icon';
import { Avatar, Row, SectionLabel, SwitchRow } from '../../components/ui';
import { usePrefs } from '../../lib/prefs';
import { strings } from '../../lib/strings';
import { themeName, useTheme } from '../../lib/theme';
import { LANG_OPTIONS, langOptionId } from '../../lib/langs';
import { askPermission, shiftTime } from '../../lib/reminder';

const C_LANG = { zh: '中文', en: 'English', es: 'Español' };

export default function Settings() {
  const theme = useTheme();
  const { prefs, basePrefs, update } = usePrefs();
  const t = strings(prefs);
  const lang = LANG_OPTIONS.find((o) => o.id === langOptionId(basePrefs));
  const [remindDenied, setRemindDenied] = useState(false);
  const toggleRemind = async (on) => {
    if (on && !(await askPermission().catch(() => false))) return setRemindDenied(true);
    setRemindDenied(false);
    update({ remindOn: on });
  };
  const removeContact = (id) => update({ contacts: prefs.contacts.filter((c) => c.id !== id) });

  return (
    <View style={{ flex: 1, backgroundColor: theme.ground }}>
      <Screen>
        <Text accessibilityRole="header" style={{ color: theme.text, fontSize: 30, fontWeight: '700' }}>{t.settingsTitle}</Text>
        <ScrollView style={{ flex: 1, marginTop: 4 }} contentContainerStyle={{ gap: 10, paddingBottom: 24 }}>
          <SectionLabel>{t.secLang}</SectionLabel>
          <Row label={t.langRow} value={lang ? lang.native : ''} onPress={() => router.push('/settings/language')} />
          <SwitchRow label={t.showOriginal} value={prefs.showOriginal} onChange={(v) => update({ showOriginal: v })} />

          <SectionLabel>{t.secLines}</SectionLabel>
          <Row value={t.edit} onPress={() => router.push('/lines')}>
            <View style={{ flexDirection: 'row', gap: 6, flexShrink: 1, flexWrap: 'wrap' }}>
              {prefs.lines.map((id) => <LineBullet key={id} id={id} size={32} />)}
            </View>
          </Row>

          <SectionLabel>{t.secRemind}</SectionLabel>
          <SwitchRow label={t.remindRow} value={prefs.remindOn} onChange={toggleRemind} />
          {prefs.remindOn ? (
            <View style={{ minHeight: 56, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 14, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Text style={{ color: theme.text, fontSize: 16, flex: 1 }}>{t.remindAt}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel={t.remindEarlier} onPress={() => update({ remindAt: shiftTime(prefs.remindAt, -15) })} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.selected }}>
                <Text style={{ color: theme.text, fontSize: 22, fontWeight: '600' }}>−</Text>
              </Pressable>
              <Text style={{ color: theme.text, fontSize: 20, fontWeight: '700', minWidth: 64, textAlign: 'center', fontVariant: ['tabular-nums'] }}>{prefs.remindAt}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel={t.remindLater} onPress={() => update({ remindAt: shiftTime(prefs.remindAt, 15) })} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.selected }}>
                <Text style={{ color: theme.text, fontSize: 22, fontWeight: '600' }}>+</Text>
              </Pressable>
            </View>
          ) : null}
          <Text style={{ color: remindDenied ? theme.accent : theme.muted, fontSize: 12 }}>{remindDenied ? t.remindDenied : t.remindNote}</Text>

          <SectionLabel>{t.secContacts}</SectionLabel>
          {prefs.contacts.map((c) => (
            <View key={c.id} style={{ minHeight: 64, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 14, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Avatar name={c.name} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: theme.text, fontSize: 16, fontWeight: '600' }}>{c.name}</Text>
                <Text style={{ color: theme.sec, fontSize: 13 }}>{[t.rel[c.rel], t.via[c.via], C_LANG[c.lang]].filter(Boolean).join(' · ')}</Text>
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel={t.editContact(c.name)} onPress={() => router.push({ pathname: '/settings/contact', params: { id: c.id } })} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="edit" size={18} color={theme.sec} />
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel={t.removeContact(c.name)} onPress={() => removeContact(c.id)} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="close" size={18} color={theme.sec} />
              </Pressable>
            </View>
          ))}
          <Pressable accessibilityRole="button" onPress={() => router.push('/settings/contact')} style={{ minHeight: 56, borderRadius: 14, borderWidth: 1, borderStyle: 'dashed', borderColor: theme.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <Icon name="plus" size={20} color={theme.accent} />
            <Text style={{ color: theme.accent, fontSize: 16, fontWeight: '700' }}>{t.addContact}</Text>
          </Pressable>
          <SwitchRow label={t.shareLocationDefault} value={prefs.shareLocation} onChange={(v) => update({ shareLocation: v })} />
          <Text style={{ color: theme.muted, fontSize: 12 }}>{t.contactsLocal}</Text>

          <SectionLabel>{t.secLook}</SectionLabel>
          <Row label={t.themeRow} value={themeName(prefs.theme, prefs)} onPress={() => router.push('/settings/theme')} />

          <SectionLabel>{t.secAbout}</SectionLabel>
          <Text style={{ color: theme.sec, fontSize: 14, lineHeight: 21 }}>{t.about}</Text>
        </ScrollView>
      </Screen>
      <BottomNav active="settings" labels={{ alerts: t.tabAlerts, home: t.tabHome, settings: t.tabSettings }} />
    </View>
  );
}

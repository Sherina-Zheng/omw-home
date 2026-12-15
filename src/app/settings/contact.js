import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen } from '../../components/Screen';
import { BackHeader, ChoiceChips, PrimaryButton } from '../../components/ui';
import { usePrefs } from '../../lib/prefs';
import { strings } from '../../lib/strings';
import { useTheme } from '../../lib/theme';

function Field({ label, value, onChange, hint, keyboardType }) {
  const theme = useTheme();
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ color: theme.sec, fontSize: 14, fontWeight: '600' }}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={hint}
        placeholderTextColor={theme.muted}
        keyboardType={keyboardType}
        accessibilityLabel={label}
        style={{ minHeight: 52, paddingHorizontal: 16, borderRadius: 14, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, color: theme.text, fontSize: 17 }}
      />
    </View>
  );
}

export default function AddContact() {
  const theme = useTheme();
  const { prefs, update } = usePrefs();
  const t = strings(prefs);
  const { id } = useLocalSearchParams();
  const editing = prefs.contacts.find((c) => c.id === String(id || '')) || null;
  const [name, setName] = useState(editing ? editing.name : '');
  const [rel, setRel] = useState(editing ? editing.rel : 'family');
  const [via, setVia] = useState(editing ? editing.via : 'wechat');
  const [handle, setHandle] = useState(editing ? editing.handle : '');
  const [lang, setLang] = useState(editing ? editing.lang : prefs.lang);
  const [error, setError] = useState('');

  const needsPhone = via !== 'wechat';
  const save = () => {
    if (!name.trim()) return setError(t.needName);
    if (needsPhone && handle.replace(/\D/g, '').length < 7) return setError(t.needPhone);
    const contact = { id: editing ? editing.id : String(Date.now()), name: name.trim(), rel, via, handle: handle.trim(), lang };
    update({ contacts: editing ? prefs.contacts.map((c) => (c.id === editing.id ? contact : c)) : [...prefs.contacts, contact] });
    router.back();
  };

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <BackHeader title={editing ? t.editContactTitle : t.addContact} label={t.back} fallback="/settings" />
        <Text style={{ color: theme.sec, fontSize: 15, marginTop: 6 }}>{t.addContactSub}</Text>
        <ScrollView style={{ flex: 1, marginTop: 16 }} contentContainerStyle={{ gap: 20, paddingBottom: 16 }} keyboardShouldPersistTaps="handled">
          <Field label={t.nameLabel} value={name} onChange={setName} hint={t.nameHint} />
          <View style={{ gap: 8 }}>
            <Text style={{ color: theme.sec, fontSize: 14, fontWeight: '600' }}>{t.relLabel}</Text>
            <ChoiceChips label={t.relLabel} value={rel} onChange={setRel} options={Object.entries(t.rel)} />
          </View>
          <View style={{ gap: 8 }}>
            <Text style={{ color: theme.sec, fontSize: 14, fontWeight: '600' }}>{t.viaLabel}</Text>
            <ChoiceChips label={t.viaLabel} value={via} onChange={setVia} options={Object.entries(t.via)} />
          </View>
          <View style={{ gap: 8 }}>
            <Text style={{ color: theme.sec, fontSize: 14, fontWeight: '600' }}>{t.cLangLabel}</Text>
            <ChoiceChips label={t.cLangLabel} value={lang} onChange={setLang} options={[['zh', '中文'], ['en', 'English'], ['es', 'Español']]} />
          </View>
          <Field
            label={needsPhone ? t.handlePhone : t.handleWechat}
            value={handle}
            onChange={setHandle}
            hint={needsPhone ? t.handlePhoneHint : t.handleWechatHint}
            keyboardType={needsPhone ? 'phone-pad' : 'default'}
          />
          {error ? <Text accessibilityLiveRegion="polite" style={{ color: theme.accent, fontSize: 15 }}>{error}</Text> : null}
        </ScrollView>
        <PrimaryButton label={t.save} onPress={save} style={{ marginBottom: 32 }} />
      </KeyboardAvoidingView>
    </Screen>
  );
}

import { useEffect, useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { Icon } from './Icon';
import { PrimaryButton } from './ui';
import { LANG_OPTIONS, langOptionId } from '../lib/langs';
import { QUICK_LANG_MS, usePrefs } from '../lib/prefs';
import { strings } from '../lib/strings';
import { useTheme } from '../lib/theme';

// Top-right globe: show the app in another language for 5 minutes, for
// example to show an alert to someone who reads Spanish. Settings keep the
// rider's own language.
export function QuickLang() {
  const theme = useTheme();
  const { prefs, basePrefs, update, quickLang, setTempLang, clearTempLang } = usePrefs();
  const t = strings(prefs);
  const [tip, setTip] = useState(false);
  const [menu, setMenu] = useState(false);

  const open = () => {
    if (!basePrefs.seenQuickLangTip) setTip(true);
    else setMenu(true);
  };
  const pick = (o) => {
    setMenu(false);
    if (o.id === langOptionId(basePrefs)) clearTempLang();
    else setTempLang(o.lang, o.script);
  };

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t.quickLangLabel}
        onPress={open}
        style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: quickLang ? theme.accent : theme.surface, borderWidth: 1, borderColor: quickLang ? theme.accent : theme.border }}
      >
        <Icon name="globe" size={22} color={quickLang ? theme.onAccent : theme.text} strokeWidth={1.8} />
      </Pressable>

      <Modal visible={tip} transparent animationType="fade" onRequestClose={() => setTip(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', padding: 24 }}>
          <View style={{ backgroundColor: theme.surface, borderRadius: 20, padding: 24, gap: 14, borderWidth: 1, borderColor: theme.border }}>
            <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: theme.selected, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="globe" size={26} color={theme.accent} strokeWidth={1.8} />
            </View>
            <Text style={{ color: theme.text, fontSize: 22, fontWeight: '700' }}>{t.quickLangTipTitle}</Text>
            <Text style={{ color: theme.sec, fontSize: 16, lineHeight: 24 }}>{t.quickLangTipBody}</Text>
            <PrimaryButton
              label={t.quickLangTipOk}
              onPress={() => {
                update({ seenQuickLangTip: true });
                setTip(false);
                setMenu(true);
              }}
            />
          </View>
        </View>
      </Modal>

      <Modal visible={menu} transparent animationType="fade" onRequestClose={() => setMenu(false)}>
        <Pressable accessibilityRole="button" accessibilityLabel={t.back} onPress={() => setMenu(false)} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'flex-end', paddingTop: 100, paddingHorizontal: 16 }}>
          <View style={{ width: 240, backgroundColor: theme.surface, borderRadius: 16, borderWidth: 1, borderColor: theme.border, overflow: 'hidden' }}>
            {LANG_OPTIONS.map((o, i) => {
              const on = o.id === langOptionId(prefs);
              const isDefault = o.id === langOptionId(basePrefs);
              return (
                <Pressable
                  key={o.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  onPress={() => pick(o)}
                  style={{ minHeight: 52, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: i ? 1 : 0, borderTopColor: theme.border }}
                >
                  <View>
                    <Text style={{ color: theme.text, fontSize: 17, fontWeight: on ? '700' : '500' }}>{o.native}</Text>
                    {isDefault ? <Text style={{ color: theme.sec, fontSize: 12 }}>{t.quickLangDefault}</Text> : null}
                  </View>
                  {on ? <Icon name="check" size={20} color={theme.accent} strokeWidth={2.4} /> : null}
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

// Thin bar shown while a quick switch is on, with time left and a way back.
export function QuickLangBar() {
  const theme = useTheme();
  const { prefs, basePrefs, quickLang, clearTempLang } = usePrefs();
  const [, tick] = useState(0);
  useEffect(() => {
    if (!quickLang) return undefined;
    const i = setInterval(() => tick((n) => n + 1), 15 * 1000);
    return () => clearInterval(i);
  }, [quickLang]);
  if (!quickLang) return null;
  const t = strings(prefs);
  const mins = Math.max(1, Math.ceil((quickLang.until - Date.now()) / 60000));
  const base = LANG_OPTIONS.find((o) => o.id === langOptionId(basePrefs));
  return (
    <View style={{ marginTop: 10, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 12, backgroundColor: theme.selected, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Icon name="globe" size={16} color={theme.accent} strokeWidth={1.8} />
      <Text style={{ color: theme.text, fontSize: 13, flex: 1 }}>{t.quickLangLeft(mins, base ? base.native : '')}</Text>
      <Pressable accessibilityRole="button" onPress={clearTempLang} style={{ minHeight: 32, paddingHorizontal: 10, justifyContent: 'center' }}>
        <Text style={{ color: theme.accent, fontSize: 13, fontWeight: '700' }}>{t.quickLangBack}</Text>
      </Pressable>
    </View>
  );
}

export { QUICK_LANG_MS };

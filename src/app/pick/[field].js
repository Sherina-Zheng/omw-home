import { useMemo, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen } from '../../components/Screen';
import { LineBullet } from '../../components/LineBullet';
import { BackHeader } from '../../components/ui';
import { usePrefs } from '../../lib/prefs';
import { searchPlaces, zhName } from '../../lib/stations';
import { strings } from '../../lib/strings';
import { useTheme } from '../../lib/theme';

export default function PickStation() {
  const theme = useTheme();
  const { field } = useLocalSearchParams();
  const isFrom = field === 'from';
  const { prefs, update } = usePrefs();
  const t = strings(prefs);
  const [q, setQ] = useState('');
  const results = useMemo(() => searchPlaces(q), [q]);
  const current = isFrom ? prefs.tripFrom : prefs.tripTo;

  const pick = (key) => {
    update(isFrom ? { tripFrom: key } : { tripTo: key });
    router.back();
  };

  return (
    <Screen>
      <BackHeader title={isFrom ? t.pickFrom : t.pickTo} label={t.back} fallback="/home" />
      <TextInput
        value={q}
        onChangeText={setQ}
        placeholder={t.searchHint}
        placeholderTextColor={theme.muted}
        autoFocus
        autoCorrect={false}
        accessibilityLabel={t.searchHint}
        style={{ marginTop: 16, minHeight: 52, paddingHorizontal: 16, borderRadius: 14, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, color: theme.text, fontSize: 17 }}
      />
      <FlatList
        style={{ flex: 1, marginTop: 12 }}
        data={results}
        keyExtractor={(p) => p.key}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 24 }}
        renderItem={({ item }) => {
          const on = item.key === current;
          const zh = zhName(item.name, prefs);
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              onPress={() => pick(item.key)}
              style={{ minHeight: 60, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: theme.border, gap: 6 }}
            >
              <Text style={{ color: on ? theme.accent : theme.text, fontSize: 17, fontWeight: '600' }}>{zh || item.name}</Text>
              {zh ? <Text style={{ color: theme.sec, fontSize: 13, marginTop: -4 }}>{item.name}</Text> : null}
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
                {item.lines.map((l) => <LineBullet key={l} id={l} size={22} />)}
              </View>
            </Pressable>
          );
        }}
      />
    </Screen>
  );
}

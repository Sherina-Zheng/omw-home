import { useState } from 'react';
import { FlatList, Modal, Pressable, Text, View } from 'react-native';
import { useTheme } from '../lib/theme';
import { Icon } from './Icon';

// Every 15 minutes through the day: 00:00 … 23:45.
const TIMES = Array.from({ length: 96 }, (_, i) => String(Math.floor(i / 4)).padStart(2, '0') + ':' + String((i % 4) * 15).padStart(2, '0'));
const ROW = 52;

// A dropdown-style select: shows the chosen time, opens a list to pick from.
export function TimeSelect({ label, value, onChange }) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const index = Math.max(0, TIMES.indexOf(value));

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label + ' ' + value}
        onPress={() => setOpen(true)}
        style={{ minHeight: 56, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 14, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, flexDirection: 'row', alignItems: 'center', gap: 12 }}
      >
        <Text style={{ color: theme.text, fontSize: 16, flex: 1 }}>{label}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, backgroundColor: theme.selected }}>
          <Text style={{ color: theme.text, fontSize: 18, fontWeight: '700', fontVariant: ['tabular-nums'] }}>{value}</Text>
          <View style={{ transform: [{ rotate: '90deg' }] }}>
            <Icon name="chevron" size={16} color={theme.sec} />
          </View>
        </View>
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable onPress={() => setOpen(false)} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: 32 }}>
          <Pressable style={{ maxHeight: 420, borderRadius: 18, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, overflow: 'hidden' }}>
            <Text style={{ color: theme.sec, fontSize: 13, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 8 }}>{label}</Text>
            <FlatList
              data={TIMES}
              keyExtractor={(x) => x}
              initialScrollIndex={Math.max(0, index - 3)}
              getItemLayout={(_, i) => ({ length: ROW, offset: ROW * i, index: i })}
              renderItem={({ item }) => {
                const on = item === value;
                return (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: on }}
                    onPress={() => { onChange(item); setOpen(false); }}
                    style={{ height: ROW, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', backgroundColor: on ? theme.selected : 'transparent' }}
                  >
                    <Text style={{ color: on ? theme.accent : theme.text, fontSize: 18, fontWeight: on ? '700' : '500', flex: 1, fontVariant: ['tabular-nums'] }}>{item}</Text>
                    {on ? <Icon name="check" size={18} color={theme.accent} /> : null}
                  </Pressable>
                );
              }}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

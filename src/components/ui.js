import { Pressable, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Icon } from './Icon';
import { useTheme } from '../lib/theme';

export function BackHeader({ title, label = '返回', fallback = '/alerts', right = null }) {
  const theme = useTheme();
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          onPress={() => (router.canGoBack() ? router.back() : router.replace(fallback))}
          style={{ width: 44, height: 44, justifyContent: 'center' }}
        >
          <Icon name="back" size={24} color={theme.text} />
        </Pressable>
        {right}
      </View>
      {title ? (
        <Text accessibilityRole="header" style={{ color: theme.text, fontSize: 30, lineHeight: 36, fontWeight: '700' }}>{title}</Text>
      ) : null}
    </View>
  );
}

export function SectionLabel({ children, style }) {
  const theme = useTheme();
  return <Text style={[{ color: theme.sec, fontSize: 13, fontWeight: '600', letterSpacing: 0.6, marginTop: 20, marginBottom: 8 }, style]}>{children}</Text>;
}

export function Card({ children, style, onPress, selected, accessibilityLabel }) {
  const theme = useTheme();
  const s = [
    { padding: 16, borderRadius: 16, backgroundColor: selected ? theme.selected : theme.surface, borderWidth: selected ? 2 : 1, borderColor: selected ? theme.accent : theme.border },
    style,
  ];
  if (!onPress) return <View style={s}>{children}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} onPress={onPress} style={({ pressed }) => [s, pressed && { opacity: 0.85 }]}>
      {children}
    </Pressable>
  );
}

export function Row({ label, value, onPress, children }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{ minHeight: 56, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 14, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}
    >
      <View style={{ flex: 1 }}>{children || <Text style={{ color: theme.text, fontSize: 16 }}>{label}</Text>}</View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
        {value ? <Text style={{ color: theme.sec, fontSize: 15 }}>{value}</Text> : null}
        <Icon name="chevron" size={18} color={theme.sec} />
      </View>
    </Pressable>
  );
}

export function SwitchRow({ label, value, onChange }) {
  const theme = useTheme();
  return (
    <View style={{ minHeight: 56, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 14, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <Text style={{ color: theme.text, fontSize: 16, flex: 1 }}>{label}</Text>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={onChange}
        trackColor={{ true: theme.accent, false: theme.off }}
        thumbColor={value ? theme.onAccent : '#FFFFFF'}
        ios_backgroundColor={theme.off}
        style={{ flexShrink: 0 }}
      />
    </View>
  );
}

export function PrimaryButton({ label, onPress, disabled, icon, style }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[{ minHeight: 56, borderRadius: 14, backgroundColor: theme.accent, opacity: disabled ? 0.5 : 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 16 }, style]}
    >
      {icon ? <Icon name={icon} size={20} color={theme.onAccent} /> : null}
      <Text style={{ color: theme.onAccent, fontSize: 17, fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );
}

export function SecondaryButton({ label, onPress, icon, style }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[{ minHeight: 56, borderRadius: 14, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 16 }, style]}
    >
      {icon ? <Icon name={icon} size={20} color={theme.text} /> : null}
      <Text style={{ color: theme.text, fontSize: 17, fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );
}

export function Pill({ label, ok }) {
  const theme = useTheme();
  return (
    <View style={{ backgroundColor: ok ? theme.okBg : theme.accent, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 }}>
      <Text style={{ color: ok ? theme.okText : theme.onAccent, fontSize: 13, fontWeight: '700', letterSpacing: 0.3 }}>{label}</Text>
    </View>
  );
}

export function ChoiceChips({ options, value, onChange, label }) {
  const theme = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {options.map(([id, name]) => {
        const on = id === value;
        return (
          <Pressable
            key={id}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => onChange(id)}
            style={{ minHeight: 44, paddingHorizontal: 18, borderRadius: 22, justifyContent: 'center', backgroundColor: on ? theme.accent : theme.surface, borderWidth: 1, borderColor: on ? theme.accent : theme.border }}
          >
            <Text style={{ fontSize: 15, fontWeight: '600', color: on ? theme.onAccent : theme.text }}>{name}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Avatar({ name }) {
  const theme = useTheme();
  const initial = (name || '?').trim().slice(0, 1).toUpperCase();
  return (
    <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: theme.selected, borderWidth: 1, borderColor: theme.border, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: theme.text, fontSize: 17, fontWeight: '700' }}>{initial}</Text>
    </View>
  );
}

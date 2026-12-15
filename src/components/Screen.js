import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { theme } from '../lib/theme';

export function Screen({ children, padded = true }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: theme.ground, paddingTop: insets.top + 12, paddingHorizontal: padded ? 24 : 0 }}>
      <StatusBar style="light" />
      {children}
    </View>
  );
}

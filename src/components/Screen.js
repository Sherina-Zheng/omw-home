import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useTheme } from '../lib/theme';

export function Screen({ children, padded = true }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: theme.ground, paddingTop: insets.top + 12, paddingHorizontal: padded ? 24 : 0 }}>
      <StatusBar style={theme.isLight ? "dark" : "light"} />
      {children}
    </View>
  );
}

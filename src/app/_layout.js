import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PrefsProvider } from '../lib/prefs';
import { theme } from '../lib/theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <PrefsProvider>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.ground } }} />
      </PrefsProvider>
    </SafeAreaProvider>
  );
}

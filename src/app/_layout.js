import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PrefsProvider } from '../lib/prefs';
import { AlertsProvider } from '../lib/alerts';
import { useTheme } from '../lib/theme';

function ThemedStack() {
  const theme = useTheme();
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.ground } }} />;
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <PrefsProvider>
        <AlertsProvider>
          <ThemedStack />
        </AlertsProvider>
      </PrefsProvider>
    </SafeAreaProvider>
  );
}

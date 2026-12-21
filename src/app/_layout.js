import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PrefsProvider } from '../lib/prefs';
import { AlertsProvider } from '../lib/alerts';
import { useTheme } from '../lib/theme';
import { ReminderSync } from '../components/ReminderSync';

// Keep the 归 · omw launch screen up long enough to be seen, then fade it out.
const SPLASH_MS = 1800;
SplashScreen.preventAutoHideAsync().catch(() => {});
SplashScreen.setOptions({ duration: 500, fade: true });

function ThemedStack() {
  const theme = useTheme();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.ground } }}>
      {/* The tab pages own sideways swipes, so the iOS edge swipe-back is off here. */}
      <Stack.Screen name="home" options={{ gestureEnabled: false }} />
      <Stack.Screen name="alerts" options={{ gestureEnabled: false }} />
    </Stack>
  );
}

export default function RootLayout() {
  useEffect(() => {
    const id = setTimeout(() => { SplashScreen.hideAsync().catch(() => {}); }, SPLASH_MS);
    return () => clearTimeout(id);
  }, []);

  return (
    <SafeAreaProvider>
      <PrefsProvider>
        <AlertsProvider>
          <ThemedStack />
          <ReminderSync />
        </AlertsProvider>
      </PrefsProvider>
    </SafeAreaProvider>
  );
}

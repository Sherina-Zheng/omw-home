import { View } from 'react-native';
import { Redirect } from 'expo-router';
import { usePrefs } from '../lib/prefs';
import { useTheme } from '../lib/theme';

export default function Index() {
  const theme = useTheme();
  const { prefs, ready } = usePrefs();
  if (!ready) return <View style={{ flex: 1, backgroundColor: theme.ground }} />;
  if (!prefs.onboarded) return <Redirect href="/welcome" />;
  return <Redirect href="/alerts" />;
}

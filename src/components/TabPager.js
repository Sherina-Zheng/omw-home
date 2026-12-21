import { useEffect, useRef, useState } from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';
import { BottomNav } from './BottomNav';
import { AlertsTab } from '../screens/AlertsTab';
import { HomeTab } from '../screens/HomeTab';
import { SettingsTab } from '../screens/SettingsTab';
import { usePrefs } from '../lib/prefs';
import { strings } from '../lib/strings';
import { useTheme } from '../lib/theme';
import { TAB_KEYS, onTabRequest } from '../lib/tabs';

const PAGES = { alerts: AlertsTab, home: HomeTab, settings: SettingsTab };

// The three main pages sit side by side. Tapping a tab slides to it,
// and a sideways swipe moves to the neighbouring page.
export function TabPager({ initial = 'alerts' }) {
  const theme = useTheme();
  const { prefs } = usePrefs();
  const t = strings(prefs);
  const { width } = useWindowDimensions();
  const scroller = useRef(null);
  const [index, setIndex] = useState(Math.max(0, TAB_KEYS.indexOf(initial)));
  const indexRef = useRef(index);
  indexRef.current = index;
  // A page is built the first time it is opened, not all three at launch.
  const [seen, setSeen] = useState(() => new Set([TAB_KEYS[index]]));
  useEffect(() => {
    const key = TAB_KEYS[index];
    if (!seen.has(key)) setSeen((s) => new Set(s).add(key));
  }, [index]);

  const goTo = (i, animated = true) => {
    setIndex(i);
    scroller.current?.scrollTo({ x: i * width, y: 0, animated });
  };

  useEffect(() => onTabRequest((key) => {
    const i = TAB_KEYS.indexOf(key);
    if (i >= 0) goTo(i, false);
  }), [width]);

  // Keep the current page in place when the screen width changes.
  useEffect(() => {
    scroller.current?.scrollTo({ x: indexRef.current * width, y: 0, animated: false });
  }, [width]);

  const onScroll = (e) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / width);
    if (i !== indexRef.current && i >= 0 && i < TAB_KEYS.length) setIndex(i);
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.ground }}>
      <ScrollView
        ref={scroller}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        directionalLockEnabled
        keyboardShouldPersistTaps="handled"
        contentOffset={{ x: index * width, y: 0 }}
        onScroll={onScroll}
        scrollEventThrottle={16}
        style={{ flex: 1 }}
      >
        {TAB_KEYS.map((key) => {
          const Page = PAGES[key];
          return (
            <View key={key} style={{ width }} accessibilityElementsHidden={key !== TAB_KEYS[index]} importantForAccessibility={key === TAB_KEYS[index] ? 'auto' : 'no-hide-descendants'}>
              {seen.has(key) ? <Page /> : null}
            </View>
          );
        })}
      </ScrollView>
      <BottomNav active={TAB_KEYS[index]} onSelect={(key) => goTo(TAB_KEYS.indexOf(key))} labels={{ alerts: t.tabAlerts, home: t.tabHome, settings: t.tabSettings }} />
    </View>
  );
}

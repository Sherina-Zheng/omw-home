import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, PanResponder, View, useWindowDimensions } from 'react-native';
import { BottomNav } from './BottomNav';
import { AlertsTab } from '../screens/AlertsTab';
import { HomeTab } from '../screens/HomeTab';
import { SettingsTab } from '../screens/SettingsTab';
import { usePrefs } from '../lib/prefs';
import { strings } from '../lib/strings';
import { useTheme } from '../lib/theme';
import { TAB_KEYS, onTabRequest } from '../lib/tabs';

const PAGES = { alerts: AlertsTab, home: HomeTab, settings: SettingsTab };
const LAST = TAB_KEYS.length - 1;

// The three main pages sit side by side in one row that we move ourselves.
// Tapping a tab slides the row to that page; a sideways swipe moves to the
// neighbouring page. The row always comes to rest exactly on a page, so it
// can never stop halfway between two pages (which a paging ScrollView did on iOS).
export function TabPager({ initial = 'alerts' }) {
  const theme = useTheme();
  const { prefs } = usePrefs();
  const t = strings(prefs);
  const { width } = useWindowDimensions();
  const [index, setIndex] = useState(Math.max(0, TAB_KEYS.indexOf(initial)));
  const indexRef = useRef(index);
  const widthRef = useRef(width);
  indexRef.current = index;
  widthRef.current = width;
  const x = useRef(new Animated.Value(-index * width)).current;

  // A page is built the first time it is opened, not all three at launch.
  const [seen, setSeen] = useState(() => new Set([TAB_KEYS[index]]));
  useEffect(() => {
    const key = TAB_KEYS[index];
    if (!seen.has(key)) setSeen((s) => new Set(s).add(key));
  }, [index]);

  const goTo = (i, animated = true) => {
    const target = Math.max(0, Math.min(LAST, i));
    setIndex(target);
    x.stopAnimation();
    const to = -target * widthRef.current;
    if (!animated) { x.setValue(to); return; }
    Animated.timing(x, { toValue: to, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  };
  const goToRef = useRef(goTo);
  goToRef.current = goTo;

  useEffect(() => onTabRequest((key) => {
    const i = TAB_KEYS.indexOf(key);
    if (i >= 0) goToRef.current(i, false);
  }), []);

  // Keep the current page in place when the screen width changes.
  useEffect(() => { x.setValue(-indexRef.current * width); }, [width]);

  const pan = useMemo(() => PanResponder.create({
    // Only clearly sideways drags move pages; vertical scrolling and
    // sideways lists inside a page (such as the line chips) still work.
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 14 && Math.abs(g.dx) > Math.abs(g.dy) * 2,
    onPanResponderGrant: () => x.stopAnimation(),
    onPanResponderMove: (_, g) => {
      const w = widthRef.current;
      const i = indexRef.current;
      let dx = g.dx;
      if ((i === 0 && dx > 0) || (i === LAST && dx < 0)) dx /= 3; // resist past the ends
      x.setValue(-i * w + dx);
    },
    onPanResponderRelease: (_, g) => {
      const w = widthRef.current;
      const i = indexRef.current;
      let next = i;
      if (g.dx < -w * 0.25 || g.vx < -0.5) next = i + 1;
      else if (g.dx > w * 0.25 || g.vx > 0.5) next = i - 1;
      goToRef.current(next);
    },
    onPanResponderTerminate: () => goToRef.current(indexRef.current),
  }), []);

  return (
    <View style={{ flex: 1, backgroundColor: theme.ground }}>
      <View style={{ flex: 1, overflow: 'hidden' }} {...pan.panHandlers}>
        <Animated.View style={{ flex: 1, flexDirection: 'row', width: width * TAB_KEYS.length, transform: [{ translateX: x }] }}>
          {TAB_KEYS.map((key) => {
            const Page = PAGES[key];
            const on = key === TAB_KEYS[index];
            return (
              <View key={key} style={{ width, flex: 0, height: '100%' }} accessibilityElementsHidden={!on} importantForAccessibility={on ? 'auto' : 'no-hide-descendants'}>
                {seen.has(key) ? <Page /> : null}
              </View>
            );
          })}
        </Animated.View>
      </View>
      <BottomNav active={TAB_KEYS[index]} onSelect={(key) => goTo(TAB_KEYS.indexOf(key))} labels={{ alerts: t.tabAlerts, home: t.tabHome, settings: t.tabSettings }} />
    </View>
  );
}

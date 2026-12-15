import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Card, Pill } from './ui';
import { AlertText } from './AlertText';
import { LineBullet } from './LineBullet';
import { kindLabel, timeAgo } from '../lib/mta';
import { useAlerts } from '../lib/alerts';
import { usePrefs } from '../lib/prefs';
import { useTheme } from '../lib/theme';

export function AlertCard({ alert, onlyLines }) {
  const theme = useTheme();
  const { prefs } = usePrefs();
  const { translationOf } = useAlerts();
  const tr = translationOf(alert);
  const text = tr ? tr.text : alert.header;
  const lines = onlyLines ? alert.lines.filter((l) => onlyLines.includes(l)) : alert.lines;
  return (
    <Card onPress={() => router.push('/alert/' + encodeURIComponent(alert.id))} style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        {lines.map((l) => <LineBullet key={l} id={l} size={32} />)}
        <Pill label={kindLabel(alert.kind, prefs.lang, prefs.script)} />
        <Text style={{ marginLeft: 'auto', color: theme.sec, fontSize: 13 }}>{timeAgo(alert.updatedAt, prefs.lang, prefs.script)}</Text>
      </View>
      <AlertText style={{ color: theme.text, fontSize: 16, lineHeight: 24 }}>{text}</AlertText>
      {tr && prefs.showOriginal ? (
        <Text numberOfLines={1} style={{ color: theme.sec, fontSize: 12, lineHeight: 17 }}>
          <Text style={{ fontWeight: '600' }}>EN</Text> · {alert.header.replace(/\[([^\]]{1,30})\]/g, '$1')}
        </Text>
      ) : null}
    </Card>
  );
}

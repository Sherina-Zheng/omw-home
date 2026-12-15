import { useEffect } from 'react';
import { router } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { usePrefs } from '../lib/prefs';
import { strings } from '../lib/strings';
import { cancelReminder, scheduleReminder } from '../lib/reminder';

// Keeps the daily reminder in step with settings (time, lines, language),
// and opens the alerts screen when the rider taps it.
export function ReminderSync() {
  const { basePrefs: prefs, ready } = usePrefs();
  const response = Notifications.useLastNotificationResponse();

  useEffect(() => {
    if (!ready) return;
    const t = strings(prefs);
    const lines = prefs.lines.slice(0, 3).join(' / ');
    (prefs.remindOn && lines ? scheduleReminder(prefs.remindAt, t.remindTitle, t.remindBody(lines)) : cancelReminder()).catch(() => {});
  }, [ready, prefs.remindOn, prefs.remindAt, prefs.lines, prefs.lang, prefs.script]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const url = response && response.notification.request.content.data && response.notification.request.content.data.url;
    if (url && ready && prefs.onboarded) router.navigate(url);
  }, [response, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  return null;
}

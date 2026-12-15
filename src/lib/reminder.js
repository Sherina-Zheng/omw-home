import * as Notifications from 'expo-notifications';

// Daily departure reminder, scheduled on this phone only (no server, no
// account). Tapping it opens the app on the alerts screen.

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

const ID = 'omw-home-departure';

export function parseTime(hhmm) {
  const [h, m] = String(hhmm || '23:30').split(':').map(Number);
  return { hour: (h || 0) % 24, minute: (m || 0) % 60 };
}

export function shiftTime(hhmm, minutes) {
  const { hour, minute } = parseTime(hhmm);
  const total = (((hour * 60 + minute + minutes) % 1440) + 1440) % 1440;
  return String(Math.floor(total / 60)).padStart(2, '0') + ':' + String(total % 60).padStart(2, '0');
}

export async function askPermission() {
  const cur = await Notifications.getPermissionsAsync();
  if (cur.granted) return true;
  const res = await Notifications.requestPermissionsAsync();
  return Boolean(res.granted);
}

export async function cancelReminder() {
  await Notifications.cancelScheduledNotificationAsync(ID).catch(() => {});
}

// Replaces any earlier reminder with one at hhmm every day.
export async function scheduleReminder(hhmm, title, body) {
  await cancelReminder();
  const { hour, minute } = parseTime(hhmm);
  await Notifications.scheduleNotificationAsync({
    identifier: ID,
    content: { title, body, data: { url: '/alerts' } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute },
  });
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }

  try {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  } catch (err) {
    console.warn('Error requesting notification permission:', err);
    return false;
  }
}

export function isNotificationGranted(): boolean {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  return Notification.permission === 'granted';
}

export function showPushNotification(title: string, body: string, icon = '🎓'): void {
  if (typeof window === 'undefined' || !('Notification' in window)) return;

  if (Notification.permission === 'granted') {
    try {
      new Notification(title, {
        body,
        icon: 'https://api.iconify.design/lucide:graduation-cap.svg?color=%234f46e5',
        badge: 'https://api.iconify.design/lucide:book-open.svg?color=%234f46e5',
        tag: 'qadam-evening-checkin',
      });
    } catch (err) {
      console.warn('Could not display push notification:', err);
    }
  }
}

export const PUBLIC_APP_URL = 'https://qadam-ai.ai.studio';

/**
 * Saves reminder preferences to server database
 */
export async function syncReminderPreferencesToServer(payload: {
  userId: string;
  name: string;
  language: string;
  slot: string;
  customTime: string;
  customHour?: number;
  enabled: boolean;
  siteUrl?: string;
}): Promise<boolean> {
  try {
    const liveOrigin = PUBLIC_APP_URL;
    const res = await fetch('/api/reminders/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...payload,
        siteUrl: payload.siteUrl || liveOrigin,
        timezone: 'Asia/Almaty',
        timezoneOffset: -300,
      }),
    });
    const data = await res.json();
    return Boolean(data.success);
  } catch (err) {
    console.warn('Failed to sync reminder preferences with server:', err);
    return false;
  }
}

/**
  * Checks server for any scheduled reminder for this user
  */
export async function checkServerPendingReminders(userId: string): Promise<{ title: string; body: string } | null> {
  try {
    const res = await fetch(`/api/reminders/check/${encodeURIComponent(userId)}`);
    const data = await res.json();
    if (data.shouldRemind && data.message) {
      return data.message;
    }
    return null;
  } catch (err) {
    console.warn('Failed to check server reminders:', err);
    return null;
  }
}

/**
 * Triggers an immediate server-side reminder dispatch (/api/reminders/test_send)
 */
export async function triggerServerTestSend(userId: string, name: string, language: string): Promise<{
  success: boolean;
  message?: { title: string; body: string };
  userLocalTime?: string;
  serverUtcTime?: string;
}> {
  try {
    const res = await fetch('/api/reminders/test_send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, name, language }),
    });
    const data = await res.json();
    return data;
  } catch (err) {
    console.error('Failed to trigger server test send:', err);
    return { success: false };
  }
}

const REMINDER_ID_KEY = 'qadam_reminder_id';
let memoryReminderId = '';

/**
 * Random ID for this browser's reminder settings. Student names are not used as IDs,
 * because they can be guessed and two students can share one.
 */
export function getReminderUserId(): string {
  try {
    const saved = localStorage.getItem(REMINDER_ID_KEY);
    if (saved) return saved;
  } catch {
    // Storage unavailable: use an ID for this visit only
  }
  if (!memoryReminderId) {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    memoryReminderId = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  try {
    localStorage.setItem(REMINDER_ID_KEY, memoryReminderId);
  } catch {
    // Ignore: the in-memory ID still works for this visit
  }
  return memoryReminderId;
}

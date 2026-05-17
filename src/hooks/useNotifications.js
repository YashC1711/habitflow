import { useEffect } from 'react';
import { useAuth } from './useAuthContext';

export const useNotifications = () => {
  const { profile } = useAuth();

  const requestPermission = async () => {
    if (!('Notification' in window)) return false;
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  };

  const scheduleReminder = (time, habits) => {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;

    const [hours, minutes] = time.split(':').map(Number);
    const now = new Date();
    let reminderTime = new Date();
    reminderTime.setHours(hours, minutes, 0, 0);

    if (reminderTime <= now) reminderTime.setDate(reminderTime.getDate() + 1);

    const msUntilReminder = reminderTime - now;

    // Store timeout ID so we can clear it
    const existingTimeout = localStorage.getItem('habitflow_reminder_timeout');
    if (existingTimeout) clearTimeout(parseInt(existingTimeout));

    const timeoutId = setTimeout(() => {
      const incompletedCount = habits ? habits.length : 0;
      new Notification('🔥 HabitFlow Reminder', {
        body: `You have ${incompletedCount} habit${incompletedCount !== 1 ? 's' : ''} to complete today! Keep your streak alive!`,
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        tag: 'habitflow-daily-reminder',
        requireInteraction: false,
      });
      // Re-schedule for tomorrow
      scheduleReminder(time, habits);
    }, msUntilReminder);

    localStorage.setItem('habitflow_reminder_timeout', timeoutId.toString());
  };

  useEffect(() => {
    if (profile?.reminder_enabled && profile?.reminder_time) {
      scheduleReminder(profile.reminder_time, null);
    }
  }, [profile]);

  return { requestPermission, scheduleReminder };
};

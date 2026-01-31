import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { Job, AlertFrequency } from '../types';

// Notification channel IDs
const CHANNELS = {
  JOB_ALERTS: 'job-alerts',
  AUTO_APPLY: 'auto-apply',
  REMINDERS: 'reminders',
};

// Setup push notifications
export async function setupNotifications(): Promise<string | null> {
  let token: string | null = null;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNELS.JOB_ALERTS, {
      name: 'Job Alerts',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#4F46E5',
    });

    await Notifications.setNotificationChannelAsync(CHANNELS.AUTO_APPLY, {
      name: 'Auto-Apply Updates',
      importance: Notifications.AndroidImportance.DEFAULT,
    });

    await Notifications.setNotificationChannelAsync(CHANNELS.REMINDERS, {
      name: 'Application Reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  if (Device.isDevice) {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.log('Failed to get push token for push notification!');
      return null;
    }

    token = (await Notifications.getExpoPushTokenAsync()).data;
  } else {
    console.log('Must use physical device for Push Notifications');
  }

  return token;
}

// Send a local notification for new job matches
export async function sendJobAlertNotification(jobs: Job[]): Promise<void> {
  if (jobs.length === 0) return;

  const title =
    jobs.length === 1
      ? `New Job Match: ${jobs[0].title}`
      : `${jobs.length} New Job Matches!`;

  const body =
    jobs.length === 1
      ? `${jobs[0].company} - ${jobs[0].location}`
      : `Including: ${jobs[0].title} at ${jobs[0].company} and more`;

  await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      data: {
        type: 'job_alert',
        jobs: jobs.map(j => j.id),
      },
      sound: true,
    },
    trigger: null, // Send immediately
  });
}

// Send notification for successful auto-apply
export async function sendAutoApplyNotification(
  job: Job,
  success: boolean
): Promise<void> {
  const title = success
    ? `Applied to ${job.title}!`
    : `Auto-apply failed for ${job.title}`;

  const body = success
    ? `Your application to ${job.company} was submitted successfully.`
    : `Please review and apply manually.`;

  await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      data: {
        type: 'auto_apply',
        jobId: job.id,
        success,
      },
    },
    trigger: null,
  });
}

// Send daily summary notification
export async function sendDailySummaryNotification(
  newJobsCount: number,
  appliedCount: number
): Promise<void> {
  if (newJobsCount === 0 && appliedCount === 0) return;

  let body = '';
  if (newJobsCount > 0 && appliedCount > 0) {
    body = `${newJobsCount} new matches found. ${appliedCount} applications submitted.`;
  } else if (newJobsCount > 0) {
    body = `${newJobsCount} new job matches found for you!`;
  } else {
    body = `${appliedCount} applications submitted today.`;
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Daily Job Search Summary',
      body,
      data: { type: 'daily_summary' },
    },
    trigger: null,
  });
}

// Schedule job alert check based on frequency
export async function scheduleJobAlertCheck(
  frequency: AlertFrequency
): Promise<void> {
  // Cancel existing scheduled notifications
  await Notifications.cancelAllScheduledNotificationsAsync();

  if (frequency === 'instant') {
    // For instant alerts, we use background fetch/push notifications
    // This is handled by the background task system
    return;
  }

  const hour = 9; // 9 AM local time
  let trigger: Notifications.NotificationTriggerInput;

  if (frequency === 'daily') {
    trigger = {
      hour,
      minute: 0,
      repeats: true,
    };
  } else {
    // Weekly - Monday at 9 AM
    trigger = {
      weekday: 2, // Monday
      hour,
      minute: 0,
      repeats: true,
    };
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Job Search Reminder',
      body: 'Check out new job matches!',
      data: { type: 'scheduled_check' },
    },
    trigger,
  });
}

// Send follow-up reminder
export async function scheduleFollowUpReminder(
  applicationId: string,
  jobTitle: string,
  company: string,
  reminderDate: Date
): Promise<string> {
  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Follow-up Reminder',
      body: `Time to follow up on your application for ${jobTitle} at ${company}`,
      data: {
        type: 'follow_up',
        applicationId,
      },
    },
    trigger: {
      date: reminderDate,
    },
  });

  return notificationId;
}

// Cancel a scheduled notification
export async function cancelNotification(notificationId: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}

// Get notification response handler
export function getNotificationResponseHandler() {
  return Notifications.addNotificationResponseReceivedListener((response) => {
    const data = response.notification.request.content.data;
    // Handle notification tap based on type
    // This would typically navigate to the appropriate screen
    console.log('Notification tapped:', data);
  });
}

// Get notification received handler
export function getNotificationReceivedHandler() {
  return Notifications.addNotificationReceivedListener((notification) => {
    console.log('Notification received:', notification);
  });
}

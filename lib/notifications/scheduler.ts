import Constants from 'expo-constants';
import { getMedicines } from '../db/medicines';

// expo-notifications removed Android push support in Expo Go SDK 53.
// Calling any API throws (and logs to console) before JS can catch it.
// Skip all notification calls when running inside Expo Go.
function isExpoGo(): boolean {
  return Constants.appOwnership === 'expo';
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getNotifications(): any {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require('expo-notifications');
}

export async function requestNotificationPermissions(): Promise<boolean> {
  if (isExpoGo()) return true;
  try {
    const { status } = await getNotifications().requestPermissionsAsync();
    return status === 'granted';
  } catch (error) {
    console.error('Failed to request notification permissions:', error);
    return false;
  }
}

function scheduleDateForTime(targetDate: Date, hour: number, minute: number): Date {
  const d = new Date(targetDate);
  d.setHours(hour, minute, 0, 0);
  return d;
}

interface NotificationPayload {
  title: string;
  body: string;
  data: { medicineId: string; type: string };
  trigger: Date;
}

function buildExpiryNotifications(
  medicineId: string,
  medicineName: string,
  expiryDateStr: string,
): NotificationPayload[] {
  const payloads: NotificationPayload[] = [];
  const expiryDate = new Date(expiryDateStr);
  const milestones = [
    { days: 90, label: '90 days', type: 'expiry_90' },
    { days: 30, label: '30 days', type: 'expiry_30' },
    { days: 7, label: '7 days', type: 'expiry_7' },
    { days: 0, label: 'today', type: 'expiry_today' },
  ];

  for (const milestone of milestones) {
    const triggerDate = new Date(expiryDate);
    triggerDate.setDate(triggerDate.getDate() - milestone.days);
    const scheduled = scheduleDateForTime(triggerDate, 10, 0);

    if (scheduled.getTime() > Date.now()) {
      const urgency = milestone.days <= 7 ? '⚠️ ' : '';
      payloads.push({
        title: `${urgency}${medicineName} expiring soon`,
        body: `${medicineName} expires ${milestone.days === 0 ? 'today' : `in ${milestone.label}`}`,
        data: { medicineId, type: milestone.type },
        trigger: scheduled,
      });
    }
  }

  return payloads;
}

export async function rescheduleAllNotifications(): Promise<void> {
  if (isExpoGo()) return;
  try {
    const Notifications = getNotifications();
    await Notifications.cancelAllScheduledNotificationsAsync();

    const medicines = await getMedicines();
    const now = new Date();

    for (const medicine of medicines) {
      if (medicine.expiry_date !== null) {
        const expiryPayloads = buildExpiryNotifications(
          medicine.id,
          medicine.name,
          medicine.expiry_date,
        );

        for (const payload of expiryPayloads) {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: payload.title,
              body: payload.body,
              data: payload.data,
            },
            trigger: payload.trigger,
          });
        }
      }

      if (
        medicine.remaining_quantity !== null &&
        medicine.total_quantity !== null &&
        medicine.total_quantity > 0
      ) {
        const ratio = medicine.remaining_quantity / medicine.total_quantity;
        if (ratio <= 0.2) {
          const tomorrow = new Date(now);
          tomorrow.setDate(tomorrow.getDate() + 1);
          const lowStockTrigger = scheduleDateForTime(tomorrow, 9, 0);

          await Notifications.scheduleNotificationAsync({
            content: {
              title: `Low stock: ${medicine.name}`,
              body: `Only ${medicine.remaining_quantity} ${medicine.dosage_unit ?? 'units'} remaining`,
              data: { medicineId: medicine.id, type: 'low_stock' },
            },
            trigger: lowStockTrigger,
          });
        }
      }
    }
  } catch (error) {
    console.error('Failed to reschedule notifications:', error);
  }
}

export async function getNotificationPermissionStatus(): Promise<boolean> {
  if (isExpoGo()) return true;
  try {
    const { status } = await getNotifications().getPermissionsAsync();
    return status === 'granted';
  } catch {
    return true;
  }
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (isExpoGo()) return true;
  try {
    const { status } = await getNotifications().requestPermissionsAsync();
    return status === 'granted';
  } catch {
    return true;
  }
}

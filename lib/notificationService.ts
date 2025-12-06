// services/notificationService.ts
import { Alert, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

// Configure notification settings
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export interface NotificationPayload {
  type: string;
  event?: string;
  pickupId?: string;
  collector?: {
    name: string;
    phone: string;
  };
  amount?: number;
  currency?: string;
  txId?: string;
  message: string;
  deep_link?: string;
}

class NotificationService {
  // Request notification permissions
  async requestPermissions() {
    const { status } = await Notifications.requestPermissionsAsync();
    return status === 'granted';
  }

  // Get device token for push notifications
  async getDeviceToken(): Promise<string | null> {
    const permissionStatus = await this.requestPermissions();
    if (!permissionStatus) {
      console.log('Notification permissions not granted');
      return null;
    }

    const token = await Notifications.getExpoPushTokenAsync();
    return token.data;
  }

  // Schedule local notification (for testing or fallback)
  async scheduleNotification(
    title: string,
    body: string,
    data: Record<string, any> = {},
    seconds: number = 1
  ) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data,
        sound: 'default',
        priority: Notifications.AndroidNotificationPriority.HIGH,
      },
      trigger: {
        seconds,
        channelId: 'default',
      },
    });
  }

  // Handle incoming notifications
  handleNotificationResponse(
    response: Notifications.NotificationResponse,
    handleDeepLink: (link: string) => void
  ) {
    const notification = response.notification;
    const data = notification.request.content.data as NotificationPayload;
    
    // Handle deep link if available
    if (data?.deep_link) {
      handleDeepLink(data.deep_link);
    }
    
    // Additional handling based on notification type
    if (data?.type) {
      switch (data.type) {
        case 'pickup_update':
          this.handlePickupUpdate(data);
          break;
        case 'wallet_credit':
          this.handleWalletCredit(data);
          break;
        default:
          console.log('Unknown notification type:', data.type);
      }
    }
  }

  private handlePickupUpdate(data: NotificationPayload) {
    console.log('Handling pickup update notification:', data);
    // In a real app, you might want to update local state or navigate to pickup screen
  }

  private handleWalletCredit(data: NotificationPayload) {
    console.log('Handling wallet credit notification:', data);
    // In a real app, you might want to update wallet balance locally
  }

  // Listen for notification responses (when user taps notification)
  addNotificationResponseListener(
    handler: (response: Notifications.NotificationResponse) => void
  ) {
    return Notifications.addNotificationResponseReceivedListener(handler);
  }

  // Listen for notification received (even when app is in foreground)
  addNotificationReceivedListener(
    handler: (notification: Notifications.Notification) => void
  ) {
    return Notifications.addNotificationReceivedListener(handler);
  }

  // Get all scheduled notifications
  async getScheduledNotifications() {
    const notifications = await Notifications.getAllScheduledNotificationsAsync();
    return notifications;
  }

  // Cancel scheduled notification
  async cancelScheduledNotification(identifier: string) {
    await Notifications.cancelScheduledNotificationAsync(identifier);
  }

  // Cancel all scheduled notifications
  async cancelAllScheduledNotifications() {
    await Notifications.cancelAllScheduledNotificationsAsync();
  }
}

export default new NotificationService();
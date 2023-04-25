export default interface PushNotificationSvc {
  pushNotification(e: unknown): Promise<void>;
}

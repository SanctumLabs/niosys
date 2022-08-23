import PushNotificationEntity from './PushNotification.entity';

export default interface PushNotificationSvc {
  pushNotification(e: PushNotificationEntity): Promise<void>;
}

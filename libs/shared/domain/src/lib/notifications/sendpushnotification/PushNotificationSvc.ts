import PushNotificationEntity from '../../entities/pn';

export default interface PushNotificationSvc {
  pushNotification(e: PushNotificationEntity): Promise<void>;
}

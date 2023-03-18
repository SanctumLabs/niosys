import { PushNotificationEntity } from '../../entities';

export default interface PushNotificationSvc {
  pushNotification(e: PushNotificationEntity): Promise<void>;
}

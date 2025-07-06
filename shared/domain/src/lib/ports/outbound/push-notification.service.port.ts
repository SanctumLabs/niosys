import { PushNotificationEntity } from '../../entities';

export default interface PushNotificationService {
  pushNotification(pushNotification: PushNotificationEntity): Promise<void>;
}

import { Notification } from '../../entities';

export default interface NotificationSvc {
  sendNotification(e: Notification): Promise<void>;
}

import { SendNotificationRequest } from './SendNotification.types';

export default interface NotificationSvc {
  sendNotification(notification: SendNotificationRequest): Promise<void>;
}

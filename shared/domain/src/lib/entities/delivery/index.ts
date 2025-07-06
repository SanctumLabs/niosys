import NotificationStatus, { stringToNotificationStatus, notificationStatusToString } from '../notification/status/NotificationStatus.enum';
import DeliveryAttemptEntity from './DeliveryAttempt.entity';

export {
  NotificationStatus as DeliveryStatus,
  stringToNotificationStatus as stringToDeliveryStatus,
  notificationStatusToString as deliveryStatusToString  
}

export default DeliveryAttemptEntity

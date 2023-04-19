import BaseDocumentEntity from '../../BaseDocumentEntity';
import EmailNotificationModel from './EmailNotification.model';
import PushNotificationModel from './PushNotification.model';
import SmsNotificationModel from './SmsNotification.model';


type NotificationModel = {
  id: string;
  uid: string;
  email: EmailNotificationModel;
  sms?: SmsNotificationModel;
  push?: PushNotificationModel;
  attempts: number;
  type: string;
} & BaseDocumentEntity;

export default NotificationModel;

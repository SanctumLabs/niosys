import BaseNotificationDocumentEntity from './BaseNotification.model';

type SmsNotificationModel = {
  message: string;
  sender?: string;
  phoneNumber: string;
} & BaseNotificationDocumentEntity;

export default SmsNotificationModel;

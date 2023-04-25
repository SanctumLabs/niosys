import BaseNotificationDocumentEntity from './BaseNotification.model';

type PushNotificationModel = {
  title: string;
  message: string;
  deviceToken: string;
} & BaseNotificationDocumentEntity;

export default PushNotificationModel;

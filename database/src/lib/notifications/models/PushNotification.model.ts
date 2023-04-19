import BaseNotificationDocumentEntity from './BaseNotification.model';

type PushNotificationModel = {
  title: string;
  message: string;
  deviceToken: string;
  status: 'delivered' | 'failed' | 'pending' | 'received';
} & BaseNotificationDocumentEntity;

export default PushNotificationModel;

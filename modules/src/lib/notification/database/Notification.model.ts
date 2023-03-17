import { Collection } from 'mongodb';

export { Collection };

type UserModel = {
  id: string;
  email: string;
  phone?: string;
  deviceTokens?: string[];
};

type EmailNotificationModel = {
  subject: string;
  message: string;
  attachments?: {
    filename: string;
    content: string;
    type: string;
  }[];
  status: 'delivered' | 'failed' | 'pending' | 'received';
};

type SmsNotificationModel = {
  message: string;
  status: 'delivered' | 'failed' | 'pending' | 'received';
};

type PushNotificationModel = {
  title: string;
  message: string;
  status: 'delivered' | 'failed' | 'pending' | 'received';
};

export type NotificationModel = {
  id: string;
  user: UserModel;
  email?: EmailNotificationModel;
  sms?: SmsNotificationModel;
  push?: PushNotificationModel;
  attempts: number;
  status: 'delivered' | 'failed' | 'pending' | 'received';
  createdOn: Date;
  publishedAt: Date;
};

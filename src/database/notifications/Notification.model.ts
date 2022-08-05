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
  }[];
  status: 'delivered' | 'failed' | 'pending';
};

type SmsNotificationModel = {
  message: string;
  status: 'delivered' | 'failed' | 'pending';
};

type PushNotificationModel = {
  title: string;
  message: string;
  status: 'delivered' | 'failed' | 'pending';
};

export type NotificationModel = {
  id: string;
  user: UserModel;
  email?: EmailNotificationModel;
  sms?: SmsNotificationModel;
  push?: PushNotificationModel;
  attempts: number;
  status: 'delivered' | 'failed' | 'pending';
  createdOn: Date;
  publishedAt: Date;
};

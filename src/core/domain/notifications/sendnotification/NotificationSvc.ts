/* eslint-disable no-unused-vars */
type EmailAttachmentRequest = {
  filename: string;
  content: string;
  type: string;
};

export type EmailNotificationRequest = {
  from?: {
    email: string;
    name?: string;
  };
  subject: string;
  message: string;
  attachments?: EmailAttachmentRequest[];
};

export type SmsNotificationRequest = {
  message: string;
};

export type PushNotificationRequest = {
  title: string;
  message: string;
};

export type NotificationRequest = {
  id: string;
  user: {
    id: string;
    email: string;
    phone?: string;
    deviceTokens?: string[];
  };
  channels: {
    email: EmailNotificationRequest;
    sms: SmsNotificationRequest;
    push: PushNotificationRequest;
  };
  publishedAt: Date;
};

export default interface NotificationSvc {
  sendNotification(notification: NotificationRequest): Promise<void>;
}

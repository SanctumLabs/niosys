type SendNotificationRequest = {
  userId: string;
  notificationType: NotificationType;
  channels: {
    email: EmailRequest;
    sms?: SmsRequest;
    push?: PushRequest;
  };
};

type SendNotificationResponse = {
  status: boolean;
  message: string;
};

type EmailAttachmentRequest = {
  filename: string;
  content: string;
  type: string;
};

type EmailNotificationRequest = {
  from?: {
    email: string;
    name?: string;
  };
  subject: string;
  message: string;
  attachments?: EmailAttachmentRequest[];
};

type SmsNotificationRequest = {
  message: string;
};

type PushNotificationRequest = {
  title: string;
  message: string;
};

type NotificationRequest = {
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

type SendEmailAttachmentRequest = {
  filename: string;
  content: string;
  type: string;
};

export type SendEmailNotificationRequest = {
  from?: {
    email: string;
    name?: string;
  };
  subject: string;
  message: string;
  attachments?: SendEmailAttachmentRequest[];
};

export type SendSmsNotificationRequest = {
  message: string;
};

export type SendPushNotificationRequest = {
  title: string;
  message: string;
};

export type SendNotificationRequest = {
  userId: string;
  notificationType: string;
  channels: {
    email?: SendEmailNotificationRequest;
    sms?: SendSmsNotificationRequest;
    push?: SendPushNotificationRequest;
  };
};

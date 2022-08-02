type EmailAttachmentRequest = {
  filename: string;
  content: string;
};

type EmailRequest = {
  subject: string;
  message: string;
  attachments?: EmailAttachmentRequest[];
};

type SmsRequestRequest = {
  message: string;
};

type PushRequest = {
  title: string;
  message: string;
};

export type SendNotificationRequest = {
  userId: string;
  channels: {
    email: EmailRequest;
    sms: SmsRequestRequest;
    push: PushRequest;
  };
};

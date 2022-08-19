type EmailAttachmentRequest = {
  filename: string;
  content: string;
  type: string;
};

type EmailRequest = {
  from?: {
    email: string;
    name?: string;
  };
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

export type SendNotificationResponse = {
  status: boolean;
  message: string;
};

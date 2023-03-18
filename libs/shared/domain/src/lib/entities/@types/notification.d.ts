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

type SmsRequest = {
  message: string;
};

type PushRequest = {
  title: string;
  message: string;
};

type NotificationType = string;

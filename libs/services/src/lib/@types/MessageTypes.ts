export type EmailNotificationMessage = {
  id: string;
  from?: {
    email: string;
    name?: string;
  };
  userId: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  attachments?: { filename: string; content: string; type: string }[];
  publishedAt: Date;
};

export type PnMessage = {
  id: string;
  user: {
    id: string;
    email: string;
    phone?: string;
    deviceTokens?: string[];
  };
  push: {
    title: string;
    message: string;
  };
  publishedAt: Date;
};

export type SmsMessage = {
  id: string;
  user: {
    id: string;
    email: string;
    phone?: string;
    deviceTokens?: string[];
  };
  sms: {
    message: string;
  };
  publishedAt: Date;
};

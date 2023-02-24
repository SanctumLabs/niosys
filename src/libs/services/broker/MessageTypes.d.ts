declare type EmailNotificationMessage = {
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

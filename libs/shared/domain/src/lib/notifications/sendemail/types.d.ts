type EmailAttachment = {
  filename: string;
  content: string;
  type: string;
};

type SendEmailRequest = {
  userId: string;
  subject: string;
  message: string;
  attachments?: EmailAttachment[] | null | undefined;
};

type SendEmailResponse = {
  status: boolean;
  message: string;
};

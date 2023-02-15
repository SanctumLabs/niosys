type EmailAttachment = {
  filename: string;
  content: string;
  type: string;
};

type SendEmailRequest = {
  email: string;
  subject: string;
  message: string;
  attachments?: EmailAttachment[] | null | undefined;
};

type SendEmailResponse = {
  status: boolean;
  message: string;
};

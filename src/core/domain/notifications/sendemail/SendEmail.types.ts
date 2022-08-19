type EmailAttachment = {
  filename: string;
  content: string;
  type: string;
};

export type SendEmailRequest = {
  email: string;
  subject: string;
  message: string;
  attachments?: EmailAttachment[] | null | undefined;
};

export type SendEmailResponse = {
  status: boolean;
  message: string;
};

type EmailAttachmentParam = {
  filename: string;
  content: string;
  type: string;
};

export type EmailRequestParam = {
  from?: {
    email: string;
    name?: string;
  };
  email: string;
  name?: string;
  subject: string;
  message: string;
  attachments?: EmailAttachmentParam[] | null | undefined;
};

export default interface EmailSvc {
  sendEmail(e: EmailRequestParam): Promise<void>;
}

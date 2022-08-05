type EmailAttachmentParam = {
  filename: string;
  content: string;
};

export type EmailRequestParam = {
  email: string;
  name?: string;
  subject: string;
  message: string;
  attachments?: EmailAttachmentParam[] | null | undefined;
};

export default interface EmailSvc {
  sendEmail(e: EmailRequestParam): Promise<void>;
}

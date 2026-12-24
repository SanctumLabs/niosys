type EmailAttachmentProps = {
  filename: string;
  content: string;
  type: string;
};

type SendEmailRequestProps = {
  userId: string;
  /** Recipient address. Defaults to the user's primary email when omitted. */
  email?: string;
  subject: string;
  message: string;
  attachments?: EmailAttachmentProps[] | null | undefined;
};

export default class SendEmailRequest {
  userId: string;
  email?: string;
  subject: string;
  message: string;
  attachments?: EmailAttachmentProps[] | null | undefined;

  constructor(props: SendEmailRequestProps) {
    const { userId, email, subject, message, attachments } = props;

    if (!userId) {
      throw new Error(`UserId ${userId} is invalid`);
    }

    if (!subject) {
      throw new Error(`Subject ${subject} is invalid`);
    }

    if (!message) {
      throw new Error(`Message ${message} is invalid`);
    }

    if (attachments) {
      attachments.forEach(({ filename, content, type }) => {
        if (!filename) {
          throw new Error(`Filename ${filename} provided is invalid`);
        }

        if (!content) {
          throw new Error(`Content ${content} is invalid`);
        }

        if (!type) {
          throw new Error(`Type ${type} is invalid`);
        }
      });
    }

    this.userId = userId;
    this.email = email;
    this.subject = subject;
    this.message = message;
    this.attachments = attachments;
  }
}

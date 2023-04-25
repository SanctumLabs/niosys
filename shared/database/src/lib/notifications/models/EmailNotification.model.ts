import BaseNotificationDocumentEntity from "./BaseNotification.model";

type EmailNotificationModel = {
  subject: string;
  message: string;
  to: string;
  recipientName?: string;
  from?: string;
  senderName?: string;
  attachments?: {
    filename: string;
    content: string;
    type: string;
  }[];
} & BaseNotificationDocumentEntity;

export default EmailNotificationModel;

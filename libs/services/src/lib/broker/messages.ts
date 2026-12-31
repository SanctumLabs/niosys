/**
 * Messages published to the Kafka topics (email-topic, sms-topic, android-pn-topic, iospn-topic) and read by the
 * consumer app. They are plain JSON, so producers and consumers do not depend on the shape of the domain entities.
 */
import { Email, PushNotificationEntity, Sms } from '@domain';

export type EmailMessage = {
  id: string;
  userId: string;
  from?: { email: string; name?: string };
  to: { email: string; name?: string };
  subject: string;
  message: string;
  attachments: { filename: string; content: string; type: string }[];
  publishedAt: Date;
};

export type SmsMessage = {
  id: string;
  /** Omitted to let the SMS gateway use its default sender */
  sender?: string;
  recipient: string;
  message: string;
  publishedAt: Date;
};

export type PushMessage = {
  id: string;
  token: string;
  title: string;
  message: string;
  publishedAt: Date;
};

/** What SendEmail publishes */
export type EmailNotification = { id: string; userId: string; email: Email; publishedAt: Date };

export const toEmailMessage = ({
  id,
  userId,
  email,
  publishedAt,
}: EmailNotification): EmailMessage => ({
  id,
  userId,
  from: email.senderEmail ? { email: email.senderEmail, name: email.senderName } : undefined,
  to: { email: email.recipientEmail, name: email.recipientName },
  subject: email.subject,
  message: email.message,
  attachments: (email.attachments || []).map(({ filename, content, type }) => ({
    filename,
    content,
    type,
  })),
  publishedAt,
});

export const toSmsMessage = (sms: Sms): SmsMessage => ({
  id: sms.id,
  sender: sms.sender,
  recipient: sms.recipient,
  message: sms.message,
  publishedAt: sms.createdOn || new Date(),
});

export const toPushMessage = (push: PushNotificationEntity): PushMessage => ({
  id: push.id,
  token: push.token,
  title: push.title,
  message: push.message,
  publishedAt: push.createdOn || new Date(),
});

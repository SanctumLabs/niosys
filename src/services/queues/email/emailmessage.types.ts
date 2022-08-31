import {
  EmailNotificationRequest,
  NotificationRequest,
} from '@core/domain/notifications/sendnotification/NotificationSvc';

export type EmailNotificationMessage = {
  id: string;
  user: {
    id: string;
    email: string;
    phone?: string;
    deviceTokens?: string[];
  };
  email: EmailNotificationRequest;
  publishedAt: Date;
} & Omit<NotificationRequest, 'channels'>;

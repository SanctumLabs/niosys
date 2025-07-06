import { EntityTimestampProps, UniqueEntityId } from '@entities';
import { NotificationChannel, NotificationStatus } from '../notification';
import NotificationPriority from '../notification/priority';
import { NotificationType } from '../notification/type';
import DeliveryAttemptEntity, { DeliveryStatus } from '../delivery';
import { TemplateParams } from '../templates/types';

/**
 * Common notification request type that is common for all types of notifications
 */
export type CommonNotificationProps = {
  userId: UniqueEntityId;
  type: NotificationType;
  channel: NotificationChannel;
  status?: NotificationStatus;
  deliveryStatus?: DeliveryStatus;
  templateName?: string;  
  templateId?: string;
  templateParams: TemplateParams;
  priority?: NotificationPriority;
  scheduledAt?: Date;
  deliveredAt?: Date;
  sentAt?: Date;
  attempts?: DeliveryAttemptEntity[];
} & Partial<EntityTimestampProps>;

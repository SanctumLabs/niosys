import { WriteRepository, ReadRepository } from '@notification-svc/core';
import { NotificationTemplateEntity } from '@domain';
import {
  GetAllNotificationTemplatesRequest,
  UpdateTemplateRequest,
} from '../../../usecases/templates';

export abstract class TemplateWriteRepositoryPort
  implements WriteRepository<NotificationTemplateEntity>
{
  abstract create(entity: NotificationTemplateEntity): Promise<NotificationTemplateEntity>;

  abstract findOrCreate(request: {
    templateId: string;
    templateName: string;
    notificationType: string;
    channel: string;
    typeChannelId: number;
    subject?: string;
    content: string;
  }): Promise<NotificationTemplateEntity>;

  abstract update(id: string, request: UpdateTemplateRequest): Promise<NotificationTemplateEntity>;

  abstract delete(id: string | number): Promise<unknown>;
}

export abstract class TemplateReadRepositoryPort
  implements ReadRepository<NotificationTemplateEntity>
{
  abstract exists(id: string | number): Promise<boolean>;

  abstract findByName(name: string): Promise<NotificationTemplateEntity | null>;

  abstract findById(id: string): Promise<NotificationTemplateEntity | null>;

  abstract findAll(options?: GetAllNotificationTemplatesRequest): Promise<NotificationTemplateEntity[]>;
}

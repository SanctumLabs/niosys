import { inject, injectable } from 'inversify';
import types from '@di/modules';
import { Notification, NotificationRepository } from '@domain';
import logger from '@logger';
import DocumentRepository from '../DocumentRepository';
import { NotificationModel } from './models';
import { mapFromEmailEntityToModel, mapFromEntityToModel, mapFromModelToEntity, mapFromPushEntityToModel, mapFromSmsEntityToModel } from './Mapper';

@injectable()
export default class NotificationRepositoryImpl implements NotificationRepository {
  private repository: DocumentRepository<NotificationModel>;

  constructor(@inject(types.NotificationDatabaseRepository) repository: DocumentRepository<NotificationModel>) {
    this.repository = repository;
    this.repository.setCollection("notifications")    
  }

  async save(notification: Notification): Promise<unknown> {
    return await this.create(notification);
  }

  async create(notification: Notification): Promise<Notification | null> {
    try {
      const notificationModel = mapFromEntityToModel(notification)
      await this.repository.save(notificationModel)
      return notification;
    } catch (error) {
      const err = `Failed to create notification ${JSON.stringify(notification)}`;
      logger.error(err, error);
      throw new Error(err);
    }
  }

  async findById(id: string): Promise<Notification | null> {
    try {
      const notification = await this.repository.findOne({
        id,
      });

      if (notification) {
        return mapFromModelToEntity(notification)
      }
      throw new Error(`Notification ${id} not found`);
    } catch (error) {
      const err = `Failed to find notification by id ${id}`;
      logger.error(err, error);
      throw new Error(err);
    }
  }

  async findAllByUser(userId: string): Promise<Notification[]> {
    try {
      const cursor = await this.repository.find({
        uid: userId,
      });
      const notificationModels = await cursor.toArray();
      return notificationModels.map(mapFromModelToEntity);
    } catch (error) {
      const err = `Failed to find notifications for user ${userId}`;
      logger.error(err, error);
      throw new Error(err);
    }
  }

  async findAllByType(type: string): Promise<Notification[]> {
    try {
      const cursor = await this.repository.find({
        type
      });
      const notificationModels = await cursor.toArray();
      return notificationModels.map(mapFromModelToEntity);      
    } catch (error) {      
      const err = `Failed to find notifications by type ${type}`;
      logger.error(err, error);      
      throw new Error(err);
    }
  }

  async exists(notification: Notification): Promise<boolean> {
    try {
      const existingNotification = await this.repository.findOne({ id: notification.id.toValue() })
      return existingNotification !== null;
    } catch (error) {
      const err = `Failed to check existence of notification ${JSON.stringify(notification)}`;
      logger.error(err, error);
      throw new Error(err);
    }
  }

  async update(notification: Notification): Promise<Notification> {
    const { id, userId, email, sms, push, attempts, updatedOn } = notification;
    try {
      const existingNotification = await this.findById(id.toValue());

      if (existingNotification) {
        const updatedNotificationResult = await this.repository.update(
          {
            id,
          },
          {
            $set: {
              uid: userId,
              email: mapFromEmailEntityToModel(email),
              sms: sms ? mapFromSmsEntityToModel(sms): undefined,
              push: push ? mapFromPushEntityToModel(push) : undefined,
              attempts,
              updatedOn,
            },
          },
          { upsert: false },
        );
        logger.debug(`UpdateResult ${JSON.stringify(updatedNotificationResult)}`);
        return notification;
      }

      throw new Error(`Cannot update non-existent Notification ${id}`);
    } catch (error) {
      const err = `Failed to check existence of notification ${JSON.stringify(notification)}`;
      logger.error(err, error);
      throw new Error(err);
    }
  }

  async remove(notification: Notification): Promise<void> {
    return await this.delete(notification);
  }

  async delete(notification: Notification): Promise<void> {
    const { id } = notification;
    try {
      const result = await this.repository.delete({ id });

      logger.debug(`DeleteResult ${JSON.stringify(result)}`);
    } catch (error) {
      const err = `Failed to delete notification ${JSON.stringify(notification)}`;
      logger.error(err, error);
      throw new Error(err);
    }
  }
}

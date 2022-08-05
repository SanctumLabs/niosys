import { inject, injectable } from 'inversify';
import types from '@di/modules';
import DocDbClient from '@docDbClient';
import NotificationRepository from '@core/domain/notifications/NotificationRepository';
import Notification from '@core/domain/notifications/entities';
import logger from '@logger';
import { Collection as NotificationCollection, NotificationModel } from './Notification.model';
import Mapper from './Mapper';

@injectable()
export default class NotificationRepoImpl implements NotificationRepository {
  private dbClient: DocDbClient;
  private repo: NotificationCollection<NotificationModel>;
  private mapper: Mapper;

  constructor(@inject(types.DocDbClient) dbClient: DocDbClient) {
    this.dbClient = dbClient;
    this.repo = this.dbClient.repository<NotificationModel>('notification_log');
    this.mapper = new Mapper();
  }

  async save(notification: Notification): Promise<unknown> {
    return await this.create(notification);
  }

  async create(notification: Notification): Promise<Notification | null> {
    const { id, user, email, sms, push, attempts, status, createdOn, publishedAt } = notification;

    try {
      const exists = await this.exists(notification);

      if (exists) {
        await this.update(notification);
        return notification;
      }

      await this.repo.insertOne({
        id,
        user,
        email,
        sms,
        push,
        attempts,
        status,
        createdOn: createdOn || new Date(),
        publishedAt,
      });

      return notification;
    } catch (error) {
      const err = `Failed to create notification ${JSON.stringify(notification)}`;
      logger.error(err, error);
      throw new Error(err);
    }
  }

  async findById(id: string): Promise<Notification | null> {
    try {
      const notification = await this.repo.findOne({
        id,
      });

      if (notification) {
        return this.mapper.map(notification);
      }
      throw new Error(`Notification ${id} not found`);
    } catch (error) {
      const err = `Failed to find notification by id ${id}`;
      logger.error(err, error);
      throw new Error(err);
    }
  }

  findAllByType(type: string): Promise<Notification[]> {
    throw new Error('Method not implemented.');
  }

  remove(notification: Notification): Promise<void> {
    throw new Error('Method not implemented.');
  }

  async exists(notification: Notification): Promise<boolean> {
    try {
      const existingNotification = await this.repo.findOne({
        id: notification.id,
      });
      return existingNotification !== null;
    } catch (error) {
      const err = `Failed to check existence of notification ${JSON.stringify(notification)}`;
      logger.error(err, error);
      throw new Error(err);
    }
  }

  delete(t: Notification): Promise<unknown> {
    throw new Error('Method not implemented.');
  }

  async update(notification: Notification): Promise<Notification> {
    const { id, user, email, sms, push, attempts, status, createdOn, publishedAt } = notification;
    try {
      const existingNotification = await this.findById(id);

      if (existingNotification) {
        const updatedNotificationResult = await this.repo.updateOne(
          {
            id,
          },
          {
            $set: {
              user,
              email,
              sms,
              push,
              attempts,
              status,
              createdOn: createdOn || new Date(),
              publishedAt,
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
}

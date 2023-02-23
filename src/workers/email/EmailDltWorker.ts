import config from '@config';
import amqplib from 'amqplib';
import { inject, injectable } from 'inversify';
import types from '@di/modules';
import WorkerImpl from '@workers/WorkerImpl';
import Notification from '@modules/notification/domain/entities';
import { WorkerException } from '@workers/exceptions';
import UniqueEntityId from '@core/domain/entities/UniqueEntityId';
import NotificationRepository from '@notification/domain/NotificationRepository';
import { EmailNotificationMessage } from '@libs/services/queues/email';

const {
  queue: {
    queues: {
      email: { dltQueue, dlx },
    },
  },
} = config;

@injectable()
export default class EmailDltWorker extends WorkerImpl {
  @inject(types.NotificationRepository)
  private notificationRepo!: NotificationRepository;

  constructor() {
    super(dltQueue, dlx);
  }

  async consume(): Promise<unknown> {
    return await super.consume();
  }

  async process(message: amqplib.ConsumeMessage): Promise<void> {
    const { content, properties } = message;
    const { timestamp, messageId } = properties;

    const data = JSON.parse(content.toString()) as EmailNotificationMessage;
    const { user, email } = data;

    const { from, subject, message: emailMessage, attachments } = email;

    const notification = Notification.create(
      {
        user,
        attempts: 2,
        publishedAt: timestamp,
        status: 'failed',
        email: { from, subject, message: emailMessage, attachments, status: 'failed' },
      },
      new UniqueEntityId(messageId),
    );

    try {
      // TODO: log this as a failure, Options:
      // 1. capture exception in monitoring system
      // 2. Alert in Slack
      // 3. Requeue for later?
    } catch (error) {
      throw new WorkerException({
        cause: error as Error,
        message: 'Failed to deliver message',
        name: 'EMAIL_WORKER_EXCEPTION',
      });
    } finally {
      await this.notificationRepo.create(notification);
    }
  }
}

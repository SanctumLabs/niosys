import amqplib from 'amqplib';
import config from '@config';
import { inject, injectable } from 'inversify';
import EmailSvc, { EmailRequestParam } from '@core/domain/notifications/sendemail/EmailSvc';
import types from '@di/modules';
import { WorkerException } from '@workers/exceptions';
import WorkerImpl from '@workers/WorkerImpl';
import { EmailNotificationMessage } from '@emailQueueSvc';
import Notification from '@core/domain/notifications/entities';
import UniqueEntityId from '@core/entities/UniqueEntityId';
import NotificationRepository from '@core/domain/notifications/NotificationRepository';

const {
  queue: {
    queues: {
      email: { name, dlx, retryQueue },
    },
  },
} = config;

@injectable()
export default class EmailWorker extends WorkerImpl {
  private emailSvc: EmailSvc;

  @inject(types.NotificationRepository)
  private notificationRepo!: NotificationRepository;

  constructor(
    @inject(types.EmailSvc) emailSvc: EmailSvc,
    queueName = name,
    deadLetterExchange = dlx,
    retryQueueName = retryQueue,
  ) {
    super(queueName, deadLetterExchange, retryQueueName);
    this.emailSvc = emailSvc;
  }

  async consume(): Promise<unknown> {
    return await super.consume();
  }

  async process(message: amqplib.ConsumeMessage): Promise<void> {
    const { content, properties } = message;
    const { timestamp, messageId } = properties;

    const data = JSON.parse(content.toString()) as EmailNotificationMessage;
    const { user, email } = data;

    const { email: emailAddress } = user;
    const { from, subject, message: emailMessage, attachments } = email;

    const notification = Notification.create(
      {
        user,
        attempts: 1,
        publishedAt: timestamp,
        status: 'pending',
        email: { from, subject, message: emailMessage, attachments, status: 'delivered' },
      },
      new UniqueEntityId(messageId),
    );

    try {
      const request: EmailRequestParam = {
        from,
        email: emailAddress,
        subject,
        message: emailMessage,
        attachments,
      };

      await this.emailSvc.sendEmail(request);
      notification.status = 'delivered';
    } catch (error) {
      throw new WorkerException(`${error}`);
    } finally {
      await this.notificationRepo.create(notification);
    }
  }
}

import config from '@config';
import amqplib from 'amqplib';
import WorkerImpl from '@workers/WorkerImpl';
import { inject, injectable } from 'inversify';
import types from '@di/modules';
import { WorkerException } from '@workers/exceptions';
import Notification from '@modules/notification/domain/entities';
import UniqueEntityId from '@core/domain/entities/UniqueEntityId';
import EmailSvc from '@emailSvc';
import NotificationRepository from '@notification/domain/NotificationRepository';
import { EmailNotificationMessage } from '@libs/services/queues/email';

const {
  queue: {
    queues: {
      email: { dlx, retryQueue, dltQueue },
    },
  },
} = config;

@injectable()
export default class EmailRetryWorker extends WorkerImpl {
  private emailSvc: EmailSvc;

  @inject(types.NotificationRepository)
  private notificationRepo!: NotificationRepository;

  constructor(@inject(types.EmailSvc) emailSvc: EmailSvc) {
    super(retryQueue, dlx, dltQueue);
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
        attempts: 2,
        publishedAt: timestamp,
        status: 'pending',
        email: { from, subject, message: emailMessage, attachments, status: 'pending' },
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
      notification.updateStatus('delivered');
    } catch (error) {
      throw new WorkerException({
        name: 'EMAIL_WORKER_EXCEPTION',
        message: 'failed to retry delivering email',
        cause: error as Error,
      });
    } finally {
      await this.notificationRepo.create(notification);
    }
  }
}

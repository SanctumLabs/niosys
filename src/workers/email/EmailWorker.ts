import amqplib from 'amqplib';
import config from '@config';
import { inject, injectable } from 'inversify';
import EmailSvc from '@core/domain/notifications/sendemail/EmailSvc';
import types from '@di/modules';
import { WorkerException } from '@workers/exceptions';
import WorkerImpl from '@workers/WorkerImpl';
import { EmailNotificationMessage } from '@emailQueueSvc';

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
    const { content } = message;

    const data = JSON.parse(content.toString()) as EmailNotificationMessage;
    const { user, email } = data;

    const { email: emailAddress } = user;
    const { from, subject, message: emailMessage, attachments } = email;

    try {
      const request: EmailRequestParam = {
        from,
        email: emailAddress,
        subject,
        message: emailMessage,
        attachments,
      };

      await this.emailSvc.sendEmail(request);
    } catch (error) {
      throw new WorkerException({
        name: 'EMAIL_WORKER_EXCEPTION',
        message: `Failed to send Email ${data}`,
        cause: error,
      });
    }
  }
}

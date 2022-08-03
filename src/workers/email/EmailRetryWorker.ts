import config from '@config';
import amqplib from 'amqplib';
import WorkerImpl from '@workers/WorkerImpl';
import { inject, injectable } from 'inversify';
import types from '@di/modules';
import EmailSvc from '@core/domain/notifications/sendemail/EmailSvc';
import QueueClient from '@infra/queue';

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

  constructor(
    @inject(types.EmailSvc) emailSvc: EmailSvc,
    @inject(types.QueueClient) queueClient: QueueClient,
  ) {
    super(queueClient, retryQueue, dlx, dltQueue);
    this.emailSvc = emailSvc;
  }

  async consume(): Promise<unknown> {
    return await super.consume();
  }

  async process(message: amqplib.ConsumeMessage): Promise<void> {
    const { content } = message;
    const data = content.toString();
    const request = {};
    // await this.emailSvc.sendEmail(request);
  }
}

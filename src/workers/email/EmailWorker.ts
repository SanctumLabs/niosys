import config from '@config';
import EmailSvc from '@core/domain/notifications/sendemail/EmailSvc';
import types from '@di/modules';
import QueueClient from '@infra/queue';
import WorkerImpl from '@workers/WorkerImpl';
import amqplib from 'amqplib';
import { inject, injectable } from 'inversify';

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
    @inject(types.QueueClient) queueClient: QueueClient,
    queueName = name,
    deadLetterExchange = dlx,
    retryQueueName = retryQueue,
  ) {
    super(queueClient, queueName, deadLetterExchange, retryQueueName);
    this.emailSvc = emailSvc;
  }

  async consume(): Promise<unknown> {
    return await super.consume();
  }

  async process(message: amqplib.ConsumeMessage): Promise<void> {
    const { content, properties, fields } = message;
    const data = content.toString();
    const request = {};
    // await this.emailSvc.sendEmail(request);
  }
}

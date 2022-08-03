import config from '@config';
import WorkerImpl from '@workers/WorkerImpl';
import amqplib from 'amqplib';
import { inject, injectable } from 'inversify';
import types from '@di/modules';
import SmsSvc from '@core/domain/notifications/sendsms/SmsSvc';
import QueueClient from '@infra/queue';

const {
  queue: {
    queues: {
      sms: { retryQueue, dlx, dltQueue },
    },
  },
} = config;

@injectable()
export default class SmsRetryWorker extends WorkerImpl {
  private smsSvc: SmsSvc;

  constructor(
    @inject(types.SmsSvc) smsSvc: SmsSvc,
    @inject(types.QueueClient) queueClient: QueueClient,
  ) {
    super(queueClient, retryQueue, dlx, dltQueue);
    this.smsSvc = smsSvc;
  }

  async consume(): Promise<unknown> {
    return await super.consume();
  }

  async process(message: amqplib.ConsumeMessage): Promise<void> {
    const { content } = message;
    const data = content.toString();
    const request = {};
    // await this.smsSvc.sendSms(request);
  }
}

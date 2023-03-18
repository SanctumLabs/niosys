import config from '@config';
import WorkerImpl from '@workers/WorkerImpl';
import amqplib from 'amqplib';
import { inject, injectable } from 'inversify';
import types from '@di/modules';
import SmsSvc from '@notification/domain/sendsms/SmsSvc';

const {
  broker: {
    rabbitmq: {
      queues: {
        sms: { name, dlx, retryQueue },
      },
    },
  },
} = config;

@injectable()
export default class SmsWorker extends WorkerImpl {
  private smsSvc: SmsSvc;

  constructor(@inject(types.SmsSvc) smsSvc: SmsSvc) {
    super(name, dlx, retryQueue);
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

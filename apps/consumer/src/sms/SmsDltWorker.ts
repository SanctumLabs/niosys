import config from '@config';
import amqplib from 'amqplib';
import { injectable } from 'inversify';
import WorkerImpl from '@workers/WorkerImpl';

const {
  broker: {
    rabbitmq: {
      queues: {
        sms: { dlx, dltQueue },
      },
    },
  },
} = config;

@injectable()
export default class SmsDltWorker extends WorkerImpl {
  constructor() {
    super(dltQueue, dlx);
  }

  async consume(): Promise<unknown> {
    return await super.consume();
  }

  async process(message: amqplib.ConsumeMessage): Promise<void> {
    const { content, properties, fields } = message;
    const data = content.toString();
    // const request = {};
    // await this.emailSvc.sendEmail(request);
    // process dead letter
  }
}

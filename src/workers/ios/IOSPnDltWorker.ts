import config from '@config';
import WorkerImpl from '@workers/WorkerImpl';
import amqplib from 'amqplib';
import { injectable } from 'inversify';

const {
  queue: {
    queues: {
      iosPn: { dltQueue, dlx },
    },
  },
} = config;

@injectable()
export default class IOSPnDltWorker extends WorkerImpl {
  constructor() {
    super(dltQueue, dlx);
  }

  consume(): Promise<unknown> {
    return super.consume();
  }

  async process(message: amqplib.ConsumeMessage): Promise<void> {
    const { content, properties, fields } = message;
    const data = content.toString();
    // const request = {};
    // await this.emailSvc.sendEmail(request);
    // process dead letter
  }
}

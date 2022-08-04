import config from '@config';
import amqplib from 'amqplib';
import { injectable } from 'inversify';
import WorkerImpl from '@workers/WorkerImpl';

const {
  queue: {
    queues: {
      email: { dltQueue, dlx },
    },
  },
} = config;

@injectable()
export default class EmailDltWorker extends WorkerImpl {
  constructor() {
    super(dltQueue, dlx);
  }

  async consume(): Promise<unknown> {
    return await super.consume();
  }

  async process(message: amqplib.ConsumeMessage): Promise<void> {
    const { content, properties, fields } = message;
    const data = content.toString();
    // process dead letter
  }
}

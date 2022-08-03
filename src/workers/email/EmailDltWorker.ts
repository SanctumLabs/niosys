import config from '@config';
import amqplib from 'amqplib';
import { inject, injectable } from 'inversify';
import WorkerImpl from '@workers/WorkerImpl';
import types from '@di/modules';
import QueueClient from '@infra/queue';

const {
  queue: {
    queues: {
      email: { dltQueue, dlx },
    },
  },
} = config;

@injectable()
export default class EmailDltWorker extends WorkerImpl {
  constructor(@inject(types.QueueClient) queueClient: QueueClient) {
    super(queueClient, dltQueue, dlx);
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

import { inject, injectable } from 'inversify';
import types from '@di/modules';
import QueueWorker from '@core/adapters/QueueWorker';
import QueueClient from '@queueClient';
import config from '@config';
import logger from '@logger';

const {
  queue: {
    queues: {
      androidPn: { name },
    },
  },
} = config;

@injectable()
export default class AndroidPnWorker implements QueueWorker {
  private queueClient: QueueClient;

  constructor(@inject(types.QueueClient) queueClient: QueueClient) {
    this.queueClient = queueClient;
  }

  async consume(): Promise<unknown> {
    try {
      const channel = await this.queueClient.channel();
      channel.consume(name, (message: unknown) => {
        logger.info(`[AndroidPnWorker]: Received message: ${message}`);
      });
      return;
    } catch (error) {
      const message = `Failed to consume message from queue: ${name}`;
      logger.error(message, error);
      throw new Error(message);
    }
  }
}

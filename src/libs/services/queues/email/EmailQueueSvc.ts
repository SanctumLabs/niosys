import { inject, injectable } from 'inversify';
import types from '@di/modules';
import QueueSvc from '@core/adapters/QueueSvc';
import @rabbitMqClient from '@rabbitMqClient';
import config from '@config';
import logger from '@logger';
import { EmailNotificationMessage } from './emailmessage.types';

const {
  queue: {
    queues: {
      email: { name, dlx },
    },
  },
} = config;

@injectable()
export default class EmailQueueSvcImpl implements QueueSvc {
  private @rabbitMqClient: @rabbitMqClient;

  constructor(@inject(types.@rabbitMqClient) @rabbitMqClient: @rabbitMqClient) {
    this.@rabbitMqClient = @rabbitMqClient;
    this.@rabbitMqClient
      .channel()
      .then((chan) => {
        chan.assertQueue(name, {
          durable: true,
          deadLetterExchange: dlx,
        });
      })
      .catch((err) => {
        logger.error(`Failed to create email channel`, err);
      });
  }

  async send(message: EmailNotificationMessage): Promise<unknown> {
    const { publishedAt, id } = message;
    try {
      const payload = JSON.stringify(message);
      logger.info(`Sending Message ${payload} to queue ${name}`);

      const channel = await this.@rabbitMqClient.channel();

      channel.sendToQueue(name, Buffer.from(payload), {
        persistent: true,
        contentType: 'application/json',
        timestamp: publishedAt.getDate(),
        correlationId: id,
        messageId: id,
      });
      return;
    } catch (error) {
      const errMessage = `Failed to send message ${message} to queue: ${name}`;
      logger.error(errMessage, error);
      throw new Error(errMessage);
    }
  }
}

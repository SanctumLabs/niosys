import { inject, injectable } from 'inversify';
import types from '@di/modules';
import QueueSvc from '@core/adapters/QueueSvc';
import RabbitMqClient from '@rabbitMqClient';
import config from '@config';
import logger from '@logger';

const {
  broker: {
    rabbitmq: {
      queues: {
        email: { name, dlx },
      },
    },
  },
} = config;

@injectable()
export default class EmailQueueSvcImpl implements QueueSvc {
  private rabbitMqClient: RabbitMqClient;

  constructor(@inject(types.RabbitMqClient) rabbitMqClient: RabbitMqClient) {
    this.rabbitMqClient = rabbitMqClient;
    this.rabbitMqClient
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
    logger.info(`Sending Message ${message} to queue ${name}`);

    const { publishedAt, id } = message;
    try {
      const payload = JSON.stringify(message);

      const channel = await this.rabbitMqClient.channel();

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

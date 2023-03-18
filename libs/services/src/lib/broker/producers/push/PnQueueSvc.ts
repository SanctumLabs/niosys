import { inject, injectable } from 'inversify';
import types from '@di/modules';
import QueueSvc from '@core/adapters/QueueSvc';
import RabbitMqClient from '@rabbitMqClient';
import config from '@config';
import logger from '@logger';
import {
  NotificationRequest,
  PushNotificationRequest,
} from '@notification/domain/sendnotification/NotificationSvc';

const {
  broker: {
    rabbitmq: {
      queues: {
        pn: { name, dlx },
      },
    },
  },
} = config;

type PnMessage = {
  id: string;
  user: {
    id: string;
    email: string;
    phone?: string;
    deviceTokens?: string[];
  };
  push: PushNotificationRequest;
  publishedAt: Date;
} & Omit<NotificationRequest, 'channels'>;

@injectable()
export default class PnQueueSvcImpl implements QueueSvc {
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
        logger.error(`Failed to create channel`, err);
      });
  }

  async send(message: PnMessage): Promise<unknown> {
    try {
      const payload = JSON.stringify(message);
      logger.info(`Sending Message ${payload} to queue ${name}`);

      const channel = await this.rabbitMqClient.channel();

      channel.sendToQueue(name, Buffer.from(payload), {
        persistent: true,
        contentType: 'application/json',
        timestamp: message.publishedAt.getDate(),
        correlationId: message.id,
        messageId: message.id,
      });
      return;
    } catch (error) {
      const errMessage = `Failed to send message ${message} to queue: ${name}`;
      logger.error(errMessage, error);
      throw new Error(errMessage);
    }
  }
}

import { inject, injectable } from 'inversify';
import types from '@di/modules';
import QueueSvc from '@core/adapters/QueueSvc';
import QueueClient from '@queueClient';
import config from '@config';
import logger from '@logger';
import {
  NotificationRequest,
  PushNotificationRequest,
} from '@core/domain/notifications/sendnotification/NotificationSvc';

const {
  queue: {
    queues: {
      androidPn: { name, dlx },
    },
  },
} = config;

type AndroidPnMessage = {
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
export default class AndroidPnQueueSvcImpl implements QueueSvc {
  private queueClient: QueueClient;

  constructor(@inject(types.QueueClient) queueClient: QueueClient) {
    this.queueClient = queueClient;
    this.queueClient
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

  async send(message: AndroidPnMessage): Promise<unknown> {
    try {
      const payload = JSON.stringify(message);
      logger.info(`Sending Message ${payload} to queue ${name}`);

      const channel = await this.queueClient.channel();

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

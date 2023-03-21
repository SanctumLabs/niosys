/* eslint-disable @typescript-eslint/ban-ts-comment */
import { inject, injectable, unmanaged } from 'inversify';
import types from '@di/modules';
import { QueueSvc } from '@core';
import RabbitMqClient from '@rabbitMqClient';
import logger from '@logger';

@injectable()
export default abstract class QueueSvcImpl<T> implements QueueSvc {
  private queueName: string;

  @inject(types.RabbitMqClient)
  private rabbitMqClient!: RabbitMqClient;

  constructor(@unmanaged() queueName: string, @unmanaged() deadLetterExchange: string) {
    this.queueName = queueName;
    this.rabbitMqClient
      .channel()
      .then((chan) => {
        chan.assertQueue(queueName, {
          durable: true,
          deadLetterExchange,
        });
      })
      .catch((err) => {
        logger.error(`Failed to create channel`, err);
      });
  }

  async send(message: T): Promise<unknown> {
    const payload = JSON.stringify(message);
    logger.info(`Sending Message ${payload} to queue ${name}`);
    try {
      const channel = await this.rabbitMqClient.channel();
      // @ts-ignore
      const { id, publishedAt } = message;

      channel.sendToQueue(this.queueName, Buffer.from(payload), {
        persistent: true,
        contentType: 'application/json',
        // @ts-ignore
        timestamp: publishedAt.getDate(),
        correlationId: id,
        messageId: id,
      });
      return;
    } catch (error) {
      const errMessage = `Failed to send message ${message} to queue: ${this.queueName}`;
      logger.error(errMessage, error);
      throw new Error(errMessage);
    }
  }
}

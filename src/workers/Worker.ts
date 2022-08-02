import amqplib from 'amqplib';
import logger from '@logger';
import Worker from '@core/adapters/Worker';
import types from '@di/modules';
import QueueClient from '@queueClient';
import { lazyInject } from '@di/config';

export default class WorkerImpl implements Worker {
  @lazyInject(types.QueueClient)
  private queueClient!: QueueClient;
  private channel!: amqplib.Channel;
  private queueName: string;
  private dlx: string;
  private retryQueue: string | undefined;

  constructor(queueName: string, dlx: string, retryQueue?: string) {
    this.queueName = queueName;
    this.dlx = dlx;
    this.retryQueue = retryQueue;

    this.queueClient
      .channel()
      .then((chan) => {
        chan.assertQueue(queueName, {
          durable: true,
          deadLetterExchange: dlx,
        });
        // prefetch only 1 message. This will tell the broker to only send 1 message to this worker
        chan.prefetch(1);
        this.channel = chan;
      })
      .catch((err) => {
        logger.error(`Failed to create channel`, err);
      });
  }

  async consume(): Promise<unknown> {
    const clazz = Reflect.getPrototypeOf(this);
    const workerName = clazz ? clazz.constructor.name : 'Worker';

    this.channel.consume(
      this.queueName,
      async (message: amqplib.ConsumeMessage | null) => {
        if (message) {
          const { properties, content } = message;
          logger.info(`[${workerName}]: Received message: ${JSON.stringify(message)}`);
          try {
            await this.process(message);

            this.channel.ack(message);
          } catch (error) {
            logger.error(
              `[${workerName}]: Failed processing message: ${JSON.stringify(message)}`,
              error,
            );
            const { timestamp, correlationId, messageId, contentType } = properties;

            if (this.retryQueue) {
              // send to retry queue
              this.channel.assertQueue(this.retryQueue, {
                durable: true,
                deadLetterExchange: this.dlx,
              });

              this.channel.sendToQueue(this.retryQueue, content, {
                persistent: true,
                contentType,
                timestamp,
                correlationId,
                messageId,
              });
            }
          }
        }
      },
      {
        noAck: false,
      },
    );
    return;
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  process(e: amqplib.ConsumeMessage): Promise<void> {
    throw Error('Not implemented');
  }
}

import amqplib from 'amqplib';
import { inject, injectable, unmanaged } from 'inversify';
import types from '@di/modules';
import logger from '@logger';
import Worker from '@core/adapters/Worker';
import @rabbitMqClient from '@rabbitMqClient';
import { hashFn } from '@utils/hash';
import CacheClient from '@cacheClient';

@injectable()
export default abstract class WorkerImpl implements Worker {
  private queueName: string;
  private dlx: string;
  private retryQueue: string | undefined;

  @inject(types.@rabbitMqClient)
  private @rabbitMqClient!: @rabbitMqClient;

  @inject(types.CacheClient)
  private cacheClient!: CacheClient;

  public constructor(
    @unmanaged() queueName: string,
    @unmanaged() dlx: string,
    @unmanaged() retryQueue?: string,
  ) {
    this.queueName = queueName;
    this.dlx = dlx;
    this.retryQueue = retryQueue;
  }

  async consume(): Promise<unknown> {
    const clazz = Reflect.getPrototypeOf(this);
    const workerName = clazz ? clazz.constructor.name : 'Worker';

    const channel = await this.@rabbitMqClient.channel();

    channel.assertQueue(this.queueName, {
      durable: true,
      deadLetterExchange: this.dlx,
    });

    // prefetch only 1 message. This will tell the broker to only send 1 message to this worker
    channel.prefetch(1);

    channel.consume(
      this.queueName,
      async (message: amqplib.ConsumeMessage | null) => {
        if (message) {
          logger.info(`[${workerName}]: Received message: ${JSON.stringify(message)}`);

          const { properties, content } = message;
          const { timestamp, correlationId, messageId, contentType } = properties;

          try {
            const hash = hashFn(message);

            // query cache for hash;
            const existingMessage = await this.cacheClient.get(hash);

            if (existingMessage) {
              // if hash exists, discard message
              logger.warn(`[${workerName}] Discarding message ${message} as already sent`);
              return;
            } else {
              // else process message;
              await this.cacheClient.set(hash, message.content);
              await this.process(message);
            }

            channel.ack(message);
          } catch (error) {
            logger.error(
              `[${workerName}]: Failed processing message: ${JSON.stringify(message)}`,
              error,
            );

            if (this.retryQueue) {
              // send to retry queue
              channel.assertQueue(this.retryQueue, {
                durable: true,
                deadLetterExchange: this.dlx,
              });

              channel.sendToQueue(this.retryQueue, content, {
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

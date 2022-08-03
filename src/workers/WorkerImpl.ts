import amqplib from 'amqplib';
import logger from '@logger';
import Worker from '@core/adapters/Worker';
import QueueClient from '@queueClient';
import { injectable, unmanaged } from 'inversify';

@injectable()
export default abstract class WorkerImpl implements Worker {
  private queueClient: QueueClient;
  private queueName: string;
  private dlx: string;
  private retryQueue: string | undefined;

  public constructor(
    queueClient: QueueClient,
    @unmanaged() queueName: string,
    @unmanaged() dlx: string,
    @unmanaged() retryQueue?: string,
  ) {
    this.queueClient = queueClient;
    this.queueName = queueName;
    this.dlx = dlx;
    this.retryQueue = retryQueue;
  }

  async consume(): Promise<unknown> {
    const clazz = Reflect.getPrototypeOf(this);
    const workerName = clazz ? clazz.constructor.name : 'Worker';

    const channel = await this.queueClient.channel();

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
          const { properties, content } = message;
          logger.info(`[${workerName}]: Received message: ${JSON.stringify(message)}`);
          try {
            await this.process(message);

            channel.ack(message);
          } catch (error) {
            logger.error(
              `[${workerName}]: Failed processing message: ${JSON.stringify(message)}`,
              error,
            );
            const { timestamp, correlationId, messageId, contentType } = properties;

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

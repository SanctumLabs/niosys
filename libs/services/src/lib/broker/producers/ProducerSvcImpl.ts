import { ProducerSvc } from '@core';
import KafkaProducerClient from '@kafkaProducerClient';
import { inject, injectable, unmanaged } from 'inversify';
import types from '@di/modules';
import logger from '@logger';

@injectable()
export default abstract class ProducerSvcImpl<T> implements ProducerSvc {
  private topicName: string;
  private partition: number;

  @inject(types.KafkaProducerClient)
  private kafkaProducerClient!: KafkaProducerClient;

  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  public constructor(@unmanaged() topicName: string, @unmanaged() partition: number) {
    this.topicName = topicName;
    this.partition = partition;
  }

  /** Subclasses map their domain input to the topic's message type before calling send. */
  async publish(message: unknown): Promise<unknown> {
    return this.send(message as T);
  }

  protected async send(message: T): Promise<unknown> {
    logger.info(`Publishing message ${message} to topic ${this.topicName}`);
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    const { publishedAt } = message;
    const payload = JSON.stringify(message);
    const messageBuffer = Buffer.from(payload);

    try {
      this.kafkaProducerClient.produce(
        this.topicName,
        this.partition,
        messageBuffer,
        null,
        // Kafka timestamps are milliseconds since the epoch. Not every message carries publishedAt.
        publishedAt ? new Date(publishedAt).getTime() : Date.now(),
      );
      return;
    } catch (error) {
      const errMessage = `Failed to publish message ${message} to topic: ${this.topicName}`;
      logger.error(errMessage, error);
      throw new Error(errMessage);
    }
  }
}

/* eslint-disable @typescript-eslint/ban-ts-comment */
import { ProducerSvc } from '@core';
import KafkaProducerClient from '@kafkaProducerClient';
import { inject, injectable, unmanaged } from 'inversify';
import types from '@di/modules';
import logger from '@logger';

@injectable()
export default abstract class ProducerSvcImpl<T> implements ProducerSvc {
  private topicName: string;
  private retryTopicName?: string | undefined;
  private deadLetterTopicName?: string | undefined;
  private partition: number;

  @inject(types.KafkaProducerClient)
  private kafkaProducerClient!: KafkaProducerClient;

  public constructor(
    // @ts-ignore
    @unmanaged() topicName: string,
    // @ts-ignore
    @unmanaged() partition: number,
    // @ts-ignore
    @unmanaged() retryTopicName?: string,
    // @ts-ignore
    @unmanaged() deadLetterTopicName?: string,
  ) {
    this.topicName = topicName;
    this.retryTopicName = retryTopicName;
    this.deadLetterTopicName = deadLetterTopicName;
    this.partition = partition;
  }

  async publish(message: T): Promise<unknown> {
    logger.info(`Publishing message ${message} to topic ${this.topicName}`);
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    const { publishedAt } = message;
    const payload = JSON.stringify(message);
    const messageBuffer = Buffer.from(payload);

    // retry publishing message 3 times before failing & dumping to dead letter topic
    try {
      this.kafkaProducerClient.produce(
        this.topicName,
        this.partition,
        messageBuffer,
        null,
        publishedAt.getUTCDate(),
      );
      return;
    } catch (error) {
      const errMessage = `Failed to publish message ${message} to topic: ${this.topicName}`;
      logger.error(errMessage, error);
      throw new Error(errMessage);
    }
  }
}

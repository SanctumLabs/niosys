import { inject, injectable } from 'inversify';
import types from '@di/modules';
import config from '@config';
import logger from '@logger';
import { KafkaProducerClient } from '@kafka';
import ProducerSvc from '@core/adapters/ProducerSvc';

const {
  broker: {
    kafka: {
      topics: {
        email: { name, partition },
      },
    },
  },
} = config;

@injectable()
export default class EmailProducerSvcImpl implements ProducerSvc {
  private kafkaProducerClient: KafkaProducerClient;

  constructor(@inject(types.kafkaProducerClient) kafkaProducerClient: KafkaProducerClient) {
    this.kafkaProducerClient = kafkaProducerClient;
    this.kafkaProducerClient.connect();
  }

  async publish(message: EmailNotificationMessage): Promise<unknown> {
    logger.info(`Publishing message ${message} to topic ${name}`);

    const { publishedAt } = message;
    try {
      const payload = JSON.stringify(message);
      const messageBuffer = Buffer.from(payload);

      this.kafkaProducerClient.produce(
        name,
        partition as number,
        messageBuffer,
        null,
        publishedAt.getUTCDate(),
      );
      return;
    } catch (error) {
      const errMessage = `Failed to publish message ${message} to topic: ${name}`;
      logger.error(errMessage, error);
      throw new Error(errMessage);
    }
  }
}

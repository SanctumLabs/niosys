import { injectable } from 'inversify';
import { KafkaConsumer } from 'node-rdkafka';
import config from '@config';
import logger from '@logger';

const {
  broker: { bootstrapServers, offsetReset },
} = config;

@injectable()
export default class kafkaConsumerClient {
  private consumer: KafkaConsumer;

  constructor() {
    this.consumer = new KafkaConsumer(
      {
        'bootstrap.servers': bootstrapServers,
      },
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      { 'auto.offset.reset': offsetReset },
    );
  }

  connect() {
    try {
      this.consumer.connect();
    } catch (error) {
      const errMsg = `BrokerConsumer failed to connect to ${bootstrapServers}`;
      logger.error(errMsg, error);
      throw new Error(errMsg);
    }
  }

  disconnect() {
    try {
      this.consumer.disconnect();
    } catch (error) {
      const errMsg = `BrokerConsumer failed to disconnect to ${bootstrapServers}`;
      logger.error(errMsg, error);
      throw new Error(errMsg);
    }
  }

  subscribe(topics: string[] | RegExp[]) {
    try {
      this.consumer.subscribe(topics);
    } catch (error) {
      const errMsg = `BrokerConsumer failed to subscribe to ${topics}`;
      logger.error(errMsg, error);
      throw new Error(errMsg);
    }
  }

  consume() {
    try {
      this.consumer.consume();
    } catch (error) {
      const errMsg = `BrokerConsumer failed to consume messages`;
      logger.error(errMsg, error);
      throw new Error(errMsg);
    }
  }
}

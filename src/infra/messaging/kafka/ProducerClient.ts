import { injectable } from 'inversify';
import Kafka, { Producer, MessageHeader } from 'node-rdkafka';
import config from '@config';
import logger from '@logger';

const {
  broker: { bootstrapServers },
} = config;

@injectable()
export default class kafkaProducerClient {
  private producer: Producer;

  constructor() {
    this.producer = new Kafka.Producer({
      'bootstrap.servers': bootstrapServers,
    });
  }

  connect() {
    try {
      this.producer.connect();
    } catch (error) {
      const errMsg = `BrokerProducer failed to connect to ${bootstrapServers}`;
      logger.error(errMsg, error);
      throw new Error(errMsg);
    }
  }

  disconnect() {
    try {
      this.producer.disconnect();
    } catch (error) {
      const errMsg = `BrokerProducer failed to disconnect to ${bootstrapServers}`;
      logger.error(errMsg, error);
      throw new Error(errMsg);
    }
  }

  produce(
    topic: string,
    partition: number,
    message: Buffer,
    key?: Buffer | string | null | undefined,
    timestamp?: number | null | undefined,
    headers?: MessageHeader[],
    opaque?: unknown,
  ) {
    try {
      this.producer.produce(topic, partition, message, key, timestamp, opaque, headers);
    } catch (error) {
      const errMsg = `BrokerProducer failed to produce message ${message} to ${topic}`;
      logger.error(errMsg, error);
      throw new Error(errMsg);
    }
  }
}

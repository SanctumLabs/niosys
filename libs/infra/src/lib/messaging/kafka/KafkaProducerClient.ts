import { injectable } from 'inversify';
import Kafka, { Producer, MessageHeader, ProducerGlobalConfig } from 'node-rdkafka';
import config from '@envConfig';
import logger from '@logger';

const {
  broker: {
    kafka: {
      bootstrapServers,
      security: { protocol, saslMechanism, saslPassword, saslUsername },
    },
  },
} = config;

@injectable()
export default class KafkaProducerClient {
  private producer: Producer;

  constructor() {
    const config = this.createProducerGlobalConfig();
    this.producer = new Kafka.Producer(config);
    // Delivery reports settle the promises returned by produceAndAwait (the callback travels as opaque)
    this.producer.setPollInterval(100);
    this.producer.on('delivery-report', (error, report) => {
      const settle = report?.opaque;
      if (typeof settle === 'function') settle(error);
    });
  }

  connect() {
    try {
      this.producer.connect();
    } catch (error) {
      const errMsg = `KafkaBrokerProducer failed to connect to ${bootstrapServers}`;
      logger.error(errMsg, error);
      throw new Error(errMsg);
    }
  }

  disconnect() {
    try {
      this.producer.disconnect();
    } catch (error) {
      const errMsg = `KafkaBrokerProducer failed to disconnect to ${bootstrapServers}`;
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
      // The producer is shared by every request: keep it connected after producing.
      this.producer.produce(topic, partition, message, key, timestamp, opaque, headers);
    } catch (error) {
      const errMsg = `KafkaBrokerProducer failed to produce message ${message} to ${topic}`;
      logger.error(errMsg, error);
      throw new Error(errMsg);
    }
  }

  /** Produces a message and resolves once the broker has acknowledged it, rejecting if delivery failed */
  produceAndAwait(
    topic: string,
    partition: number,
    message: Buffer,
    key?: Buffer | string | null,
    timestamp?: number | null,
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      const settle = (error: Error | null) => (error ? reject(error) : resolve());
      try {
        this.producer.produce(topic, partition, message, key, timestamp, settle);
      } catch (error) {
        reject(error);
      }
    });
  }

  private createProducerGlobalConfig(): ProducerGlobalConfig {
    let defaultConfig: ProducerGlobalConfig = {
      'bootstrap.servers': bootstrapServers,
      dr_cb: true,
    };

    if (protocol) {
      const securityConfig: ProducerGlobalConfig = {
        'sasl.username': saslUsername,
        'sasl.password': saslPassword,
        'security.protocol': protocol,
        'sasl.mechanisms': saslMechanism,
      };

      defaultConfig = {
        ...defaultConfig,
        ...securityConfig,
      };
    }

    return defaultConfig;
  }
}

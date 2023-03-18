import { injectable } from 'inversify';
import { ConsumerGlobalConfig, ConsumerTopicConfig, KafkaConsumer } from 'node-rdkafka';
import config from '@envConfig';
import logger from '@logger';

const {
  broker: {
    kafka: {
      bootstrapServers,
      consumer: { offsetReset },
      security: { protocol, saslMechanism, saslPassword, saslUsername },
    },
  },
} = config;

@injectable()
export default class KafkaConsumerClient {
  private consumer: KafkaConsumer;

  constructor(groupId = 'niosys') {
    const consumerConfig = this.createConsumerGlobalConfig(groupId);
    const topicConfig = this.createConsumerTopicConfig();
    this.consumer = new KafkaConsumer(consumerConfig, topicConfig);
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

  private createConsumerGlobalConfig(groupId: string): ConsumerGlobalConfig {
    let defaultConfig: ConsumerGlobalConfig = {
      'bootstrap.servers': bootstrapServers,
      'group.id': groupId,
    };

    if (protocol) {
      const securityConfig: ConsumerGlobalConfig = {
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

  private createConsumerTopicConfig(): ConsumerTopicConfig {
    const defaultConfig: ConsumerTopicConfig = {
      'auto.offset.reset': offsetReset,
    };

    return defaultConfig;
  }
}

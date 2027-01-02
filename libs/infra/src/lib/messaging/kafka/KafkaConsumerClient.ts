import { injectable, unmanaged } from 'inversify';
import { ConsumerGlobalConfig, ConsumerTopicConfig, KafkaConsumer, Message } from 'node-rdkafka';
import config from '@envConfig';
import logger from '@logger';

const {
  broker: {
    kafka: {
      bootstrapServers,
      consumer: { groupId: defaultGroupId, offsetReset },
      security: { protocol, saslMechanism, saslPassword, saslUsername },
    },
  },
} = config;

@injectable()
export default class KafkaConsumerClient {
  private consumer: KafkaConsumer;
  private running = false;

  constructor(@unmanaged() groupId: string = defaultGroupId) {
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

  /** Connects and resolves once the consumer is ready */
  connectAndWait(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.consumer.connect({}, (error) => {
        if (error) {
          logger.error(`KafkaConsumer failed to connect to ${bootstrapServers}`, error);
          reject(error);
          return;
        }
        resolve();
      });
    });
  }

  /**
   * Reads messages one batch at a time and hands each to the handler in order. A message's offset is
   * committed only after its handler has finished, so a crash before then re-delivers it.
   */
  // eslint-disable-next-line no-unused-vars -- parameter names in a function type
  async consumeEach(handler: (message: Message) => Promise<void>, batchSize = 10): Promise<void> {
    this.running = true;
    while (this.running) {
      const messages = await new Promise<Message[]>((resolve, reject) => {
        this.consumer.consume(batchSize, (error, batch) =>
          error ? reject(error) : resolve(batch),
        );
      });

      for (const message of messages) {
        await handler(message);
        this.consumer.commitMessageSync(message);
      }
    }
  }

  stop() {
    this.running = false;
  }

  subscribe(topics: string[] | RegExp[]) {
    try {
      this.consumer.subscribe(topics);
    } catch (error) {
      const errMsg = `KafkaConsumer failed to subscribe to ${topics}`;
      logger.error(errMsg, error);
      throw new Error(errMsg);
    }
  }

  consume() {
    try {
      this.consumer.consume();
    } catch (error) {
      const errMsg = `KafkaConsumer failed to consume messages`;
      logger.error(errMsg, error);
      throw new Error(errMsg);
    }
  }

  private createConsumerGlobalConfig(groupId: string): ConsumerGlobalConfig {
    let defaultConfig: ConsumerGlobalConfig = {
      'bootstrap.servers': bootstrapServers,
      'group.id': groupId,
      // Offsets are committed by consumeEach after each message is processed
      'enable.auto.commit': false,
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

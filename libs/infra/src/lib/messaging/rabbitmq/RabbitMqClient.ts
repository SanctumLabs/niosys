import { injectable } from 'inversify';
import amqplib from 'amqplib';
import config from '@envConfig';
import logger from '@logger';

const {
  broker: {
    rabbitmq: { enabled, host, user, password },
  },
} = config;

@injectable()
export default class RabbitMqClient {
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  private amqpConnection: Bluebird<amqplib.Connection>;
  
  constructor() {
    if (enabled) {
      try {
        this.amqpConnection = amqplib.connect({
          hostname: host,
          username: user,
          password,
        });
        logger.debug(`RabbitMQClient> connected to ${host}`);
      } catch(exception) {
        logger.error(`RabbitMQClient> failed to connect to ${host}`);
      }
    } else {
      logger.debug(`RabbitMQClient> is disabled`);
    }
  }

  async connection(): Promise<amqplib.Connection | undefined> {
    if (enabled) {
      return await this.amqpConnection;
    } else {
      logger.debug(`RabbitMQClient> is disabled`);
      return undefined
    }
  }

  async channel(): Promise<amqplib.Channel | undefined> {
    if(enabled) {
      return (await this.amqpConnection).createChannel();
    }
    logger.debug(`RabbitMQClient> is disabled`);
    return undefined
  }
}

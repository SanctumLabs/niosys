import { injectable } from 'inversify';
import config from '@envConfig';
import ProducerSvcImpl from '../ProducerSvcImpl';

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
export default class EmailProducerSvcImpl extends ProducerSvcImpl<EmailNotificationMessage> {
  constructor() {
    super(name, partition as number);
  }

  override async publish(message: EmailNotificationMessage): Promise<unknown> {
    return await super.publish(message);
  }
}

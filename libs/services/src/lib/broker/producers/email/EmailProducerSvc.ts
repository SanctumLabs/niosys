import { injectable } from 'inversify';
import config from '@envConfig';
import ProducerSvcImpl from '../ProducerSvcImpl';
import { EmailNotification, EmailMessage, toEmailMessage } from '../../messages';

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
export default class EmailProducerSvcImpl extends ProducerSvcImpl<EmailMessage> {
  constructor() {
    super(name, partition as number);
  }

  override async publish(notification: EmailNotification): Promise<unknown> {
    return await this.send(toEmailMessage(notification));
  }
}

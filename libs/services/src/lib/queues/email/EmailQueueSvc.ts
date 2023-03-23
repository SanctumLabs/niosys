import { injectable } from 'inversify';
import config from '@envConfig';
import QueueSvcImpl from '../QueueSvcImpl';
import { EmailNotificationMessage } from '../../@types/MessageTypes';

const {
  broker: {
    rabbitmq: {
      queues: {
        email: { name, dlx },
      },
    },
  },
} = config;

@injectable()
export default class EmailQueueSvcImpl extends QueueSvcImpl<EmailNotificationMessage> {
  constructor() {
    super(name, dlx);
  }

  override async send(message: EmailNotificationMessage): Promise<unknown> {
    return await super.send(message);
  }
}

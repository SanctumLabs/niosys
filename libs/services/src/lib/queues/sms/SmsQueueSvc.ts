import { injectable } from 'inversify';
import config from '@envConfig';
import QueueSvcImpl from '../QueueSvcImpl';
import { SmsMessage } from '../../@types/MessageTypes';

const {
  broker: {
    rabbitmq: {
      queues: {
        sms: { name, dlx },
      },
    },
  },
} = config;

@injectable()
export default class SmsQueueSvcImpl extends QueueSvcImpl<SmsMessage> {
  constructor() {
    super(name, dlx);
  }

  override async send(message: SmsMessage): Promise<unknown> {
    return await super.send(message);
  }
}

import { injectable } from 'inversify';
import config from '@envConfig';
import ProducerSvcImpl from '../ProducerSvcImpl';
import { Sms } from '@domain';
import { SmsMessage, toSmsMessage } from '../../messages';

const {
  broker: {
    kafka: {
      topics: {
        sms: { name, partition },
      },
    },
  },
} = config;

@injectable()
export default class SmsProducerSvcImpl extends ProducerSvcImpl<SmsMessage> {
  constructor() {
    super(name, partition as number);
  }

  override async publish(notification: Sms): Promise<unknown> {
    return await this.send(toSmsMessage(notification));
  }
}

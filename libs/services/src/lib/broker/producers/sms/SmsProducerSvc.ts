import { injectable } from 'inversify';
import config from '@envConfig';
import ProducerSvcImpl from '../ProducerSvcImpl';
import { SmsMessage } from '../../../@types/MessageTypes';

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

  override async publish(message: SmsMessage): Promise<unknown> {
    return await super.publish(message);
  }
}

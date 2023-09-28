import { injectable } from 'inversify';
import config from '@envConfig';
import { SmsV1 } from '@sanctumlabs/messageschema/dist/messages/notifications/sms/v1/events_pb';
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
    new SmsV1();
    return await super.publish(message);
  }
}

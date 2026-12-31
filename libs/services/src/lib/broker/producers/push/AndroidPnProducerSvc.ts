import { injectable } from 'inversify';
import config from '@envConfig';
import ProducerSvcImpl from '../ProducerSvcImpl';
import { PushNotificationEntity } from '@domain';
import { PushMessage, toPushMessage } from '../../messages';

const {
  broker: {
    kafka: {
      topics: {
        androidpn: { name, partition },
      },
    },
  },
} = config;

@injectable()
export default class AndroidPnProducerSvcImpl extends ProducerSvcImpl<PushMessage> {
  constructor() {
    super(name, partition as number);
  }

  override async publish(notification: PushNotificationEntity): Promise<unknown> {
    return await this.send(toPushMessage(notification));
  }
}

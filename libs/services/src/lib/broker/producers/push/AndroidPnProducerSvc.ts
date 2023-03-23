import { injectable } from 'inversify';
import config from '@envConfig';
import ProducerSvcImpl from '../ProducerSvcImpl';
import { PnMessage } from '../../../@types/MessageTypes';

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
export default class AndroidPnProducerSvcImpl extends ProducerSvcImpl<PnMessage> {
  constructor() {
    super(name, partition as number);
  }

  override async publish(message: PnMessage): Promise<unknown> {
    return await super.publish(message);
  }
}

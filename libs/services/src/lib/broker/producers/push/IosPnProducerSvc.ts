import { injectable } from 'inversify';
import config from '@envConfig';
import ProducerSvcImpl from '../ProducerSvcImpl';
import { PnMessage } from '../../../@types/MessageTypes';

const {
  broker: {
    kafka: {
      topics: {
        iospn: { name, partition },
      },
    },
  },
} = config;

@injectable()
export default class IosPnProducerSvcImpl extends ProducerSvcImpl<PnMessage> {
  constructor() {
    super(name, partition as number);
  }

  override async publish(message: PnMessage): Promise<unknown> {
    return await super.publish(message);
  }
}

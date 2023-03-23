import { injectable } from 'inversify';
import config from '@envConfig';
import QueueSvcImpl from '../QueueSvcImpl';
import { PnMessage } from '../../@types/MessageTypes';

const {
  broker: {
    rabbitmq: {
      queues: {
        pn: { name, dlx },
      },
    },
  },
} = config;

@injectable()
export default class AndroidPnQueueSvcImpl extends QueueSvcImpl<PnMessage> {
  constructor() {
    super(name, dlx);
  }

  override async send(message: PnMessage): Promise<unknown> {
    return await super.send(message);
  }
}

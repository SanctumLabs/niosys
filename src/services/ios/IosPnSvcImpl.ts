import IOSPnSvc from '@core/domain/notifications/sendiospn/IosPnSvc';
import { injectable } from 'inversify';

@injectable()
export default class IosPnService implements IOSPnSvc {
  pushNotification(e: unknown): Promise<void> {
    throw new Error('Method not implemented.');
  }
}

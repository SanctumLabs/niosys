import AndroidPnSvc from '@core/domain/notifications/sendandroidpn/AndroidPnSvc';
import { injectable } from 'inversify';

@injectable()
export default class AndroidPnService implements AndroidPnSvc {
  pushNotification(e: unknown): Promise<void> {
    throw new Error('Method not implemented.');
  }
}

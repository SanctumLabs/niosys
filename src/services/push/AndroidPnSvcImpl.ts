import AndroidPnSvc from '@core/domain/notifications/sendpushnotification/PushNotificationSvc';
import { injectable } from 'inversify';

@injectable()
export default class AndroidPnService implements AndroidPnSvc {
  pushNotification(e: unknown): Promise<void> {
    throw new Error('Method not implemented.');
  }
}

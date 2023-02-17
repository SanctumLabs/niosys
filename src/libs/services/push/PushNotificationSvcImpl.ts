import { inject, injectable } from 'inversify';
import types from '@di/modules'
import PushNotificationSvc from '@notification/domain/sendpushnotification/PushNotificationSvc';
import PushNotificationClient from '@pnClient';
import PushNotificationEntity from '@notification/domain/sendpushnotification/PushNotification.entity';

@injectable()
export default class PushNotificationSvcImpl implements PushNotificationSvc {
  private pnClient: PushNotificationClient;

  constructor(@inject(types.PushNotificationClient) pnClient: PushNotificationClient) {
    this.pnClient = pnClient;
  }

  pushNotification(pushNotification: PushNotificationEntity): Promise<void> {
    throw new Error('Method not implemented.');
  }
}

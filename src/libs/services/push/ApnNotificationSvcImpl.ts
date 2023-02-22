import { inject, injectable } from 'inversify';
import types from '@di/modules'
import PushNotificationSvc from '@notification/domain/sendpushnotification/PushNotificationSvc';
import ApnPushNotificationClient from '@apnClient';
import PushNotificationEntity from '@notification/domain/sendpushnotification/PushNotification.entity';

@injectable()
export default class ApnNotificationSvcImpl implements PushNotificationSvc {
  private pnClient: ApnPushNotificationClient;

  constructor(@inject(types.ApnPushNotificationClient) pnClient: ApnPushNotificationClient) {
    this.pnClient = pnClient;
  }

  pushNotification(e: PushNotificationEntity): Promise<void> {
    throw new Error('Method not implemented.');
  }
}

import { inject, injectable } from 'inversify';
import types from '@di/modules'
import PushNotificationSvc from '@notification/domain/sendpushnotification/PushNotificationSvc';
import FCMPushNotificationClient from '@fcmPnClient';
import PushNotificationEntity from '@notification/domain/sendpushnotification/PushNotification.entity';

@injectable()
export default class FcmNotificationSvcImpl implements PushNotificationSvc {
  private pnClient: FCMPushNotificationClient;

  constructor(@inject(types.FCMPushNotificationClient) pnClient: FCMPushNotificationClient) {
    this.pnClient = pnClient;
  }

  pushNotification(e: PushNotificationEntity): Promise<void> {
    throw new Error('Method not implemented.');
  }
}

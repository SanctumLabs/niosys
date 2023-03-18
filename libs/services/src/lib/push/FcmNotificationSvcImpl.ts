import { inject, injectable } from 'inversify';
import types from '@di/modules';
import { PushNotificationSvc, PushNotificationEntity } from '@domain';
import FCMPushNotificationClient from '@fcmPnClient';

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

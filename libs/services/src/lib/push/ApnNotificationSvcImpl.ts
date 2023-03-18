import { inject, injectable } from 'inversify';
import types from '@di/modules';
import { PushNotificationSvc, PushNotificationEntity } from '@domain';
import ApnPushNotificationClient from '@apnClient';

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

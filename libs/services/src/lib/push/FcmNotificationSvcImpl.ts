import { inject, injectable } from 'inversify';
import types from '@di/modules';
import { PushNotificationSvc } from '@core';
import FCMPushNotificationClient from '@fcmPnClient';
import { PushRequestParam } from './PushSvc.dto';

/** Sends a push notification to one device token through Firebase Cloud Messaging */
@injectable()
export default class FcmNotificationSvcImpl implements PushNotificationSvc {
  private pnClient: FCMPushNotificationClient;

  constructor(@inject(types.FCMPushNotificationClient) pnClient: FCMPushNotificationClient) {
    this.pnClient = pnClient;
  }

  async pushNotification({ token, title, message }: PushRequestParam): Promise<void> {
    const response = await this.pnClient.sendToDevices([token], { title, body: message });
    if (response.failureCount > 0) {
      throw new Error(
        `Push notification to ${token} failed: ${response.results[0]?.error?.message}`,
      );
    }
  }
}

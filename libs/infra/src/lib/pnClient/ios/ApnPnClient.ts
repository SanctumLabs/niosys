import { injectable } from 'inversify';
import * as admin from 'firebase-admin';
import config from '@envConfig';
import {
  MessagingDevicesResponse,
  NotificationMessagePayload,
} from 'firebase-admin/lib/messaging/messaging-api';

const {
  pn: {
    ios: { projectId },
  },
} = config;

const notificationOptions = {
  priority: 'high',
  timeToLive: 60 * 60 * 24,
};

@injectable()
export default class ApnPushNotificationClient {
  private notificationClient: admin.app.App;

  constructor() {
    // Named app: the FCM client already initialises the default Firebase app in the same process
    this.notificationClient = admin.initializeApp(
      {
        credential: admin.credential.applicationDefault(),
        projectId,
      },
      'ios',
    );
  }

  async sendToDevices(
    deviceTokens: string[],
    notification: NotificationMessagePayload,
  ): Promise<MessagingDevicesResponse> {
    return await this.notificationClient
      .messaging()
      .sendToDevice(deviceTokens, { notification }, notificationOptions);
  }
}

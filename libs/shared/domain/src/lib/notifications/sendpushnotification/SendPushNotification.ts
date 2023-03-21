import { inject, injectable } from 'inversify';
import types from '@di/modules';
import logger from '@logger';
import {
  SendPushNotificationRequest,
  SendPushNotificationResponse,
} from './SendPushNotification.types';
import PushNotificationSvc from '../PushNotificationSvc';
import UseCase from '../../UseCase';
import { PushNotificationEntity } from '../../entities';

@injectable()
export default class SendPushNotification
  implements UseCase<SendPushNotificationRequest, SendPushNotificationResponse>
{
  private pnSvc: PushNotificationSvc;

  constructor(@inject(types.FcmNotificationSvc) pnSvc: PushNotificationSvc) {
    this.pnSvc = pnSvc;
  }

  async execute(request: SendPushNotificationRequest): Promise<SendPushNotificationResponse> {
    try {
      const pushNotification = PushNotificationEntity.create({ ...request });
      await this.pnSvc.pushNotification(pushNotification);
      return {
        status: true,
        message: `Push Notification sent to ${request.token}`,
      };
    } catch (error) {
      const err = error as Error;
      logger.error(`Failed to send push notification to ${request}`, error);
      throw new Error(`Failed to send push notification to ${request.token}, ${err.message}`);
    }
  }
}

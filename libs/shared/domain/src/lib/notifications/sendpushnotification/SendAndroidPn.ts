import { inject, injectable } from 'inversify';
import types from '@di/modules';
import logger from '@logger';
import {
  SendPushNotificationRequest,
  SendPushNotificationResponse,
} from './SendPushNotification.types';
import UseCase from '../../UseCase';
import { PushNotificationEntity } from '../../entities';
import { ProducerSvc } from '@core';

@injectable()
export default class SendAndroidPushNotification
  implements UseCase<SendPushNotificationRequest, SendPushNotificationResponse>
{
  private pnSvc: ProducerSvc;

  constructor(@inject(types.AndroidPnProducer) pnSvc: ProducerSvc) {
    this.pnSvc = pnSvc;
  }

  async execute(request: SendPushNotificationRequest): Promise<SendPushNotificationResponse> {
    try {
      const pushNotification = PushNotificationEntity.create({ ...request });
      await this.pnSvc.publish(pushNotification);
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

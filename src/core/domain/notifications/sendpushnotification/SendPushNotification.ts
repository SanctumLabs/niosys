import UseCase from '@core/usecase/UseCase';
import { inject, injectable } from 'inversify';
import types from '@di/modules';
import PushNotificationClient from '@infra/pnClient/PnClient';
import {
  SendAndroidNotificationCommand,
  SendAndroidNotificationResponse,
} from './SendPushNotification.types';

@injectable()
export default class SendAndroidNotification
  implements UseCase<SendAndroidNotificationCommand, SendAndroidNotificationResponse>
{
  private pnClient: PushNotificationClient;

  constructor(@inject(types.PushNotificationClient) pnClient: PushNotificationClient) {
    this.pnClient = pnClient;
  }

  execute(request: SendAndroidNotificationCommand): Promise<SendAndroidNotificationResponse> {
    throw new Error('Method not implemented.');
  }
}

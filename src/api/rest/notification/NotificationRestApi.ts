import { Response } from 'express';
import { inject } from 'inversify';
import { controller, httpPost, requestBody, response } from 'inversify-express-utils';
import types from '@di/modules';
import SendNotification from '@core/domain/sendnotification';
import BaseRestApi from '../BaseRestApi';

@controller('/api/v1/notifications/push')
export default class NotificationRestApi extends BaseRestApi {
  private sendNotification: SendNotification;
    
  constructor(@inject(types.SendPushNotification) sendNotification: SendNotification) {
    super();
    this.sendNotification = sendNotification;
  }
}

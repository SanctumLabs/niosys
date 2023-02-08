import { Response } from 'express';
import { inject } from 'inversify';
import { controller, httpPost, requestBody, response } from 'inversify-express-utils';
import types from '@di/modules';
import SendNotification from '@core/domain/notifications/sendnotification';
import logger from '@logger';
import { schemaValidator } from '../../../utils/validator';
import BaseRestApi from '../../BaseRestApi';
import notificationRequestSchema, { NotificationRequestDto } from './dto';
import { SendNotificationRequest } from '@core/domain/notifications/sendnotification/SendNotification.types';

@controller(`/notifications`)
export default class NotificationRestApi extends BaseRestApi {
  private sendNotificationSvc: SendNotification;

  constructor(@inject(types.SendNotification) sendNotification: SendNotification) {
    super();
    this.sendNotificationSvc = sendNotification;
  }

  @httpPost('/send')
  async sendNotification(
    @requestBody() payload: NotificationRequestDto,
    @response() res: Response,
  ) {
    try {
      schemaValidator(notificationRequestSchema, payload);
    } catch (error) {
      const err = error as Error;
      res.status(400).json({ message: err.message });
      return;
    }

    const { userId, channels, notificationType } = payload;

    try {
      const request: SendNotificationRequest = {
        userId,
        channels,
        notificationType,
      };

      await this.sendNotificationSvc.execute(request);

      res.status(200).json({ message: 'Notification sent' });
      return;
    } catch (error) {
      const err = error as Error;
      logger.error(`[NotificationRestApi]: Failed to send notification`, err);
      res.status(500).json({ message: err.message });
      return;
    }
  }
}

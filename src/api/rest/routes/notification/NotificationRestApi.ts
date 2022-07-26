import { Response } from 'express';
import { inject } from 'inversify';
import { controller, httpPost, requestBody, response } from 'inversify-express-utils';
import types from '@di/modules';
import SendNotification from '@core/domain/sendnotification';
import { schemaValidator } from '../../../utils/validator';
import BaseRestApi from '../../BaseRestApi';
import notificationRequestSchema, { NotificationRequestDto } from './dto';

@controller(`/notifications`)
export default class NotificationRestApi extends BaseRestApi {
  private sendNotificationSvc: SendNotification;

  constructor(@inject(types.SendNotification) sendNotification: SendNotification) {
    super();
    this.sendNotificationSvc = sendNotification;
  }

  @httpPost('send')
  async sendNotification(
    @requestBody() payload: NotificationRequestDto,
    @response() res: Response,
  ) {
    try {
      schemaValidator(notificationRequestSchema, payload);
    } catch (error) {
      this.badRequest((error as Error).message);
    }

    const { userId, channels } = payload;

    try {
      const sendNotificationResult = await this.sendNotificationSvc.execute({ userId, channels });

      if (sendEmailResult.isLeft()) {
        const error = sendEmailResult.value;

        return this.badRequest(error.getValue());
      }

      return this.ok({ message: 'Email sent' });
    } catch (error) {
      return this.fail(error as Error);
    }
  }
}

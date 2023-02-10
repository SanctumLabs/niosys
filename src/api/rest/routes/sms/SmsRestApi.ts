import { Response } from 'express';
import { inject } from 'inversify';
import { controller, httpPost, requestBody, response } from 'inversify-express-utils';
import types from '@di/modules';
import SendEmail from '@core/domain/notifications/sendemail';
import BaseRestApi from '../../../../core/infra/BaseRestApi';

@controller(`/sms`)
export default class SmsRestApi extends BaseRestApi {
  private sendEmail: SendEmail;

  constructor(@inject(types.SendEmail) sendEmail: SendEmail) {
    super();
    this.sendEmail = sendEmail;
  }
}

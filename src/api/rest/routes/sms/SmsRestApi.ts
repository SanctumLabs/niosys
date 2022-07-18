import { Response } from 'express';
import { inject } from 'inversify';
import { controller, httpPost, requestBody, response } from 'inversify-express-utils';
import types from '@di/modules';
import SendEmail from '@core/domain/sendemail';
import config from '@config';
import BaseRestApi from '../../BaseRestApi';

const {
  app: {
    basePath
  }
} = config;

@controller(`${basePath}/sms`)
export default class SmsRestApi extends BaseRestApi {
  private sendEmail: SendEmail;
    
  constructor(@inject(types.SendEmail) sendEmail: SendEmail) {
    super();
    this.sendEmail = sendEmail;
  }
}

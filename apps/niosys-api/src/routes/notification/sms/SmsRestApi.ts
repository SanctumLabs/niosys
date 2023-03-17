import { inject } from 'inversify';
import { controller } from 'inversify-express-utils';
import types from '@di/modules';
import SendSms from '@notification/domain/sendsms';
import BaseRestApi from '@core/infra/BaseRestApi';

@controller(`/sms`)
export default class SmsRestApi extends BaseRestApi {
  private sendSms: SendSms;

  constructor(@inject(types.SendSms) sendSms: SendSms) {
    super();
    this.sendSms = sendSms;
  }
}

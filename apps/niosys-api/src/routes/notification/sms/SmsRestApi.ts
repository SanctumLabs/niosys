import { inject } from 'inversify';
import { controller } from 'inversify-express-utils';
import types from '@di/modules';
import BaseRestApi from '../../BaseRestApi';
import { SendSms } from '@domain';

@controller(`/sms`)
export default class SmsRestApi extends BaseRestApi {
  private sendSms: SendSms;

  constructor(@inject(types.SendSms) sendSms: SendSms) {
    super();
    this.sendSms = sendSms;
  }
}

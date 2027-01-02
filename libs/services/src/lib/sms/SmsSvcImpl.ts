import { inject, injectable } from 'inversify';
import RestClient from '@restClient';
import types from '@di/modules';
import logger from '@logger';
import env from '@envConfig';
import { SmsSvc } from '@core';
import { SmsRequestParam } from './SmsSvc.dto';

const {
  services: {
    sms: { url, user, password },
  },
} = env;

/** Sends SMS through the ujumbe SMS gateway's REST API */
@injectable()
export default class SmsService implements SmsSvc {
  private restClient: RestClient;

  constructor(@inject(types.RestClient) restClient: RestClient) {
    this.restClient = restClient;
  }

  async sendSms({ sender, recipient, message }: SmsRequestParam): Promise<void> {
    try {
      await this.restClient.post(
        url,
        { sender, recipient, message },
        { auth: { username: user, password } },
      );
    } catch (error) {
      logger.error('Failed to send out sms', error);
      throw Error('Failed to send out sms');
    }
  }
}

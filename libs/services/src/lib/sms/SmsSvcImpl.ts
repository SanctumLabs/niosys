import { SmsSvc } from '@core';
import { injectable } from 'inversify';

@injectable()
export default class SmsService implements SmsSvc {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  sendSms(e: unknown): Promise<void> {
    throw new Error('Method not implemented.');
  }
}

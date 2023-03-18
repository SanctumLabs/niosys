import { SmsSvc } from '@domain';
import { injectable } from 'inversify';

@injectable()
export default class SmsService implements SmsSvc {
  sendSms(e: SendSmsCommandRequest): Promise<void> {
    throw new Error('Method not implemented.');
  }
}

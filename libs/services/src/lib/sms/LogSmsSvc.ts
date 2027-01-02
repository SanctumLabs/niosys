import { injectable } from 'inversify';
import logger from '@logger';
import { SmsSvc } from '@core';
import { SmsRequestParam } from './SmsSvc.dto';

/** Default SMS delivery (SMS_DELIVERY=log): logs the SMS instead of calling ujumbe */
@injectable()
export default class LogSmsSvc implements SmsSvc {
  async sendSms({ sender, recipient, message }: SmsRequestParam): Promise<void> {
    logger.info(
      `[delivery:log] sms to ${recipient} from ${sender || 'default sender'}: ${
        message.length
      } chars`,
    );
  }
}

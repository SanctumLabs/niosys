import { injectable } from 'inversify';
import logger from '@logger';
import { EmailSvc } from '@core';
import { EmailRequestParam } from './EmailSvc.dto';

/** Default email delivery (EMAIL_DELIVERY=log): logs the email instead of calling barua-pepe */
@injectable()
export default class LogEmailSvc implements EmailSvc {
  async sendEmail({ email, subject, attachments }: EmailRequestParam): Promise<void> {
    logger.info(
      `[delivery:log] email to ${email} subject "${subject}" with ${
        attachments?.length || 0
      } attachment(s)`,
    );
  }
}

import { Response, Request } from 'express';
import { inject } from 'inversify';
import { controller, httpPost, request, requestBody, response } from 'inversify-express-utils';
import types from '@di/modules';
import SendEmail from '@core/domain/sendemail';
import config from '@config';
import logger from '@logger';
import BaseRestApi from '../../BaseRestApi';
import { EmailRequestDto, emailRequestSchema } from './Email.dto';
import { schemaValidator } from '../../../utils/validator';

const {
  app: { basePath },
} = config;

@controller(`${basePath}/email`)
export default class EmailRestApi extends BaseRestApi {
  private sendEmailSvc: SendEmail;

  constructor(@inject(types.SendEmail) sendEmail: SendEmail) {
    super();
    this.sendEmailSvc = sendEmail;
  }

  @httpPost('')
  async sendEmail(@requestBody() payload: EmailRequestDto, @response() res: Response) {
    try {
      schemaValidator(emailRequestSchema, payload);
    } catch (error) {
      this.badRequest((error as Error).message);
    }

    const { from, to, cc, bcc, subject, message, attachments } = payload;

    try {
      const sendEmailResult = await this.sendEmailSvc.execute({
        from,
        to,
        cc,
        bcc,
        subject,
        message,
        attachments,
      });

      if (sendEmailResult.isLeft()) {
        const error = sendEmailResult.value;
        logger.error(`SendEmail Error:`, error);

        return this.badRequest(error.getValue());
      }

      return this.ok({ message: 'Email sent' });
    } catch (error) {
      return this.fail(error as Error);
    }
  }
}

import { Response } from 'express';
import { inject } from 'inversify';
import { controller, httpPost, requestBody, response } from 'inversify-express-utils';
import types from '@di/modules';
import SendEmail from '@core/domain/notifications/sendemail';
import logger from '@logger';
import BaseRestApi from '../../BaseRestApi';
import { EmailRequestDto, emailRequestSchema } from '../notification/dto/Email.dto';
import { schemaValidator } from '../../../utils/validator';

@controller(`/email`)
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

    const { subject, message, attachments } = payload;

    try {
      const sendEmailResult = await this.sendEmailSvc.execute({
        subject,
        message,
        attachments,
      });

      if (sendEmailResult.isLeft()) {
        const error = sendEmailResult.value;
        logger.error(`SendEmail Error:`, error);

        return res.status(400).json(error.getValue());
      }

      return res.status(200).json({ message: 'Email sent' });
    } catch (error) {
      return this.fail(error as Error);
    }
  }
}

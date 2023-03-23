import { Response } from 'express';
import { inject } from 'inversify';
import { controller, httpPost, requestBody, response } from 'inversify-express-utils';
import types from '@di/modules';
import logger from '@logger';
import { emailRequestSchema } from './schema';
import { schemaValidator } from '../../../utils/validator';
import BaseRestApi from '../../BaseRestApi';
import { SendEmail, SendEmailRequest } from '@domain';

@controller(`/email`)
export default class EmailRestApi extends BaseRestApi {
  private sendEmailSvc: SendEmail;

  constructor(@inject(types.SendEmail) sendEmail: SendEmail) {
    super();
    this.sendEmailSvc = sendEmail;
  }

  @httpPost('')
  async sendEmail(@requestBody() payload: EmailApiRequestDto, @response() res: Response) {
    try {
      schemaValidator(emailRequestSchema, payload);
    } catch (error) {
      this.badRequest((error as Error).message);
      return;
    }

    const { userId, subject, message, attachments } = payload;

    try {
      const request = new SendEmailRequest({
        userId,
        subject,
        message,
        attachments,
      });
      const sendEmailResult = await this.sendEmailSvc.execute(request);

      if (!sendEmailResult.status) {
        return res.status(400).json('Failed to send email');
      }

      return res.status(200).json({ message: 'Email sent' });
    } catch (error) {
      logger.error('Failed to send email request to user');
      return this.fail(error as Error);
    }
  }
}

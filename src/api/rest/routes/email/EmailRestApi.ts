import { Response } from 'express';
import { inject } from 'inversify';
import { controller, httpPost, requestBody, response } from 'inversify-express-utils';
import types from '@di/modules';
import SendEmail from '@core/domain/notifications/sendemail';
import { GetUserById } from '@core/domain/users';
import logger from '@logger';
import BaseRestApi from '../../../../core/infra/BaseRestApi';
import { EmailRequestDto, emailRequestSchema } from './Email.dto';
import { schemaValidator } from '../../../utils/validator';

@controller(`/email`)
export default class EmailRestApi extends BaseRestApi {
  private sendEmailSvc: SendEmail;
  private getUserById: GetUserById;

  constructor(
    @inject(types.SendEmail) sendEmail: SendEmail,
    @inject(types.GetUserById) getUserById: GetUserById,
  ) {
    super();
    this.sendEmailSvc = sendEmail;
    this.getUserById = getUserById;
  }

  @httpPost('')
  async sendEmail(@requestBody() payload: EmailRequestDto, @response() res: Response) {
    try {
      schemaValidator(emailRequestSchema, payload);
    } catch (error) {
      this.badRequest((error as Error).message);
    }

    const { userId, subject, message, attachments } = payload;

    try {
      const user = await this.getUserById.execute(userId);

      const {
        email: { value },
      } = user;

      const sendEmailResult = await this.sendEmailSvc.execute({
        email: value,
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

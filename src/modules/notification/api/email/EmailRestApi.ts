import { Response } from 'express';
import { inject } from 'inversify';
import { controller, httpPost, requestBody, response } from 'inversify-express-utils';
import types from '@di/modules';
import SendEmail from '@core/domain/notifications/sendemail';
import logger from '@logger';
import BaseRestApi from '../../../../core/infra/BaseRestApi';
import { schemaValidator } from 'api/utils/validator';
import { GetUserById } from 'modules/users/domain';
import { emailRequestSchema } from './schema';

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
  async sendEmail(@requestBody() payload: EmailApiRequestDto, @response() res: Response) {
    try {
      schemaValidator(emailRequestSchema, payload);
    } catch (error) {
      this.badRequest((error as Error).message);
    }

    const { userId, subject, message, attachments } = payload;

    try {
      const user = await this.getUserById.execute(userId);

      const { emails } = user;

      const primaryEmail = emails.find((email) => email.isPrimary);

      if (primaryEmail) {
        const sendEmailResult = await this.sendEmailSvc.execute({
          email: primaryEmail.value,
          subject,
          message,
          attachments,
        });

        if (!sendEmailResult.status) {
          return res.status(400).json('Failed to send email');
        }

        return res.status(200).json({ message: 'Email sent' });
      }

      return res.status(400).json({ message: 'User does not have primary email address' });
    } catch (error) {
      logger.error('Failed to send email request to user');
      return this.fail(error as Error);
    }
  }
}

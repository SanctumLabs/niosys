import types from '@di/modules';
import { inject, injectable } from 'inversify';
import Result from '@utils/monad/Result';
import logger from '@logger';
import { EmailSubject, EmailMessage, EmailAttachment, EmailParticipant } from './entities';
import { SendEmailRequest, SendEmailResponse } from './SendEmail.types';
import { SendEmailException } from './exceptions';
import EmailService from './EmailSvc';
import UseCase from '../../../usecase/UseCase';

@injectable()
export default class SendEmail implements UseCase<SendEmailRequest, Promise<SendEmailResponse>> {
  private emailSvc: EmailService;

  constructor(@inject(types.EmailSvc) emailSvc: EmailService) {
    this.emailSvc = emailSvc;
  }

  async execute(request: SendEmailRequest): Promise<SendEmailResponse> {
    const { email, subject, message, attachments } = request;

    const emailParticipantOrError = EmailParticipant.create({ email });
    const subjectOrError = EmailSubject.create(subject);
    const messageOrError = EmailMessage.create(message);
    const attachmentsOrError = attachments
      ? attachments.map(({ filename, content, type }) =>
          EmailAttachment.create({ filename, content, type }),
        )
      : [Result.ok()];

    const results = Result.combine([
      emailParticipantOrError,
      subjectOrError,
      messageOrError,
      ...attachmentsOrError,
    ]);

    if (results.isFailure) {
      const defaultErrorMessage = 'Failed to send email';
      const err = results.errorValue();
      const errMessage = err ? err : defaultErrorMessage;
      logger.error(defaultErrorMessage, err);
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      throw new SendEmailException(errMessage);
    }

    try {
      await this.emailSvc.sendEmail(request);
      return {
        status: true,
        message: `Successfully sent out email to ${email}`,
      };
    } catch (error) {
      const e = error as Error;
      throw new SendEmailException(e.message);
    }
  }
}

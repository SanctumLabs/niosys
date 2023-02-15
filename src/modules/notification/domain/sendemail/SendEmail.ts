import types from '@di/modules';
import { inject, injectable } from 'inversify';
import Result from '@core/utils/monad/Result';
import logger from '@logger';
import { EmailSubject, EmailMessage, EmailAttachment, EmailParticipant } from './entities';
import EmailService from './EmailSvc';
import UseCase from '@core/domain/UseCase';
import { SendEmailException } from './exceptions';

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
      logger.error(defaultErrorMessage, err);
      throw new SendEmailException({
        name: 'VALIDATION_EXCEPTION',
        cause: err,
        message: defaultErrorMessage,
      });
    }

    try {
      await this.emailSvc.sendEmail(request);
      return {
        status: true,
        message: `Successfully sent out email to ${email}`,
      };
    } catch (error) {
      throw new SendEmailException({
        name: 'UNKNOWN_EXCEPTION',
        cause: error,
        message: 'unknown exception',
      });
    }
  }
}

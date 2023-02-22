import types from '@di/modules';
import { inject, injectable } from 'inversify';
import Result from '@core/utils/monad/Result';
import logger from '@logger';
import { EmailSubject, EmailMessage, EmailAttachment, EmailParticipant } from './entities';
import UseCase from '@core/domain/UseCase';
import { SendEmailException } from './exceptions';
import QueueSvc from '@core/adapters/QueueSvc';
import UniqueEntityId from '@core/domain/entities/UniqueEntityId';
import { GetUserById } from '@modules/users/domain';

@injectable()
export default class SendEmail implements UseCase<SendEmailRequest, Promise<SendEmailResponse>> {
  private emailQueueSvc: QueueSvc;
  private getUserById: GetUserById;

  constructor(
    @inject(types.EmailQueue) emailQueueSvc: QueueSvc,
    @inject(types.GetUserById) getUserById: GetUserById,
  ) {
    this.emailQueueSvc = emailQueueSvc;
    this.getUserById = getUserById;
  }

  async execute(request: SendEmailRequest): Promise<SendEmailResponse> {
    const { userId, subject, message, attachments } = request;

    const user = await this.getUserById.execute(userId);

    const { emails, fullName } = user;
    const primaryEmail = emails.find((email) => email.isPrimary);

    if (!primaryEmail) {
      throw new SendEmailException({
        name: 'VALIDATION_EXCEPTION',
        cause: 'Missing primary email',
        message: 'User does not have primary email address',
      });
    }

    const email = primaryEmail.value;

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

      throw new SendEmailException({
        name: 'VALIDATION_EXCEPTION',
        cause: err,
        message: defaultErrorMessage,
      });
    }

    const notificationId = new UniqueEntityId();

    const emailNotification: EmailNotificationMessage = {
      id: notificationId.toValue(),
      userId: userId,
      email,
      name: fullName,
      subject,
      message,
      attachments: attachments ? attachments : [],
      publishedAt: new Date(),
    };

    try {
      await this.emailQueueSvc.send(emailNotification);
      return {
        status: true,
        message: `Successfully sent out email to ${email}`,
      };
    } catch (error) {
      logger.error('Failed to send email', error);
      throw new SendEmailException({
        name: 'UNKNOWN_EXCEPTION',
        cause: error,
        message: 'unknown exception',
      });
    }
  }
}

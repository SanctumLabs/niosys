import types from '@di/modules';
import { inject, injectable } from 'inversify';
import { Result } from '@utils';
import logger from '@logger';
import { EmailSubject, EmailMessage, EmailAttachment, EmailParticipant } from '../../entities';
import { SendEmailException } from './exceptions';
import { UniqueEntityId } from '@entities';
import UseCase from '../../UseCase';
import { ProducerSvc } from '@core';
import { GetUserById } from '../../users';
import SendEmailRequest from './SendEmail.request';
import SendEmailResponse from './SendEmailResponse';

@injectable()
export default class SendEmail implements UseCase<SendEmailRequest, Promise<SendEmailResponse>> {
  private emailQueueSvc: ProducerSvc;
  private getUserById: GetUserById;

  constructor(
    @inject(types.EmailProducer) emailQueueSvc: ProducerSvc,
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
        cause: new Error('Missing primary email'),
        message: 'User does not have primary email address',
      });
    }

    const email = primaryEmail.value;

    const emailParticipantOrError = EmailParticipant.create({ email });
    if (emailParticipantOrError.isFailure) {
      const defaultErrorMessage = `Provided email ${email} is invalid`;
      const err = emailParticipantOrError.errorValue();
      throw new SendEmailException({
        name: 'VALIDATION_EXCEPTION',
        cause: err,
        message: err ? err.message : defaultErrorMessage,
      });
    }

    const subjectOrError = EmailSubject.create(subject);
    if (subjectOrError.isFailure) {
      const defaultErrorMessage = `Provided email subject ${subject} is invalid`;
      const err = subjectOrError.errorValue();
      throw new SendEmailException({
        name: 'VALIDATION_EXCEPTION',
        cause: err,
        message: err ? err.message : defaultErrorMessage,
      });
    }

    const messageOrError = EmailMessage.create(message);
    if (messageOrError.isFailure) {
      const defaultErrorMessage = `Provided email message ${message} is invalid`;
      const err = messageOrError.errorValue();
      throw new SendEmailException({
        name: 'VALIDATION_EXCEPTION',
        cause: err,
        message: err ? err.message : defaultErrorMessage,
      });
    }

    attachments
      ? attachments.map(({ filename, content, type }) => {
          const attachmentOrError = EmailAttachment.create({ filename, content, type });
          if (attachmentOrError.isFailure) {
            const defaultErrorMessage = `Provided email attachment filename: ${filename}, content: ${content}, type: ${type} is invalid`;
            const err = attachmentOrError.errorValue();
            throw new SendEmailException({
              name: 'VALIDATION_EXCEPTION',
              cause: err,
              message: err ? err.message : defaultErrorMessage,
            });
          }
        })
      : [Result.ok()];

    const notificationId = new UniqueEntityId();

    const emailNotification = {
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
      await this.emailQueueSvc.publish(emailNotification);
      return {
        status: true,
        message: `Successfully sent out email to ${email}`,
      };
    } catch (error) {
      const err = error as Error;
      logger.error('Failed to send email', err);
      throw new SendEmailException({
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        name: err.name,
        cause: err,
        message: err.message,
      });
    }
  }
}

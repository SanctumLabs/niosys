import types from '@di/modules';
import { inject, injectable } from 'inversify';
import logger from '@logger';
import {
  EmailSubject,
  EmailMessage,
  EmailAttachment,
  EmailParticipant,
  Email,
} from '../../entities';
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
    try {
      const { userId, email: recipientEmail, subject, message, attachments } = request;

      const user = await this.getUserById.execute(userId);

      const { emails, fullName } = user;
      const primaryEmail = emails.find((email) => email.isPrimary);
      const recipientAddress = recipientEmail || primaryEmail?.value;

      if (!recipientAddress) {
        throw new SendEmailException({
          name: 'VALIDATION_EXCEPTION',
          cause: new Error('Missing primary email'),
          message: 'User does not have primary email address',
        });
      }

      const emailParticipant = EmailParticipant.create({
        email: recipientAddress,
        name: fullName,
      });
      const emailSubject = EmailSubject.create(subject);
      const emailMessage = EmailMessage.create(message);
      const emailAttachments = attachments
        ? attachments.map(({ filename, content, type }) => {
            const emailAttachment = EmailAttachment.create({ filename, content, type });
            return emailAttachment;
          })
        : [];

      const email = Email.create({
        subject: emailSubject,
        message: emailMessage,
        recipient: emailParticipant,
        attachments: emailAttachments,
      });

      const notificationId = new UniqueEntityId();

      const emailNotification = {
        id: notificationId.toValue(),
        userId: userId,
        email,
        name: fullName,
        publishedAt: new Date(),
      };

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

import types from '@di/modules';
import { inject, injectable } from 'inversify';
import Result from '@utils/monad/Result';
import { left } from '@utils/monad/Left';
import { SendEmailException } from './SendEmailErrors';
import { SendEmailRequest, SendEmailResponse } from './SendEmail.types';
import EmailService from './EmailSvc';
import UseCase from '../usecase/UseCase';
import { EmailParticipant, EmailSubject, EmailMessage, EmailAttachment } from './entities';

@injectable()
export default class SendEmail implements UseCase<SendEmailRequest, Promise<SendEmailResponse>> {
  private emailSvc: EmailService;

  constructor(@inject(types.EmailSvc) emailSvc: EmailService) {
    this.emailSvc = emailSvc;
  }

  async execute(request: SendEmailRequest): Promise<SendEmailResponse> {
    const { from, to, cc, bcc, subject, message, attachments } = request;

    const senderOrError = EmailParticipant.create({ email: from.email, name: from.name})
    const toRecipientOrError = EmailParticipant.create({ email: to.email, name: to.name})
    const ccRecipientOrError = cc ? EmailParticipant.create({email: cc.email, name: cc.name }) : Result.ok()
    const bccRecipientOrError = bcc ? EmailParticipant.create({ email: bcc.email, name: bcc.name }) : Result.ok()
    const subjectOrError = EmailSubject.create(subject)
    const messageOrError = EmailMessage.create(message)
    const attachmentsOrError = attachments ? attachments.map(({ filename, content }) => EmailAttachment.create({ filename, content })) : [Result.ok()]

    const results = Result.combine([senderOrError, toRecipientOrError, ccRecipientOrError, bccRecipientOrError, subjectOrError, messageOrError, ...attachmentsOrError]);
    
    if (results.isFailure) {
      return left(Result.fail<void>(results.error)) as SendEmailResponse;
    }
    
    try {
      await this.emailSvc.sendEmail(request)
    } catch (error) {
      return left(new SendEmailException(error)) as SendEmailResponse
    }
  }
}

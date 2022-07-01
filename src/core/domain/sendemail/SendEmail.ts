import types from '@di/modules';
import { inject, injectable } from 'inversify';
import User, { UserName, UserPassword, UserRoleCode, UserEmail } from '@modules/users/domain/models';
import { SendEmailRequest, SendEmailResponse } from './SendEmail.types';
import Name from '@domain/Name';
import UniqueEntityId from '@entities/UniqueEntityId';
import { RegistrationErrors } from './RegistrationErrors';
import Result from '@core/tools/monad/Result';
import EmailService from 'services/email';
import { left } from '@core/tools/monad/Left';
import UseCase from '../usecase/UseCase';

@injectable()
export default class SendEmail implements UseCase<SendEmailRequest, Promise<SendEmailResponse>> {
  private emailSvc: EmailService;

  constructor(@inject(types.EmailSvc) emailSvc: EmailService) {
    this.emailSvc = emailSvc;
  }

  execute(request?: SendEmailRequest): Promise<SendEmailResponse> | Promise<Promise<SendEmailResponse>> {
    throw new Error('Method not implemented.');
  }
}

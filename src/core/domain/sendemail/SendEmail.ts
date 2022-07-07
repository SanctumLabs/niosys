import types from '@di/modules';
import { inject, injectable } from 'inversify';
import User, { UserName, UserPassword, UserRoleCode, UserEmail } from '@modules/users/domain/models';
import Name from '@domain/Name';
import UniqueEntityId from '@entities/UniqueEntityId';
import Result from '@core/tools/monad/Result';
import { left } from '@core/tools/monad/Left';
import { RegistrationErrors } from './RegistrationErrors';
import { SendEmailRequest, SendEmailResponse } from './SendEmail.types';
import EmailService from './EmailSvc';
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

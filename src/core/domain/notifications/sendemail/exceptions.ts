import UseCaseException from '../../../usecase/exceptions';

export class SendEmailException extends UseCaseException {
  constructor(message = 'send email error') {
    super(message);
  }
}

export class InvalidEmail extends UseCaseException {
  constructor(email: string) {
    super(`The email ${email} is invalid`);
  }
}

export class InvalidMessage extends UseCaseException {
  constructor(message: string) {
    super(`The message ${message} is invalid`);
  }
}

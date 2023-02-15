import UseCaseException from '../../../usecase/exceptions';

export class SendSmsException extends UseCaseException {
  constructor(public message: string = 'send sms error') {
    super(message);
  }
}
export class InvalidPhoneNumber extends UseCaseException {
  constructor(phoneNumber: string) {
    super(`The phone number ${phoneNumber} is invalid`);
  }
}
export class InvalidMessage extends UseCaseException {
  constructor(message: string) {
    super(`The message ${message} is invalid`);
  }
}

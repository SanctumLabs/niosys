import UseCaseException from '@core/usecase/exceptions';

export class AccountDoesNotExist extends UseCaseException {
  constructor(message: string) {
    super(`The account associated with the id ${message} does not exist`);
  }
}

export class GetUserException extends UseCaseException {
  constructor(message: string) {
    super(message);
  }
}

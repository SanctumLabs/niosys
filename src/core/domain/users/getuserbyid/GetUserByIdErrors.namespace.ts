import UseCaseException from '@core/usecase/exceptions';
import UseCaseError from '@core/usecase/UseCaseError';
import Result from '@utils/monad/Result';

export namespace GetUserByIdErrors {
  export class AccountDoesNotExist extends Result<UseCaseError> {
    constructor(id: string) {
      super(false, {
        message: `The account associated with the id ${id} does not exist`,
      } as UseCaseError);
    }
  }

  export class GetUserException extends UseCaseException {
    constructor(public message: string = 'get user error') {
      super(message);
    }
  }
}

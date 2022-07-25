import UseCaseException from '@core/usecase/exceptions';
import UseCaseError from '@core/usecase/UseCaseError';
import Result from '@utils/monad/Result';

export namespace GetDeviceErrors {
  export class DeviceDoesNotExist extends Result<UseCaseError> {
    constructor(id: string) {
      super(false, {
        message: `The device associated with the id ${id} does not exist`,
      } as UseCaseError);
    }
  }

  export class GetDeviceException extends UseCaseException {
    constructor(public message: string = 'get device error') {
      super(message);
    }
  }
}

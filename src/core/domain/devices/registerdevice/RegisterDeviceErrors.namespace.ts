import UseCaseException from '@core/usecase/exceptions';
import UseCaseError from '@core/usecase/UseCaseError';
import Result from '@utils/monad/Result';

export namespace RegisterDeviceErrors {
  export class DeviceAlreadyExists extends Result<UseCaseError> {
    constructor(token: string) {
      super(false, {
        message: `The device associated with the token ${token} already exists`,
      } as UseCaseError);
    }
  }

  export class RegistrationException extends UseCaseException {
    constructor(public message: string = 'device registration error') {
      super(message);
    }
  }
}

import UseCaseException from '@core/usecase/exceptions';

export class DeviceAlreadyExists extends UseCaseException {
  constructor(token: string) {
    super(`The device associated with the token ${token} already exists`);
  }
}

export class DeviceRegistrationException extends UseCaseException {
  constructor(message = 'device registration error') {
    super(message);
  }
}

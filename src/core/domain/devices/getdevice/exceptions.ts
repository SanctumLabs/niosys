import UseCaseException from '@core/usecase/exceptions';

export class DeviceDoesNotExist extends UseCaseException {
  constructor(id: string) {
    super(`The device associated with the id ${id} does not exist`);
  }
}
export class GetDeviceException extends UseCaseException {
  constructor(public message: string = 'get device error') {
    super(message);
  }
}

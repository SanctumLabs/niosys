import UseCaseError from '@core/domain/UseCaseError';

type DeviceError =
  | 'GET_DEVICE_EXCEPTION'
  | 'DEVICE_NOT_FOUND'
  | 'UNKNOWN_EXCEPTION'
  | 'DEVICE_REGISTRATION_EXCEPTION'
  | 'DEVICE_ALREADY_EXISTS_EXCEPTION'
  | 'VALIDATION_EXCEPTION';

export default class DeviceException extends UseCaseError<DeviceError> {}

import { AppError } from '@core/AppError';
import { Either } from '@utils/monad/Either';
import Result from '@utils/monad/Result';
import { RegisterDeviceErrors } from './RegisterDeviceErrors.namespace';

export type RegisterDeviceRequest = {
  token: string;
  type: string;
  userId: string;
  lastLoggedInAt: Date;
};

export type RegisterDeviceResponse = Either<
  RegisterDeviceErrors.DeviceAlreadyExists | AppError.UnexpectedError | Result<any>,
  Result<void>
>;

import { AppError } from '@core/AppError';
import { Either } from '@utils/monad/Either';
import Result from '@utils/monad/Result';
import { UserDevice } from '../entities';
import { GetDeviceErrors } from './GetDeviceErrors.namespace';

export type GetUserByIdResponse = Either<
  | GetDeviceErrors.GetDeviceException
  | GetDeviceErrors.DeviceDoesNotExist
  | AppError.UnexpectedError
  | Result<UserDevice>,
  Result<void>
>;

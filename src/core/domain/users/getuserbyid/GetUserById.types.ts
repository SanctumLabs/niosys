import { AppError } from '@core/AppError';
import { Either } from '@utils/monad/Either';
import Result from '@utils/monad/Result';
import { User } from '../entities';
import { GetUserByIdErrors } from './GetUserByIdErrors.namespace';

export type GetUserByIdResponse = Either<
  | GetUserByIdErrors.GetUserException
  | GetUserByIdErrors.AccountDoesNotExist
  | AppError.UnexpectedError
  | Result<User>,
  Result<void>
>;

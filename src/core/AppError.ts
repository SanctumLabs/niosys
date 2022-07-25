import logger from '@logger';
import Result from '../utils/monad/Result';
import UseCaseError from './usecase/UseCaseError';

export namespace AppError {
  export class UnexpectedError extends Result<UseCaseError> {
    public constructor(err: any) {
      super(
        false,
        {
          name: 'UnexpectedError',
          message: `An unexpected error occurred.`,
          error: err,
        } as UseCaseError,
        undefined,
      );
      logger.warn(`[AppError]: An unexpected error occurred`);
      logger.error(err);
    }

    public static create(err: any): UnexpectedError {
      return new UnexpectedError(err);
    }
  }
}

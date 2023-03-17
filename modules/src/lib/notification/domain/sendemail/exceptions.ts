import UseCaseError from '@core/domain/UseCaseError';

type SendEmailExceptions =
  | `INVALID_EMAIL`
  | 'INVALID_MESSAGE'
  | 'UNKNOWN_EXCEPTION'
  | 'VALIDATION_EXCEPTION';

export class SendEmailException extends UseCaseError<SendEmailExceptions> {}

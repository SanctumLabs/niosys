import { AppError } from '../../../AppError';
import { Either } from '@utils/monad/Either';
import Result from '@utils/monad/Result';
import { SendEmailErrors } from './SendEmailErrors';

type EmailAttachment = {
  filename: string;
  content: string;
  type: string;
};

export type SendEmailRequest = {
  email: string;
  subject: string;
  message: string;
  attachments?: EmailAttachment[] | null | undefined;
};

export type SendEmailResponse = Either<
  | SendEmailErrors.InvalidEmail
  | SendEmailErrors.InvalidMessage
  | AppError.UnexpectedError
  | Result<unknown>,
  Result<void>
>;

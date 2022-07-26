import { AppError } from '@core/AppError';
import { Either } from '@utils/monad/Either';
import Result from '@utils/monad/Result';
import { SendNotificationErrors } from './SendNotificationErrors';

type EmailAttachmentRequest = {
  filename: string;
  content: string;
};

type EmailRequest = {
  subject: string;
  message: string;
  attachments?: EmailAttachmentRequest[];
};

type SmsRequestRequest = {
  message: string;
};

type PushRequest = {
  title: string;
  message: string;
};

export type SendNotificationRequest = {
  userId: string;
  channels: {
    email: EmailRequest;
    sms: SmsRequestRequest;
    push: PushRequest;
  };
};

export type SendNotificationResponse = Either<
  | SendNotificationErrors.InvalidDeviceToken
  | SendNotificationErrors.InvalidMessage
  | AppError.UnexpectedError
  | Result<any>,
  Result<void>
>;

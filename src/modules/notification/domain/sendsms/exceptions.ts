import UseCaseError from '@core/domain/UseCaseError';

type SendSmsError = 'INVALID_MESSAGE' | 'INVALID_PHONE_NUMBER' | 'UNKNOWN_EXCEPTION';

export default class SendSmsException extends UseCaseError<SendSmsError> {}

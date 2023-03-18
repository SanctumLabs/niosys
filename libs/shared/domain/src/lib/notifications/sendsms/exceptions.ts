import UseCaseError from '../../UseCaseError';

type SendSmsError = 'INVALID_MESSAGE' | 'INVALID_PHONE_NUMBER' | 'UNKNOWN_EXCEPTION';

export default class SendSmsException extends UseCaseError<SendSmsError> {}

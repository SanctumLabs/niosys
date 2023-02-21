import BaseException from '@core/domain/BaseException';

type ErrorName = 'SEND_NOTIFICATION_ERROR' | 'USER_NOT_FOUND_ERROR' | 'VALIDATION_ERROR';

export class SendNotificationError extends BaseException<ErrorName> {}

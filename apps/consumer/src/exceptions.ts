import BaseException from '@core/domain/BaseException';

type ErrorType = 'EMAIL_WORKER_EXCEPTION' | 'SMS_WORKER_EXCEPTION' | 'PN_WORKER_EXCEPTION';

export class WorkerException extends BaseException<ErrorType> {}

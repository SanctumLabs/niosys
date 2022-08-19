import UseCaseException from '@core/usecase/exceptions';

export class SendNotificationError extends UseCaseException {
  constructor(message: string) {
    super(message);
  }
}

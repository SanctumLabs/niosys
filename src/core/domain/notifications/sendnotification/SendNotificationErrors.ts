import Result from '@utils/monad/Result';
import UseCaseError from '../../../usecase/UseCaseError';

export class SendNotificationError extends Result<UseCaseError> {
  constructor(deviceToken: string) {
    super(false, {
      message: `The device token ${deviceToken} is invalid`,
    } as UseCaseError);
  }
}

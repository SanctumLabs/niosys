import types from '@di/modules';
import Result from '@core/utils/monad/Result';
import { inject, injectable } from 'inversify';
import logger from '@logger';
import { SmsMessage, SmsParticipant } from './entities';
import SmsSvc from './SmsSvc';
import UseCase from '@core/domain/UseCase';
import SendSmsException from './exceptions';

@injectable()
export default class SendSms
  implements UseCase<SendSmsCommandRequest, Promise<SendSmsCommandResponse>>
{
  private smsSvc: SmsSvc;

  constructor(@inject(types.SmsSvc) smsSvc: SmsSvc) {
    this.smsSvc = smsSvc;
  }

  async execute(request: SendSmsCommandRequest): Promise<SendSmsCommandResponse> {
    const { sender, message, recipients } = request;

    const senderOrError = SmsParticipant.create(sender);
    const messageOrError = SmsMessage.create(message);
    const recipientsOrError = recipients.map((recipient) => SmsParticipant.create(recipient));

    const results = Result.combine([senderOrError, messageOrError, ...recipientsOrError]);

    if (results.isFailure) {
      const defaultErr = `Failed to send sms to ${recipients}. Validation errors`;
      const err = results.errorValue();
      logger.error(defaultErr, err);
      throw new SendSmsException({
        name: 'UNKNOWN_EXCEPTION',
        message: defaultErr,
        cause: err,
      });
    }

    try {
      await this.smsSvc.sendSms(request);
      return {
        status: true,
        message: `Successfully sent sms to ${recipients}`,
      };
    } catch (error) {
      logger.error('Failed to send sms', error);
      throw new SendSmsException({
        name: 'UNKNOWN_EXCEPTION',
        message: 'Failed to send sms',
        cause: error as Error,
      });
    }
  }
}

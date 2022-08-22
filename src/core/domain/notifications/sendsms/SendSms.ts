import types from '@di/modules';
import Result from '@utils/monad/Result';
import { inject, injectable } from 'inversify';
import logger from '@logger';
import UseCase from '../../../usecase/UseCase';
import { SmsMessage, SmsParticipant } from './entities';
import { SendSmsRequest, SendSmsResponse } from './SendSms.types';
import SmsSvc from './SmsSvc';
import { SendSmsException } from './SendSms.errors';

@injectable()
export default class SendSms implements UseCase<SendSmsRequest, Promise<SendSmsResponse>> {
  private smsSvc: SmsSvc;

  constructor(@inject(types.SmsSvc) smsSvc: SmsSvc) {
    this.smsSvc = smsSvc;
  }

  async execute(request: SendSmsRequest): Promise<SendSmsResponse> {
    const { sender, message, recipients } = request;

    const senderOrError = SmsParticipant.create(sender);
    const messageOrError = SmsMessage.create(message);
    const recipientsOrError = recipients.map((recipient) => SmsParticipant.create(recipient));

    const results = Result.combine([senderOrError, messageOrError, ...recipientsOrError]);

    if (results.isFailure) {
      const defaultErr = `Failed to send sms to ${recipients}. Validation errors`;
      const err = results.errorValue();
      const errorMessage = err ? err : defaultErr;
      logger.error(defaultErr, err);
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      throw new SendSmsException(errorMessage);
    }

    try {
      await this.smsSvc.sendSms(request);
      return {
        status: true,
        message: `Successfully sent sms to ${recipients}`,
      };
    } catch (error) {
      logger.error('Failed to send sms', error);
      const err = error as Error;
      throw new SendSmsException(err.message);
    }
  }
}

import types from '@di/modules';
import Result from '@utils/monad/Result';
import { left } from '@utils/monad/Left';
import { right } from '@utils/monad/Right';
import { inject, injectable } from 'inversify';
import UseCase from '../../../usecase/UseCase';
import { SmsMessage, SmsParticipant } from './entities';
import { SendSmsRequest, SendSmsResponse } from './SendSms.types';
import SmsSvc from './SmsSvc';
import { SendSmsException } from './SendSmsErrors';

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
      return left(Result.fail<void>(results.error)) as SendSmsResponse;
    }

    try {
      await this.smsSvc.sendSms(request);
      return right(Result.ok<void>()) as SendSmsResponse;
    } catch (error) {
      const err = error as Error;
      throw new SendSmsException(err.message);
    }
  }
}

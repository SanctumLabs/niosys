import types from '@di/modules';
import { inject, injectable } from 'inversify';
import logger from '@logger';
import { Sms, SmsMessage, SmsParticipant } from '../../entities';
import SendSmsException from './exceptions';
import UseCase from '../../UseCase';
import SendSmsRequest from './SendSms.request';
import { SendSmsResponse } from './SendSms.response';
import { ProducerSvc } from '@core';

@injectable()
export default class SendSms implements UseCase<SendSmsRequest, Promise<SendSmsResponse>> {
  private smsSvc: ProducerSvc;

  constructor(@inject(types.SmsProducer) smsSvc: ProducerSvc) {
    this.smsSvc = smsSvc;
  }

  async execute(request: SendSmsRequest): Promise<SendSmsResponse> {
    try {
      const { sender, message, recipients } = request;

      const smsSender = SmsParticipant.create(sender);
      const smsMessage = SmsMessage.create(message);
      const smsRecipients = recipients.map((recipient) => SmsParticipant.create(recipient));
      const sms = Sms.create({
        sender: smsSender,
        message: smsMessage,
        recipients: smsRecipients,
      });

      await this.smsSvc.publish(sms);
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

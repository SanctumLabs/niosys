import { faker } from '@faker-js/faker';
import { mock, MockProxy } from 'jest-mock-extended';
import logger from '@logger';
import SendSms from './SendSms';
import SendSmsRequest from './SendSms.request';
import { SendSmsResponse } from './SendSms.response';
import { ProducerSvc } from '@core';
import { Sms, SmsMessage, SmsParticipant } from '../../entities';

describe('SendSms', () => {
  let mockSmsSvc: MockProxy<ProducerSvc>;
  let sendSms: SendSms;

  beforeAll(() => {
    mockSmsSvc = mock<ProducerSvc>();
    sendSms = new SendSms(mockSmsSvc);
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    // eslint-disable-next-line @typescript-eslint/no-empty-function
    jest.spyOn(logger, 'error').mockImplementation((): void => {});
  });

  it('should throw exception when there is a failure sending sms', async () => {
    const message = faker.lorem.words(10);
    const sender = faker.phone.number('+48 91 ### ## ##');
    const recipients = [faker.phone.number('+48 91 ### ## ##')];
    const smsRequest = new SendSmsRequest({
      sender,
      message,
      recipients,
    });

    const smsSender = SmsParticipant.create(sender);
    const smsMessage = SmsMessage.create(message);
    const smsRecipients = recipients.map((recipient) => SmsParticipant.create(recipient));
    const sms = Sms.create({
      sender: smsSender,
      message: smsMessage,
      recipients: smsRecipients,
    });

    const expectedError = `Failed to send sms`;
    const error = new Error(expectedError);
    mockSmsSvc.publish.mockRejectedValue(error);

    await expect(sendSms.execute(smsRequest)).rejects.toThrowError();

    mockSmsSvc.publish.calledWith(sms);
  });

  it('should not throw exception when there is a success sending sms & return response', async () => {
    const message = faker.lorem.words(10);
    const sender = faker.phone.number('+48 91 ### ## ##');
    const recipients = [faker.phone.number('+48 91 ### ## ##')];
    const smsRequest = new SendSmsRequest({
      sender,
      message,
      recipients,
    });
    const smsSender = SmsParticipant.create(sender);
    const smsMessage = SmsMessage.create(message);
    const smsRecipients = recipients.map((recipient) => SmsParticipant.create(recipient));
    const sms = Sms.create({
      sender: smsSender,
      message: smsMessage,
      recipients: smsRecipients,
    });

    mockSmsSvc.publish.mockResolvedValue({});

    const expectedResponse: SendSmsResponse = {
      status: true,
      message: `Successfully sent sms to ${recipients}`,
    };

    await expect(sendSms.execute(smsRequest)).resolves.toEqual(expectedResponse);

    mockSmsSvc.publish.calledWith(sms);
  });
});

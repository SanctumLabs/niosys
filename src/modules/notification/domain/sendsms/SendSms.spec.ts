import { faker } from '@faker-js/faker';
import { mock, MockProxy } from 'jest-mock-extended';
import SendSms from './SendSms';
import { SendSmsRequest, SendSmsResponse } from './SendSms.types';
import SmsSvc from './SmsSvc';

describe('SendSms', () => {
  let mockSmsSvc: MockProxy<SmsSvc>;
  let sendSms: SendSms;

  beforeAll(() => {
    mockSmsSvc = mock<SmsSvc>();

    sendSms = new SendSms(mockSmsSvc);
  });

  describe('should throw exception when there is a validation errors of', () => {
    it('message', async () => {
      const message = '';
      const sender = faker.phone.number('+48 91 ### ## ##');
      const recipients = [
        faker.phone.number('+48 91 ### ## ##'),
        faker.phone.number('+48 91 ### ## ##'),
      ];
      const smsRequest: SendSmsRequest = {
        sender,
        message,
        recipients,
      };

      const expectedError = `SMS message ${message} must be greater than 2 chars and less than 100`;
      await expect(sendSms.execute(smsRequest)).rejects.toThrow(expectedError);
    });

    it('recipients', async () => {
      const message = faker.lorem.words(10);
      const sender = faker.phone.number('+48 91 ### ## ##');
      const recipients = [''];
      const smsRequest: SendSmsRequest = {
        sender,
        message,
        recipients,
      };

      const expectedError = `Phone number ${''} must be valid`;
      await expect(sendSms.execute(smsRequest)).rejects.toThrow(expectedError);
    });

    it('sender', async () => {
      const message = faker.lorem.words(10);
      const sender = '';
      const recipients = [faker.phone.number('+48 91 ### ## ##')];
      const smsRequest: SendSmsRequest = {
        sender,
        message,
        recipients,
      };

      const expectedError = `Phone number ${sender} must be valid`;
      await expect(sendSms.execute(smsRequest)).rejects.toThrow(expectedError);
    });
  });

  it('should throw exception when there is a failure sending sms', async () => {
    const message = faker.lorem.words(10);
    const sender = faker.phone.number('+48 91 ### ## ##');
    const recipients = [faker.phone.number('+48 91 ### ## ##')];
    const smsRequest: SendSmsRequest = {
      sender,
      message,
      recipients,
    };

    const expectedError = `Failed sms delivery`;
    const error = new Error(expectedError);
    mockSmsSvc.sendSms.mockRejectedValue(error);

    await expect(sendSms.execute(smsRequest)).rejects.toThrow(expectedError);

    mockSmsSvc.sendSms.calledWith(smsRequest);
  });

  it('should not throw exception when there is a success sending sms & return response', async () => {
    const message = faker.lorem.words(10);
    const sender = faker.phone.number('+48 91 ### ## ##');
    const recipients = [faker.phone.number('+48 91 ### ## ##')];
    const smsRequest: SendSmsRequest = {
      sender,
      message,
      recipients,
    };

    mockSmsSvc.sendSms.mockResolvedValue();

    const expectedResponse: SendSmsResponse = {
      status: true,
      message: `Successfully sent sms to ${recipients}`,
    };

    await expect(sendSms.execute(smsRequest)).resolves.toEqual(expectedResponse);

    mockSmsSvc.sendSms.calledWith(smsRequest);
  });
});

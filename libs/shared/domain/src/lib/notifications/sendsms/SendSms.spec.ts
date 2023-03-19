import { faker } from '@faker-js/faker';
import { mock, MockProxy } from 'jest-mock-extended';
import logger from '@logger';
import SendSms from './SendSms';
import SmsSvc from './SmsSvc';

describe('SendSms', () => {
  let mockSmsSvc: MockProxy<SmsSvc>;
  let sendSms: SendSms;

  beforeAll(() => {
    mockSmsSvc = mock<SmsSvc>();
    sendSms = new SendSms(mockSmsSvc);
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    // eslint-disable-next-line @typescript-eslint/no-empty-function
    jest.spyOn(logger, 'error').mockImplementation((): void => {});
  });

  describe('should throw exception when there is a validation errors of', () => {
    it('message', async () => {
      const message = '';
      const sender = faker.phone.number('+48 91 ### ## ##');
      const recipients = [
        faker.phone.number('+48 91 ### ## ##'),
        faker.phone.number('+48 91 ### ## ##'),
      ];
      const smsRequest: SendSmsCommandRequest = {
        sender,
        message,
        recipients,
      };

      await expect(sendSms.execute(smsRequest)).rejects.toThrowError();
    });

    it('recipients', async () => {
      const message = faker.lorem.words(10);
      const sender = faker.phone.number('+48 91 ### ## ##');
      const recipients = [''];
      const smsRequest: SendSmsCommandRequest = {
        sender,
        message,
        recipients,
      };

      await expect(sendSms.execute(smsRequest)).rejects.toThrowError();
    });

    it('sender', async () => {
      const message = faker.lorem.words(10);
      const sender = '';
      const recipients = [faker.phone.number('+48 91 ### ## ##')];
      const smsRequest: SendSmsCommandRequest = {
        sender,
        message,
        recipients,
      };

      await expect(sendSms.execute(smsRequest)).rejects.toThrowError();
    });
  });

  it('should throw exception when there is a failure sending sms', async () => {
    const message = faker.lorem.words(10);
    const sender = faker.phone.number('+48 91 ### ## ##');
    const recipients = [faker.phone.number('+48 91 ### ## ##')];
    const smsRequest: SendSmsCommandRequest = {
      sender,
      message,
      recipients,
    };

    const expectedError = `Failed to send sms`;
    const error = new Error(expectedError);
    mockSmsSvc.sendSms.mockRejectedValue(error);

    await expect(sendSms.execute(smsRequest)).rejects.toThrowError();

    mockSmsSvc.sendSms.calledWith(smsRequest);
  });

  it('should not throw exception when there is a success sending sms & return response', async () => {
    const message = faker.lorem.words(10);
    const sender = faker.phone.number('+48 91 ### ## ##');
    const recipients = [faker.phone.number('+48 91 ### ## ##')];
    const smsRequest: SendSmsCommandRequest = {
      sender,
      message,
      recipients,
    };

    mockSmsSvc.sendSms.mockResolvedValue();

    const expectedResponse: SendSmsCommandResponse = {
      status: true,
      message: `Successfully sent sms to ${recipients}`,
    };

    await expect(sendSms.execute(smsRequest)).resolves.toEqual(expectedResponse);

    mockSmsSvc.sendSms.calledWith(smsRequest);
  });
});

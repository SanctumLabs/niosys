import { faker } from '@faker-js/faker';
import PushNotificationClient from '@infra/pnClient/PnClient';
import { mock, MockProxy } from 'jest-mock-extended';
import SendAndroidNotification from './SendPushNotification';
import { SendAndroidNotificationCommand } from './SendPushNotification.types';

describe('SendPushNotification', () => {
  let mockPnClient: MockProxy<PushNotificationClient>;
  let sendAndroidNotification: SendAndroidNotification;

  beforeAll(() => {
    mockPnClient = mock<PushNotificationClient>();
    sendAndroidNotification = new SendAndroidNotification(mockPnClient);
  });

  describe('should throw error for invalid ', () => {
    it('title', async () => {
      const token = faker.datatype.uuid();
      const message = faker.lorem.words();
      const title = '';
      const notificationCommand: SendAndroidNotificationCommand = {
        title,
        message,
        token,
      };

      const expectedError = `Invalid title ${title}`;
      await expect(sendAndroidNotification.execute(notificationCommand)).rejects.toThrow(
        expectedError,
      );
    });

    it('message', async () => {
      const token = faker.datatype.uuid();
      const message = '';
      const title = faker.lorem.word();
      const notificationCommand: SendAndroidNotificationCommand = {
        title,
        message,
        token,
      };

      const expectedError = `Invalid message ${message}`;
      await expect(sendAndroidNotification.execute(notificationCommand)).rejects.toThrow(
        expectedError,
      );
    });

    it('token', async () => {
      const token = '';
      const message = faker.lorem.words();
      const title = faker.lorem.word();
      const notificationCommand: SendAndroidNotificationCommand = {
        title,
        message,
        token,
      };

      const expectedError = `Invalid token ${token}`;
      await expect(sendAndroidNotification.execute(notificationCommand)).rejects.toThrow(
        expectedError,
      );
    });
  });
});

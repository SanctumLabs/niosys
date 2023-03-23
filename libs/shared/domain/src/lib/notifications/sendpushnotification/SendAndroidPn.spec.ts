import { faker } from '@faker-js/faker';
import { mock, MockProxy } from 'jest-mock-extended';
import logger from '@logger';
import SendAndroidNotification from './SendAndroidPn';
import {
  SendPushNotificationRequest,
  SendPushNotificationResponse,
} from './SendPushNotification.types';
import { ProducerSvc } from '@core';

describe('SendAdnroidPushNotification', () => {
  let mockPnSvc: MockProxy<ProducerSvc>;
  let sendAndroidNotification: SendAndroidNotification;

  beforeAll(() => {
    mockPnSvc = mock<ProducerSvc>();
    sendAndroidNotification = new SendAndroidNotification(mockPnSvc);
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    // eslint-disable-next-line @typescript-eslint/no-empty-function
    jest.spyOn(logger, 'error').mockImplementation((): void => {});
  });

  afterEach(() => {
    mockPnSvc.publish.mockReset();
  });

  describe('should throw error for invalid ', () => {
    it('title', async () => {
      const token = faker.datatype.uuid();
      const message = faker.lorem.words();
      const title = '';
      const notificationCommand: SendPushNotificationRequest = {
        title,
        message,
        token,
      };

      const expectedError = `Invalid notification title ${title}`;
      await expect(sendAndroidNotification.execute(notificationCommand)).rejects.toThrow(
        expectedError,
      );
    });

    it('message', async () => {
      const token = faker.datatype.uuid();
      const message = '';
      const title = faker.lorem.word();
      const notificationCommand: SendPushNotificationRequest = {
        title,
        message,
        token,
      };

      const expectedError = `Invalid notification message ${message}`;
      await expect(sendAndroidNotification.execute(notificationCommand)).rejects.toThrow(
        expectedError,
      );
    });

    it('token', async () => {
      const token = '';
      const message = faker.lorem.words();
      const title = faker.lorem.word();
      const notificationCommand: SendPushNotificationRequest = {
        title,
        message,
        token,
      };

      const expectedError = `Invalid device token ${token}`;
      await expect(sendAndroidNotification.execute(notificationCommand)).rejects.toThrow(
        expectedError,
      );
    });
  });

  it('should throw error if pnClient throws error when sending push notification', async () => {
    const token = faker.datatype.uuid();
    const message = faker.lorem.words();
    const title = faker.lorem.word();
    const notificationCommand: SendPushNotificationRequest = {
      title,
      message,
      token,
    };

    const expectedError = `Failed to send push notification to ${token}`;
    const error = new Error(expectedError);
    mockPnSvc.publish.mockRejectedValue(error);

    await expect(sendAndroidNotification.execute(notificationCommand)).rejects.toThrow(
      expectedError,
    );

    expect(mockPnSvc.publish).toBeCalledTimes(1);
  });

  it('should return success response if pnClient successfully sends push notification', async () => {
    const token = faker.datatype.uuid();
    const message = faker.lorem.words();
    const title = faker.lorem.word();
    const notificationCommand: SendPushNotificationRequest = {
      title,
      message,
      token,
    };

    mockPnSvc.publish.mockResolvedValue({});

    const expectedResponse: SendPushNotificationResponse = {
      status: true,
      message: `Push Notification sent to ${token}`,
    };

    await expect(sendAndroidNotification.execute(notificationCommand)).resolves.toEqual(
      expectedResponse,
    );

    expect(mockPnSvc.publish).toBeCalledTimes(1);
  });
});

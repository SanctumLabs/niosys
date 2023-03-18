import { faker } from '@faker-js/faker';
import { createMockUser } from '@testUtils/data/mockUser';
import GetUserPrefs from '@users/domain/preferences/getUserPrefs';
import { mock, MockProxy } from 'jest-mock-extended';
import UserRepository from '@modules/users/domain/UserRepository';
import NotificationSvc from './NotificationSvc';
import { SendNotification } from './SendNotification';

describe('SendNotification', () => {
  let mockNotificationSvc: MockProxy<NotificationSvc>;
  let mockUserRepo: MockProxy<UserRepository>;
  let mockGetPrefs: MockProxy<GetUserPrefs>;
  let sendNotification: SendNotification;

  beforeAll(() => {
    mockNotificationSvc = mock<NotificationSvc>();
    mockUserRepo = mock<UserRepository>();
    mockGetPrefs = mock<GetUserPrefs>();
    sendNotification = new SendNotification(mockNotificationSvc, mockUserRepo, mockGetPrefs);
  });

  it('should throw exception when user does not exist', async () => {
    const userID = faker.datatype.uuid();

    const emailRequest = {
      email: faker.internet.email(),
      subject: faker.lorem.word(5),
      message: faker.lorem.words(),
      attachments: [
        {
          filename: faker.lorem.word(),
          content: faker.image.dataUri(),
          type: faker.lorem.word(),
        },
      ],
    };

    const smsRequestRequest = {
      message: faker.lorem.words(),
    };

    const pushRequest = {
      title: faker.lorem.word(),
      message: faker.lorem.word(),
    };

    const sendNotificationRequest: SendNotificationRequest = {
      notificationType: 'alert',
      userId: userID,
      channels: {
        email: emailRequest,
        sms: smsRequestRequest,
        push: pushRequest,
      },
    };

    mockUserRepo.findById.mockResolvedValue(null);

    await expect(sendNotification.execute(sendNotificationRequest)).rejects.toThrow(
      `User with id ${userID} not found`,
    );

    mockUserRepo.findById.calledWith(userID);
  });

  it('should throw exception when there is a failure sending notification for an existing user', async () => {
    const userID = faker.datatype.uuid();

    const emailRequest = {
      email: faker.internet.email(),
      subject: faker.lorem.word(5),
      message: faker.lorem.words(),
      attachments: [
        {
          filename: faker.lorem.word(),
          content: faker.image.dataUri(),
          type: faker.lorem.word(),
        },
      ],
    };

    const smsRequestRequest = {
      message: faker.lorem.words(),
    };

    const pushRequest = {
      title: faker.lorem.word(),
      message: faker.lorem.word(),
    };

    const sendNotificationRequest: SendNotificationRequest = {
      notificationType: 'alert',
      userId: userID,
      channels: {
        email: emailRequest,
        sms: smsRequestRequest,
        push: pushRequest,
      },
    };

    const mockUser = createMockUser({ id: userID });
    mockUserRepo.findById.mockResolvedValue(mockUser);

    const error = new Error(`Failed to send notification`);
    mockNotificationSvc.sendNotification.mockRejectedValue(error);

    await expect(sendNotification.execute(sendNotificationRequest)).rejects.toThrow(error);

    mockUserRepo.findById.calledWith(userID);
  });

  it('should not throw exceptions when there is a success sending out a notification to an existing user', async () => {
    const userID = faker.datatype.uuid();

    const emailRequest = {
      email: faker.internet.email(),
      subject: faker.lorem.word(5),
      message: faker.lorem.words(),
      attachments: [
        {
          filename: faker.lorem.word(),
          content: faker.image.dataUri(),
          type: faker.lorem.word(),
        },
      ],
    };

    const smsRequestRequest = {
      message: faker.lorem.words(),
    };

    const pushRequest = {
      title: faker.lorem.word(),
      message: faker.lorem.word(),
    };

    const sendNotificationRequest: SendNotificationRequest = {
      notificationType: 'alert',
      userId: userID,
      channels: {
        email: emailRequest,
        sms: smsRequestRequest,
        push: pushRequest,
      },
    };

    const mockUser = createMockUser({ id: userID });
    mockUserRepo.findById.mockResolvedValue(mockUser);

    mockNotificationSvc.sendNotification.mockResolvedValue();

    const expectedResponse = {
      status: true,
      message: `Successfully sent out notification to ${userID}`,
    };

    await expect(sendNotification.execute(sendNotificationRequest)).resolves.toEqual(
      expectedResponse,
    );

    mockUserRepo.findById.calledWith(userID);
  });
});

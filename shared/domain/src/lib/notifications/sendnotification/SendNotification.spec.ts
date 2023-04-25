// TODO: SendNotification tests
// import { faker } from '@faker-js/faker';
// import { createMockUser, createMockUserPrefs } from '@testUtils';
// import { mock, MockProxy } from 'jest-mock-extended';
// import { UserRepository, GetUserPrefs } from '@domain';
// import logger from '@logger';
// import { SendNotification } from '../../notifications/sendnotification';

describe('SendNotification', () => {
  it('', () => {
    expect(true).toBe(true);
  });

  // let mockNotificationSvc: MockProxy<NotificationSvc>;
  // let mockUserRepo: MockProxy<UserRepository>;
  // let mockGetPrefs: MockProxy<GetUserPrefs>;
  // let sendNotification: SendNotification;
  // beforeAll(() => {
  //   mockNotificationSvc = mock<NotificationSvc>();
  //   mockUserRepo = mock<UserRepository>();
  //   mockGetPrefs = mock<GetUserPrefs>();
  //   sendNotification = new SendNotification(mockNotificationSvc, mockUserRepo, mockGetPrefs);
  //   // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  //   // @ts-ignore
  //   // eslint-disable-next-line @typescript-eslint/no-empty-function
  //   jest.spyOn(logger, 'error').mockImplementation((): void => {});
  // });
  // it('should throw exception when user does not exist', async () => {
  //   const userID = faker.datatype.uuid();
  //   const emailRequest = {
  //     email: faker.internet.email(),
  //     subject: faker.lorem.word(5),
  //     message: faker.lorem.words(),
  //     attachments: [
  //       {
  //         filename: faker.lorem.word(),
  //         content: faker.image.dataUri(),
  //         type: faker.lorem.word(),
  //       },
  //     ],
  //   };
  //   const smsRequestRequest = {
  //     message: faker.lorem.words(),
  //   };
  //   const pushRequest = {
  //     title: faker.lorem.word(),
  //     message: faker.lorem.word(),
  //   };
  //   const sendNotificationRequest: SendNotificationRequest = {
  //     notificationType: 'alert',
  //     userId: userID,
  //     channels: {
  //       email: emailRequest,
  //       sms: smsRequestRequest,
  //       push: pushRequest,
  //     },
  //   };
  //   mockUserRepo.findById.mockResolvedValue(null);
  //   await expect(sendNotification.execute(sendNotificationRequest)).rejects.toThrowError();
  //   mockUserRepo.findById.calledWith(userID);
  // });
  // it('should throw exception when there is a failure sending notification for an existing user', async () => {
  //   const userID = faker.datatype.uuid();
  //   const emailRequest = {
  //     email: faker.internet.email(),
  //     subject: faker.lorem.word(5),
  //     message: faker.lorem.words(),
  //     attachments: [
  //       {
  //         filename: faker.lorem.word(),
  //         content: faker.image.dataUri(),
  //         type: faker.lorem.word(),
  //       },
  //     ],
  //   };
  //   const smsRequestRequest = {
  //     message: faker.lorem.words(),
  //   };
  //   const pushRequest = {
  //     title: faker.lorem.word(),
  //     message: faker.lorem.word(),
  //   };
  //   const sendNotificationRequest: SendNotificationRequest = {
  //     notificationType: 'alert',
  //     userId: userID,
  //     channels: {
  //       email: emailRequest,
  //       sms: smsRequestRequest,
  //       push: pushRequest,
  //     },
  //   };
  //   const mockUser = createMockUser({ id: userID });
  //   mockUserRepo.findById.mockResolvedValue(mockUser);
  //   const error = new Error(`Failed to send notification`);
  //   mockNotificationSvc.sendNotification.mockRejectedValue(error);
  //   await expect(sendNotification.execute(sendNotificationRequest)).rejects.toThrowError();
  //   mockUserRepo.findById.calledWith(userID);
  // });
  // it('should not throw exceptions when there is a success sending out a notification to an existing user', async () => {
  //   const userID = faker.datatype.uuid();
  //   const emailRequest = {
  //     email: faker.internet.email(),
  //     subject: faker.lorem.word(5),
  //     message: faker.lorem.words(),
  //     attachments: [
  //       {
  //         filename: faker.lorem.word(),
  //         content: faker.image.dataUri(),
  //         type: faker.lorem.word(),
  //       },
  //     ],
  //   };
  //   const smsRequestRequest = {
  //     message: faker.lorem.words(),
  //   };
  //   const pushRequest = {
  //     title: faker.lorem.word(),
  //     message: faker.lorem.word(),
  //   };
  //   const sendNotificationRequest: SendNotificationRequest = {
  //     notificationType: 'alert',
  //     userId: userID,
  //     channels: {
  //       email: emailRequest,
  //       sms: smsRequestRequest,
  //       push: pushRequest,
  //     },
  //   };
  //   const mockUser = createMockUser({ id: userID });
  //   const mockUserPrefs = createMockUserPrefs({ id: userID });
  //   mockUserRepo.findById.mockResolvedValue(mockUser);
  //   mockGetPrefs.execute.mockResolvedValue(mockUserPrefs);
  //   mockNotificationSvc.sendNotification.mockResolvedValue();
  //   const expectedResponse = {
  //     status: true,
  //     message: `Successfully sent out notification to ${userID}`,
  //   };
  //   await expect(sendNotification.execute(sendNotificationRequest)).resolves.toEqual(
  //     expectedResponse,
  //   );
  //   mockUserRepo.findById.calledWith(userID);
  // });
});

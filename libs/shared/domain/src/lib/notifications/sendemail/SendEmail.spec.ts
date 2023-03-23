import { UniqueEntityId } from '@entities';
import { faker } from '@faker-js/faker';
import { createMockUser } from '@testUtils';
import { mock, MockProxy } from 'jest-mock-extended';
import logger from '@logger';
import SendEmail from './SendEmail';
import { ProducerSvc } from '@core';
import { GetUserById } from '../../users';
import SendEmailRequest from './SendEmail.request';

describe('SendEmail', () => {
  const mockEmailQueueSvc: MockProxy<ProducerSvc> = mock<ProducerSvc>();
  const mockGetUserById: MockProxy<GetUserById> = mock<GetUserById>();
  const sendEmail = new SendEmail(mockEmailQueueSvc, mockGetUserById);

  beforeEach(() => {
    jest.resetAllMocks();
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    // eslint-disable-next-line @typescript-eslint/no-empty-function
    jest.spyOn(logger, 'error').mockImplementation((): void => {});
  });

  it('should throw exception when there is an error sending out email', async () => {
    const userId = faker.datatype.uuid();
    const subject = faker.lorem.word(5);
    const message = faker.lorem.words();
    const attachment = {
      filename: faker.lorem.word(),
      content: faker.image.dataUri(),
      type: faker.lorem.word(),
    };

    const sendEmailRequest = new SendEmailRequest({
      userId,
      subject,
      message,
      attachments: [attachment],
    });

    const mockUser = createMockUser({ id: userId });
    mockGetUserById.execute.mockResolvedValue(mockUser);

    const { emails, fullName } = mockUser;
    const primaryEmail = emails.find((email) => email.isPrimary);

    if (!primaryEmail) {
      throw new Error('Expected primary email to be available');
    }

    const email = primaryEmail.value;

    const error = new Error('Failed to send out email');
    mockEmailQueueSvc.publish.mockRejectedValue(error);

    await expect(sendEmail.execute(sendEmailRequest)).rejects.toThrow();

    const notificationId = new UniqueEntityId();

    const expectedEmailNotification = {
      id: notificationId.toValue(),
      userId: userId,
      email,
      name: fullName,
      subject,
      message,
      attachments: [attachment],
      publishedAt: new Date(),
    };

    mockEmailQueueSvc.publish.calledWith(expectedEmailNotification);
  });

  it('should return success response when there is success sending out email', async () => {
    const userId = faker.datatype.uuid();
    const subject = faker.lorem.word(5);
    const message = faker.lorem.words();
    const attachment = {
      filename: faker.lorem.word(),
      content: faker.image.dataUri(),
      type: faker.lorem.word(),
    };

    const sendEmailRequest = new SendEmailRequest({
      userId,
      subject,
      message,
      attachments: [attachment],
    });

    const mockUser = createMockUser({ id: userId });
    mockGetUserById.execute.mockResolvedValue(mockUser);

    const { emails, fullName } = mockUser;
    const primaryEmail = emails.find((email) => email.isPrimary);

    if (!primaryEmail) {
      throw new Error('Expected primary email to be available');
    }

    const email = primaryEmail.value;

    mockEmailQueueSvc.publish.mockResolvedValue(null);

    const response = {
      status: true,
      message: `Successfully sent out email to ${email}`,
    };

    await expect(sendEmail.execute(sendEmailRequest)).resolves.toEqual(response);

    const notificationId = new UniqueEntityId();

    const expectedEmailNotification = {
      id: notificationId.toValue(),
      userId: userId,
      email,
      name: fullName,
      subject,
      message,
      attachments: [attachment],
      publishedAt: new Date(),
    };

    mockEmailQueueSvc.publish.calledWith(expectedEmailNotification);
  });
});

// import QueueSvc from '@core/adapters/QueueSvc';
import { UniqueEntityId } from '@entities';
import { faker } from '@faker-js/faker';
import { createMockUser } from '@testUtils/data/mockUser';
import { mock, MockProxy } from 'jest-mock-extended';
import logger from '@logger';
import SendEmail from './SendEmail';
import { QueueSvc } from '@core';
import { GetUserById } from '../../users';

describe('SendEmail', () => {
  const mockEmailQueueSvc: MockProxy<QueueSvc> = mock<QueueSvc>();
  const mockGetUserById: MockProxy<GetUserById> = mock<GetUserById>();
  const sendEmail = new SendEmail(mockEmailQueueSvc, mockGetUserById);

  beforeEach(() => {
    // eslint-disable-next-line @typescript-eslint/no-empty-function, @typescript-eslint/ban-ts-comment
    // @ts-ignore
    // eslint-disable-next-line @typescript-eslint/no-empty-function
    jest.spyOn(logger, 'error').mockImplementation(() => {});
    jest.resetAllMocks();
  });

  describe('should throw exception when there are validation issues', () => {
    it('with subject', async () => {
      const userId = faker.datatype.uuid();
      const subject = '';
      const message = faker.lorem.words();
      const attachment = {
        filename: faker.lorem.word(),
        content: faker.image.dataUri(),
        type: faker.lorem.word(),
      };

      const sendEmailRequest: SendEmailRequest = {
        userId,
        subject,
        message,
        attachments: [attachment],
      };

      const mockUser = createMockUser({ id: userId });
      mockGetUserById.execute.mockResolvedValue(mockUser);

      await expect(sendEmail.execute(sendEmailRequest)).rejects.toThrow();
    });

    it('with message', async () => {
      const userId = faker.datatype.uuid();
      const subject = faker.lorem.word(5);
      const message = '';
      const attachment = {
        filename: faker.lorem.word(),
        content: faker.image.dataUri(),
        type: faker.lorem.word(),
      };

      const sendEmailRequest: SendEmailRequest = {
        userId,
        subject,
        message,
        attachments: [attachment],
      };

      const mockUser = createMockUser({ id: userId });
      mockGetUserById.execute.mockResolvedValue(mockUser);

      await expect(sendEmail.execute(sendEmailRequest)).rejects.toThrow();
    });

    describe('with attachments', () => {
      const userId = faker.datatype.uuid();
      const mockUser = createMockUser({ id: userId });
      mockGetUserById.execute.mockResolvedValue(mockUser);

      it('when filename is invalid', async () => {
        const subject = faker.lorem.word(5);
        const message = faker.lorem.words();
        const attachment = {
          filename: '',
          content: faker.image.dataUri(),
          type: faker.lorem.word(),
        };

        const sendEmailRequest: SendEmailRequest = {
          userId,
          subject,
          message,
          attachments: [attachment],
        };

        await expect(sendEmail.execute(sendEmailRequest)).rejects.toThrow();
      });

      it('when content is invalid', async () => {
        const subject = faker.lorem.word(5);
        const message = faker.lorem.words();
        const attachment = {
          filename: faker.lorem.word(),
          content: '',
          type: faker.lorem.word(),
        };

        const sendEmailRequest: SendEmailRequest = {
          userId,
          subject,
          message,
          attachments: [attachment],
        };

        await expect(sendEmail.execute(sendEmailRequest)).rejects.toThrow();
      });

      it('when type is invalid', async () => {
        const subject = faker.lorem.word(5);
        const message = faker.lorem.words();
        const attachment = {
          filename: faker.lorem.word(),
          content: faker.image.dataUri(),
          type: '',
        };

        const sendEmailRequest: SendEmailRequest = {
          userId,
          subject,
          message,
          attachments: [attachment],
        };

        await expect(sendEmail.execute(sendEmailRequest)).rejects.toThrow();
      });
    });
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

    const sendEmailRequest: SendEmailRequest = {
      userId,
      subject,
      message,
      attachments: [attachment],
    };

    const mockUser = createMockUser({ id: userId });
    mockGetUserById.execute.mockResolvedValue(mockUser);

    const { emails, fullName } = mockUser;
    const primaryEmail = emails.find((email) => email.isPrimary);

    if (!primaryEmail) {
      throw new Error('Expected primary email to be available');
    }

    const email = primaryEmail.value;

    const error = new Error('Failed to send out email');
    mockEmailQueueSvc.send.mockRejectedValue(error);

    await expect(sendEmail.execute(sendEmailRequest)).rejects.toThrow();

    const notificationId = new UniqueEntityId();

    const expectedEmailNotification: EmailNotificationMessage = {
      id: notificationId.toValue(),
      userId: userId,
      email,
      name: fullName,
      subject,
      message,
      attachments: [attachment],
      publishedAt: new Date(),
    };

    mockEmailQueueSvc.send.calledWith(expectedEmailNotification);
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

    const sendEmailRequest: SendEmailRequest = {
      userId,
      subject,
      message,
      attachments: [attachment],
    };

    const mockUser = createMockUser({ id: userId });
    mockGetUserById.execute.mockResolvedValue(mockUser);

    const { emails, fullName } = mockUser;
    const primaryEmail = emails.find((email) => email.isPrimary);

    if (!primaryEmail) {
      throw new Error('Expected primary email to be available');
    }

    const email = primaryEmail.value;

    mockEmailQueueSvc.send.mockResolvedValue(null);

    const response = {
      status: true,
      message: `Successfully sent out email to ${email}`,
    };

    await expect(sendEmail.execute(sendEmailRequest)).resolves.toEqual(response);

    const notificationId = new UniqueEntityId();

    const expectedEmailNotification: EmailNotificationMessage = {
      id: notificationId.toValue(),
      userId: userId,
      email,
      name: fullName,
      subject,
      message,
      attachments: [attachment],
      publishedAt: new Date(),
    };

    mockEmailQueueSvc.send.calledWith(expectedEmailNotification);
  });
});

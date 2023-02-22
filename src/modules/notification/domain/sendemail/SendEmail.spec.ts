import QueueSvc from '@core/adapters/QueueSvc';
import UniqueEntityId from '@core/domain/entities/UniqueEntityId';
import { faker } from '@faker-js/faker';
import { GetUserById } from '@modules/users/domain';
import { createMockUser } from '@testUtils/data/mockUser';
import { mock, MockProxy } from 'jest-mock-extended';
import SendEmail from './SendEmail';

describe('SendEmail', () => {
  let mockEmailQueueSvc: MockProxy<QueueSvc>;
  let mockGetUserById: MockProxy<GetUserById>;

  let sendEmail: SendEmail;

  beforeAll(() => {
    mockEmailQueueSvc = mock<QueueSvc>();
    mockGetUserById = mock<GetUserById>();
    sendEmail = new SendEmail(mockEmailQueueSvc, mockGetUserById);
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

      const errorMessage = `Email subject ${subject} must be greater than 2 chars and less than 100.`;
      await expect(sendEmail.execute(sendEmailRequest)).rejects.toThrow(errorMessage);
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

      const errorMessage = `Email message ${message} must be greater than 2 chars.`;
      await expect(sendEmail.execute(sendEmailRequest)).rejects.toThrow(errorMessage);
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

        const errorMessage = `Email Attachment file name ${attachment.filename} is not valid`;
        await expect(sendEmail.execute(sendEmailRequest)).rejects.toThrow(errorMessage);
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

        const errorMessage = `Email Attachment content ${attachment.content} is not valid`;
        await expect(sendEmail.execute(sendEmailRequest)).rejects.toThrow(errorMessage);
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

        const errorMessage = `Email Attachment type ${attachment.type} is not valid`;
        await expect(sendEmail.execute(sendEmailRequest)).rejects.toThrow(errorMessage);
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

    await expect(sendEmail.execute(sendEmailRequest)).rejects.toThrow(error);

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

    const error = new Error('Failed to send out email');
    mockEmailQueueSvc.send.mockRejectedValue(error);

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

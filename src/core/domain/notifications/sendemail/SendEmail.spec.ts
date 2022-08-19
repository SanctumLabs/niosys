import { faker } from '@faker-js/faker';
import { mock, MockProxy } from 'jest-mock-extended';
import EmailSvc from './EmailSvc';
import SendEmail from './SendEmail';
import { SendEmailRequest } from './SendEmail.types';

describe('SendEmail', () => {
  let mockEmailSvc: MockProxy<EmailSvc>;
  let sendEmail: SendEmail;

  beforeAll(() => {
    mockEmailSvc = mock<EmailSvc>();
    sendEmail = new SendEmail(mockEmailSvc);
  });

  describe('should throw exception when there is validation issues', () => {
    it('with email', async () => {
      const email = '';
      const subject = faker.lorem.word(5);
      const message = faker.lorem.words();
      const attachment = {
        filename: faker.lorem.word(),
        content: faker.image.dataUri(),
        type: faker.lorem.word(),
      };

      const sendEmailRequest: SendEmailRequest = {
        email,
        subject,
        message,
        attachments: [attachment],
      };

      const errorMessage = `Email address ${email} is not valid`;
      await expect(sendEmail.execute(sendEmailRequest)).rejects.toThrow(errorMessage);
    });

    it('with subject', async () => {
      const email = faker.internet.email();
      const subject = '';
      const message = faker.lorem.words();
      const attachment = {
        filename: faker.lorem.word(),
        content: faker.image.dataUri(),
        type: faker.lorem.word(),
      };

      const sendEmailRequest: SendEmailRequest = {
        email,
        subject,
        message,
        attachments: [attachment],
      };

      const errorMessage = `Email subject ${subject} must be greater than 2 chars and less than 100.`;
      await expect(sendEmail.execute(sendEmailRequest)).rejects.toThrow(errorMessage);
    });

    it('with message', async () => {
      const email = faker.internet.email();
      const subject = faker.lorem.word(5);
      const message = '';
      const attachment = {
        filename: faker.lorem.word(),
        content: faker.image.dataUri(),
        type: faker.lorem.word(),
      };

      const sendEmailRequest: SendEmailRequest = {
        email,
        subject,
        message,
        attachments: [attachment],
      };

      const errorMessage = `Email message ${message} must be greater than 2 chars.`;
      await expect(sendEmail.execute(sendEmailRequest)).rejects.toThrow(errorMessage);
    });

    describe('with attachments', () => {
      it('when filename is invalid', async () => {
        const email = faker.internet.email();
        const subject = faker.lorem.word(5);
        const message = faker.lorem.words();
        const attachment = {
          filename: '',
          content: faker.image.dataUri(),
          type: faker.lorem.word(),
        };

        const sendEmailRequest: SendEmailRequest = {
          email,
          subject,
          message,
          attachments: [attachment],
        };

        const errorMessage = `Email Attachment file name ${attachment.filename} is not valid`;
        await expect(sendEmail.execute(sendEmailRequest)).rejects.toThrow(errorMessage);
      });

      it('when content is invalid', async () => {
        const email = faker.internet.email();
        const subject = faker.lorem.word(5);
        const message = faker.lorem.words();
        const attachment = {
          filename: faker.lorem.word(),
          content: '',
          type: faker.lorem.word(),
        };

        const sendEmailRequest: SendEmailRequest = {
          email,
          subject,
          message,
          attachments: [attachment],
        };

        const errorMessage = `Email Attachment content ${attachment.content} is not valid`;
        await expect(sendEmail.execute(sendEmailRequest)).rejects.toThrow(errorMessage);
      });

      it('when type is invalid', async () => {
        const email = faker.internet.email();
        const subject = faker.lorem.word(5);
        const message = faker.lorem.words();
        const attachment = {
          filename: faker.lorem.word(),
          content: faker.image.dataUri(),
          type: '',
        };

        const sendEmailRequest: SendEmailRequest = {
          email,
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
    const email = faker.internet.email();
    const subject = faker.lorem.word(5);
    const message = faker.lorem.words();
    const attachment = {
      filename: faker.lorem.word(),
      content: faker.image.dataUri(),
      type: faker.lorem.word(),
    };

    const sendEmailRequest: SendEmailRequest = {
      email,
      subject,
      message,
      attachments: [attachment],
    };

    const error = new Error('Failed to send out email');
    mockEmailSvc.sendEmail.mockRejectedValue(error);

    await expect(sendEmail.execute(sendEmailRequest)).rejects.toThrow(error);

    mockEmailSvc.sendEmail.calledWith({
      email,
      subject,
      message,
      attachments: [attachment],
    });
  });

  it('should return success response when there is success sending out email', async () => {
    const email = faker.internet.email();
    const subject = faker.lorem.word(5);
    const message = faker.lorem.words();
    const attachment = {
      filename: faker.lorem.word(),
      content: faker.image.dataUri(),
      type: faker.lorem.word(),
    };

    const sendEmailRequest: SendEmailRequest = {
      email,
      subject,
      message,
      attachments: [attachment],
    };

    mockEmailSvc.sendEmail.mockResolvedValue();

    const response = {
      status: true,
      message: `Successfully sent out email to ${email}`,
    };

    await expect(sendEmail.execute(sendEmailRequest)).resolves.toEqual(response);

    mockEmailSvc.sendEmail.calledWith({
      email,
      subject,
      message,
      attachments: [attachment],
    });
  });
});

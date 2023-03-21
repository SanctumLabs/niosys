import { faker } from '@faker-js/faker';
import SendEmailRequest from './SendEmail.request';

describe('SendEmailRequest', () => {
  it('should not throw exception when all fields are valid', async () => {
    const userId = faker.datatype.uuid();
    const subject = faker.lorem.word(5);
    const message = faker.lorem.words();
    const attachment = {
      filename: faker.lorem.word(),
      content: faker.image.dataUri(),
      type: faker.lorem.word(),
    };

    expect(() => {
      new SendEmailRequest({
        userId,
        subject,
        message,
        attachments: [attachment],
      });
    }).not.toThrow();
  });

  it('should throw exception when there are validation issues with subject', () => {
    const userId = faker.datatype.uuid();
    const subject = '';
    const message = faker.lorem.words();
    const attachment = {
      filename: faker.lorem.word(),
      content: faker.image.dataUri(),
      type: faker.lorem.word(),
    };

    expect(() => {
      new SendEmailRequest({
        userId,
        subject,
        message,
        attachments: [attachment],
      });
    }).toThrow();
  });

  it('should throw exception when there are validation issues with message', async () => {
    const userId = faker.datatype.uuid();
    const subject = faker.lorem.word(5);
    const message = '';
    const attachment = {
      filename: faker.lorem.word(),
      content: faker.image.dataUri(),
      type: faker.lorem.word(),
    };

    expect(() => {
      new SendEmailRequest({
        userId,
        subject,
        message,
        attachments: [attachment],
      });
    }).toThrow();
  });

  describe('should throw exception when there are validation issues with attachments', () => {
    const userId = faker.datatype.uuid();

    it('when filename is invalid', async () => {
      const subject = faker.lorem.word(5);
      const message = faker.lorem.words();
      const attachment = {
        filename: '',
        content: faker.image.dataUri(),
        type: faker.lorem.word(),
      };

      expect(() => {
        new SendEmailRequest({
          userId,
          subject,
          message,
          attachments: [attachment],
        });
      }).rejects.toThrow();
    });

    it('should throw exception when there are validation issues when content is invalid', () => {
      const subject = faker.lorem.word(5);
      const message = faker.lorem.words();
      const attachment = {
        filename: faker.lorem.word(),
        content: '',
        type: faker.lorem.word(),
      };

      expect(() => {
        new SendEmailRequest({
          userId,
          subject,
          message,
          attachments: [attachment],
        });
      }).toThrow();
    });

    it('should throw exception when there are validation issues when type is invalid', () => {
      const subject = faker.lorem.word(5);
      const message = faker.lorem.words();
      const attachment = {
        filename: faker.lorem.word(),
        content: faker.image.dataUri(),
        type: '',
      };

      expect(() => {
        new SendEmailRequest({
          userId,
          subject,
          message,
          attachments: [attachment],
        });
      }).toThrow();
    });
  });
});

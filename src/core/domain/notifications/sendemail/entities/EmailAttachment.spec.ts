import { faker } from '@faker-js/faker';
import EmailAttachment from './EmailAttachment';

describe('EmailAttachment', () => {
  it('should return error for invalid filename', () => {
    const props = {
      filename: '',
      content: faker.image.dataUri(),
      type: faker.datatype.string(),
    };

    const attachment = EmailAttachment.create(props);
    expect(attachment.isFailure).toBeTruthy();
    expect(attachment.isSuccess).toBeFalsy();
    expect(attachment.errorValue()).toBeDefined();
  });

  it('should return error for invalid content', () => {
    const props = {
      filename: faker.lorem.word(),
      content: '',
      type: faker.datatype.string(),
    };

    const attachment = EmailAttachment.create(props);
    expect(attachment.isFailure).toBeTruthy();
    expect(attachment.isSuccess).toBeFalsy();
    expect(attachment.errorValue()).toBeDefined();
  });

  it('should return error for invalid type', () => {
    const props = {
      filename: faker.lorem.word(),
      content: faker.image.dataUri(),
      type: '',
    };

    const attachment = EmailAttachment.create(props);
    expect(attachment.isFailure).toBeTruthy();
    expect(attachment.isSuccess).toBeFalsy();
    expect(attachment.errorValue()).toBeDefined();
  });

  it('should return value for valid props', () => {
    const props = {
      filename: faker.lorem.word(),
      content: faker.image.dataUri(),
      type: faker.datatype.string(),
    };

    const attachment = EmailAttachment.create(props);
    expect(attachment.isFailure).toBeFalsy();
    expect(attachment.isSuccess).toBeTruthy();
    expect(attachment.errorValue()).toBeUndefined();

    const attachmentValue = attachment.getValue();
    expect(attachmentValue).toBeDefined();

    if (!attachmentValue) {
      throw Error('Should not throw Error for Email Attachment as values are valid');
    }

    const { content, filename, type } = attachmentValue;

    expect(content).toEqual(props.content);
    expect(filename).toEqual(props.filename);
    expect(type).toEqual(props.type);
  });
});

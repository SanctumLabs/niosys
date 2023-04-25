import { faker } from '@faker-js/faker';
import EmailAttachment from './EmailAttachment';

describe('EmailAttachment', () => {
  it('should return error for invalid filename', () => {
    const props = {
      filename: '',
      content: faker.image.dataUri(),
      type: faker.datatype.string(),
    };

    expect(() => EmailAttachment.create(props)).toThrowError();
  });

  it('should return error for invalid content', () => {
    const props = {
      filename: faker.lorem.word(),
      content: '',
      type: faker.datatype.string(),
    };

    expect(() => EmailAttachment.create(props)).toThrowError();
  });

  it('should return error for invalid type', () => {
    const props = {
      filename: faker.lorem.word(),
      content: faker.image.dataUri(),
      type: '',
    };

    expect(() => EmailAttachment.create(props)).toThrowError();
  });

  it('should return value for valid props', () => {
    const props = {
      filename: faker.lorem.word(),
      content: faker.image.dataUri(),
      type: faker.datatype.string(),
    };

    const attachment = EmailAttachment.create(props);
    expect(attachment.filename).toEqual(props.filename);
    expect(attachment.content).toEqual(props.content);
    expect(attachment.type).toEqual(props.type);
  });
});

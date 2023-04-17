import { faker } from '@faker-js/faker';
import EmailMessage from './EmailMessage';

describe('EmailMessage', () => {
  it('should return error for invalid message', () => {
    const message = '';

    expect(() => EmailMessage.create(message)).toThrowError();
  });

  it('should return value for valid message', () => {
    const message = faker.lorem.words();

    const emailMessage = EmailMessage.create(message);
    expect(emailMessage).toBeDefined();
    expect(emailMessage.value).toEqual(message);
  });
});

import { faker } from '@faker-js/faker';
import EmailMessage from './EmailMessage';

describe('EmailMessage', () => {
  it('should return error for invalid message', () => {
    const message = '';

    const emailMessage = EmailMessage.create(message);
    expect(emailMessage.isFailure).toBeTruthy();
    expect(emailMessage.isSuccess).toBeFalsy();
    expect(emailMessage.errorValue()).toBeDefined();
  });

  it('should return value for valid message', () => {
    const message = faker.lorem.words();

    const emailMessage = EmailMessage.create(message);
    expect(emailMessage.isFailure).toBeFalsy();
    expect(emailMessage.isSuccess).toBeTruthy();
    expect(emailMessage.errorValue()).toBeUndefined();

    const emailMessageValue = emailMessage.getValue();
    expect(emailMessageValue).toBeDefined();

    if (!emailMessageValue) {
      throw Error('Should not throw Error for Email Message as value is valid');
    }

    const { value } = emailMessageValue;

    expect(value).toEqual(message);
  });
});

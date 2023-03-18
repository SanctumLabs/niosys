import { faker } from '@faker-js/faker';
import SmsMessage from './SmsMessage';

describe('SmsMessage', () => {
  it('should return error for invalid message', () => {
    const message = '';

    const smsMessage = SmsMessage.create(message);

    expect(smsMessage.errorValue()).toBeDefined();
    expect(smsMessage.isFailure).toEqual(true);
    expect(smsMessage.isSuccess).toEqual(false);
  });

  it('should return success for valid message', () => {
    const message = faker.lorem.words(10);

    const smsMessage = SmsMessage.create(message);

    expect(smsMessage.errorValue()).toBeUndefined();
    expect(smsMessage.isFailure).toEqual(false);
    expect(smsMessage.isSuccess).toEqual(true);
  });
});

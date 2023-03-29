import { faker } from '@faker-js/faker';
import SmsMessage from './SmsMessage';

describe('SmsMessage', () => {
  it('should return error for invalid message', () => {
    const message = '';
    expect(() => SmsMessage.create(message)).toThrowError();
  });

  it('should return success for valid message', () => {
    const message = faker.lorem.words(10);

    const smsMessage = SmsMessage.create(message);

    expect(smsMessage.value).toEqual(message);
  });
});

import { faker } from '@faker-js/faker';
import SmsParticipant from './SmsParticipant';

describe('SmsParticipant', () => {
  it('should return error for invalid phone number', () => {
    const phoneNumber = '';
    expect(() => SmsParticipant.create(phoneNumber)).toThrowError();
  });

  it('should return success for valid phone number', () => {
    const phoneNumber = faker.phone.number('+48 91 ### ## ##');

    const smsParticipant = SmsParticipant.create(phoneNumber);

    expect(smsParticipant.number).toEqual(phoneNumber);
  });
});

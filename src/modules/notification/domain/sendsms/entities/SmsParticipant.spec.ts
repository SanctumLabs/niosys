import { faker } from '@faker-js/faker';
import SmsParticipant from './SmsParticipant';

describe('SmsParticipant', () => {
  it('should return error for invalid phone number', () => {
    const phoneNumber = '';

    const smsParticipant = SmsParticipant.create(phoneNumber);

    expect(smsParticipant.errorValue()).toBeDefined();
    expect(smsParticipant.isFailure).toEqual(true);
    expect(smsParticipant.isSuccess).toEqual(false);
  });

  it('should return success for valid phone number', () => {
    const phoneNumber = faker.phone.number('+48 91 ### ## ##');

    const smsParticipant = SmsParticipant.create(phoneNumber);

    expect(smsParticipant.errorValue()).toBeUndefined();
    expect(smsParticipant.isFailure).toEqual(false);
    expect(smsParticipant.isSuccess).toEqual(true);
  });
});

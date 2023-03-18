import { faker } from '@faker-js/faker';
import Sms from './Sms.entity';
import SmsMessage from './SmsMessage';
import SmsParticipant from './SmsParticipant';

describe('Sms', () => {
  it('should not be possible to create an sms with invalid message value', () => {
    const phoneNumber = faker.phone.number('+48 91 ### ## ##');
    const message = '';

    const smsMessage = SmsMessage.create(message);

    expect(smsMessage.errorValue()).toBeDefined();
    expect(smsMessage.isFailure).toEqual(true);
    expect(smsMessage.isSuccess).toEqual(false);

    const smsParticipant = SmsParticipant.create(phoneNumber);

    expect(smsParticipant.errorValue()).toBeUndefined();
    expect(smsParticipant.isFailure).toEqual(false);
    expect(smsParticipant.isSuccess).toEqual(true);

    expect(() => {
      smsMessage.getValue();
    }).toThrow();
  });

  it('should not be possible to create an sms with invalid phone value', () => {
    const phoneNumber = '';
    const message = faker.lorem.words();

    const smsMessage = SmsMessage.create(message);

    expect(smsMessage.errorValue()).toBeUndefined();
    expect(smsMessage.isFailure).toEqual(false);
    expect(smsMessage.isSuccess).toEqual(true);

    const smsParticipant = SmsParticipant.create(phoneNumber);

    expect(smsParticipant.errorValue()).toBeDefined();
    expect(smsParticipant.isFailure).toEqual(true);
    expect(smsParticipant.isSuccess).toEqual(false);

    expect(() => {
      smsParticipant.getValue();
    }).toThrow();
  });

  it('should create a valid sms entity', () => {
    const phoneNumber = faker.phone.number('+48 91 ### ## ##');
    const message = faker.lorem.words();

    const smsMessage = SmsMessage.create(message);

    expect(smsMessage.errorValue()).toBeUndefined();
    expect(smsMessage.isFailure).toEqual(false);
    expect(smsMessage.isSuccess).toEqual(true);

    const smsParticipant = SmsParticipant.create(phoneNumber);

    expect(smsParticipant.errorValue()).toBeUndefined();
    expect(smsParticipant.isFailure).toEqual(false);
    expect(smsParticipant.isSuccess).toEqual(true);

    const smsParticipantValue = smsParticipant.getValue();
    const smsMessageValue = smsMessage.getValue();

    if (smsParticipantValue && smsMessageValue) {
      const props = {
        message: smsMessageValue,
        phone: smsParticipantValue,
      };

      const sms = Sms.create(props);

      expect(sms.errorValue()).toBeUndefined();
      expect(sms.isFailure).toEqual(false);
      expect(sms.isSuccess).toEqual(true);
    }
  });
});

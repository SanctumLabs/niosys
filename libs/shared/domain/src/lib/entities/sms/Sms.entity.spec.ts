import { faker } from '@faker-js/faker';
import Sms from './Sms.entity';
import SmsMessage from './SmsMessage';
import SmsParticipant from './SmsParticipant';

describe('Sms', () => {
  it('should not be possible to create an sms with invalid message value', () => {
    const phoneNumber = faker.phone.number('+48 91 ### ## ##');
    const message = '';

    expect(() => SmsMessage.create(message)).toThrowError();

    const smsParticipant = SmsParticipant.create(phoneNumber);

    expect(smsParticipant.number).toEqual(phoneNumber);
  });

  it('should not be possible to create an sms with invalid phone value', () => {
    const phoneNumber = '';
    const message = faker.lorem.words();

    const smsMessage = SmsMessage.create(message);

    expect(smsMessage.value).toEqual(message);

    expect(() => {
      SmsParticipant.create(phoneNumber);
    }).toThrowError();
  });

  it('should create a valid sms entity', () => {
    const recipientPhoneNumber = faker.phone.number('+48 91 ### ## ##');
    const senderPhoneNumber = faker.phone.number('+48 91 ### ## ##');
    const message = faker.lorem.words();

    const smsMessage = SmsMessage.create(message);
    const sender = SmsParticipant.create(senderPhoneNumber);
    const recipient = SmsParticipant.create(recipientPhoneNumber);

    expect(smsMessage.value).toEqual(message);
    expect(sender.number).toEqual(senderPhoneNumber);
    expect(recipient.number).toEqual(recipientPhoneNumber);

    const props = {
      message: smsMessage,
      sender: sender,
      recipients: [recipient],
    };

    const sms = Sms.create(props);

    expect(sms.message).toEqual(message);
    expect(sms.recipients).toEqual([recipientPhoneNumber]);
    expect(sms.sender).toEqual(senderPhoneNumber);
  });
});

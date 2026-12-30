import { faker } from '@faker-js/faker';
import {
  Email,
  EmailMessage,
  EmailParticipant,
  EmailSubject,
  PushNotificationEntity,
  SmsMessage,
  SmsParticipant,
  Sms,
  Notification,
} from '../../entities';

describe('Notification', () => {
  it('should throw for missing sms, email & push types of notifications', () => {
    const notificationProps = {
      userId: faker.datatype.uuid(),
      type: 'ALERT',
      channels: {},
    };

    const expectedError = new Error(
      `Invalid Notification. Empty for sms, email & push. Notification will not be sent. At least 1 type must exist`,
    );
    expect(() => {
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      Notification.create(notificationProps);
    }).toThrow(expectedError);
  });

  it('should throw for a missing userId', () => {
    const notificationProps = {
      userId: undefined,
      type: 'ALERT',
      channels: {},
    };

    expect(() => {
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      Notification.create(notificationProps);
    }).toThrow();
  });

  it('should create notification with all valid values set', () => {
    const userId = faker.datatype.uuid();
    const type = 'ALERT';
    const smsPhone = faker.phone.number('+48 91 ### ## ##');

    const email = Email.create({
      recipient: EmailParticipant.create({
        email: faker.internet.email(),
        name: faker.name.fullName(),
      }),
      subject: EmailSubject.create(faker.lorem.word()),
      message: EmailMessage.create(faker.lorem.words()),
    });

    const sms = Sms.create({
      sender: SmsParticipant.create(smsPhone),
      message: SmsMessage.create(faker.lorem.words(10)),
      recipient: SmsParticipant.create(smsPhone),
    });

    const push = PushNotificationEntity.create({
      token: faker.datatype.uuid(),
      title: faker.lorem.word(),
      message: faker.lorem.words(10),
    });

    const notification = Notification.create({ userId, type, channels: { email, sms, push } });

    expect(notification.nid).toBeDefined();
    expect(notification.userId).toEqual(userId);
    expect(notification.type).toEqual(type);
    expect(notification.email).toEqual(email);
    expect(notification.sms).toEqual(sms);
    expect(notification.push).toEqual(push);
    expect(notification.attempts).toEqual(0);
    expect(notification.createdOn).toBeInstanceOf(Date);

    notification.updateAttempts(3);
    expect(notification.attempts).toEqual(3);
  });
});

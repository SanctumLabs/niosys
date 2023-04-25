import { faker } from '@faker-js/faker';
import { createMockUser } from '@testUtils';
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
    const mockUser = createMockUser({});
    const publishedAt = new Date();
    const notificationProps = {
      user: mockUser,
      channels: {},
      publishedAt,
    };

    const expectedError = new Error(
      `Invalid Notification. Empty for sms, email & push. Notification will not be sent. At least 1 type must exist`,
    );
    expect(() => {
      Notification.create(notificationProps);
    }).toThrow(expectedError);
  });

  it('should create notification with all valid values set', () => {
    const mockUser = createMockUser({});
    const publishedAt = new Date();
    const emailAddress = faker.internet.email();
    const emailRecipientName = faker.name.fullName();
    const emailSub = faker.lorem.word();
    const emailMsg = faker.lorem.words();
    const smsPhone = faker.phone.number('+48 91 ### ## ##');
    const smsMsg = faker.lorem.words(10);
    const pushToken = faker.datatype.uuid();
    const pushTitle = faker.lorem.word();
    const pushMessage = faker.lorem.words(10);

    const emailParticipant = EmailParticipant.create({
      email: emailAddress,
      name: emailRecipientName,
    });

    const emailSubject = EmailSubject.create(emailSub);
    const emailMessage = EmailMessage.create(emailMsg);

    const smsMessage = SmsMessage.create(smsMsg);
    const smsParticipant = SmsParticipant.create(smsPhone);
    const smsSender = SmsParticipant.create(smsPhone);

    const email = Email.create({
      recipient: emailParticipant,
      subject: emailSubject,
      message: emailMessage,
    });

    const sms = Sms.create({
      sender: smsSender,
      message: smsMessage,
      recipients: [smsParticipant],
    });
    const push = PushNotificationEntity.create({
      token: pushToken,
      title: pushTitle,
      message: pushMessage,
    });

    const emailNotification = {
      email,
      status: 'pending',
    };

    const smsNotification = {
      sms,
      status: 'pending',
    };

    const pushNotification = {
      push,
      status: 'pending',
    };

    const channels = {
      email: emailNotification,
      sms: smsNotification,
      push: pushNotification,
    };

    const notificationProps = {
      user: mockUser,
      channels,
      publishedAt,
    };

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    const notification = Notification.create(notificationProps);

    const expectedAttempts = 0;

    expect(notification.id).toBeDefined();
    expect(notification.userId).toEqual(mockUser.id.toValue());
    expect(notification.user).toEqual(mockUser);
    expect(notification.email).toBeDefined();
    expect(notification.email).toEqual(emailNotification);
    expect(notification.sms).toBeDefined();
    expect(notification.sms).toEqual(smsNotification);
    expect(notification.push).toBeDefined();
    expect(notification.push).toEqual(pushNotification);
    expect(notification.attempts).toEqual(expectedAttempts);
    expect(notification.publishedAt).toEqual(publishedAt);

    notification.updateAttempts(3);
    expect(notification.attempts).toEqual(3);
  });
});

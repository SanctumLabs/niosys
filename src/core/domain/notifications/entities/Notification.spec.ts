import { faker } from '@faker-js/faker';
import { createMockUser } from '@testUtils/data/mockUser';
import { EmailMessage, EmailParticipant, EmailSubject } from '../sendemail/entities';
import Email from '../sendemail/entities/Email.entity';
import PushNotificationEntity from '../sendpushnotification/PushNotification.entity';
import { SmsMessage, SmsParticipant } from '../sendsms/entities';
import Sms from '../sendsms/entities/Sms.entity';
import Notification from './Notification.entity';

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

    const emailParticipantValue = emailParticipant.getValue();
    const emailSubjectValue = emailSubject.getValue();
    const emailMessageValue = emailMessage.getValue();

    const smsMessage = SmsMessage.create(smsMsg);
    const smsParticipant = SmsParticipant.create(smsPhone);

    const smsMessageValue = smsMessage.getValue();
    const smsParticipantValue = smsParticipant.getValue();

    if (!emailParticipantValue) {
      throw new Error('Should not throw Error for Email Participant as values are valid');
    }

    if (!emailSubjectValue) {
      throw new Error('Should not throw Error for Email Subject as values are valid');
    }

    if (!emailMessageValue) {
      throw new Error('Should not throw Error for Email Message as values are valid');
    }

    if (!smsMessageValue) {
      throw new Error('Should not throw error for valid sms message');
    }

    if (!smsParticipantValue) {
      throw new Error('Should not throw error for valid sms participant');
    }

    const email = Email.create({
      recipient: emailParticipantValue,
      subject: emailSubjectValue,
      message: emailMessageValue,
    });
    const sms = Sms.create({ message: smsMessageValue, phone: smsParticipantValue });
    const push = PushNotificationEntity.create({
      token: pushToken,
      title: pushTitle,
      message: pushMessage,
    });

    const emailValue = email.getValue();
    const smsValue = sms.getValue();

    if (!emailValue) {
      throw new Error('Should not throw Error for Email as values are valid');
    }

    if (!smsValue) {
      throw new Error('Should not throw Error for sms as values are valid');
    }

    const emailNotification = {
      email: emailValue,
      status: 'pending',
    };

    const smsNotification = {
      sms: smsValue,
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
    expect(notification.status).toEqual('pending');
    expect(notification.publishedAt).toEqual(publishedAt);

    notification.updateStatus('delivered');
    expect(notification.status).toEqual('delivered');

    notification.updateAttempts(3);
    expect(notification.attempts).toEqual(3);
  });
});

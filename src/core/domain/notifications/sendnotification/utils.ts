import { EmailMessage, EmailParticipant, EmailSubject } from '../sendemail/entities';
import Email from '../sendemail/entities/Email.entity';
import { SmsMessage, SmsParticipant } from '../sendsms/entities';
import Sms from '../sendsms/entities/Sms.entity';
import { SendNotificationError } from './exceptions';

export const createEmailFromEmailPref = (
  userId: string,
  emailPref: EmailPreference,
  emailChannel: EmailRequest,
  notificationType: NotificationType,
): Email | undefined => {
  const { email, enabled } = emailPref;
  if (enabled && emailPref.notificationType === notificationType) {
    const recipientOrError = EmailParticipant.create({ email });
    const subjectOrError = EmailSubject.create(emailChannel.subject);
    const messageOrError = EmailMessage.create(emailChannel.message);

    if (recipientOrError.isFailure) {
      const defaultErrorMessage = `encountered error in sending notification to user ${userId}`;
      const err = recipientOrError.errorValue() || defaultErrorMessage;
      throw new SendNotificationError({
        name: 'VALIDATION_ERROR',
        message: err.toString(),
        cause: recipientOrError.errorValue(),
      });
    }

    const recipient = recipientOrError.getValue();
    if (!recipient) {
      throw new SendNotificationError({
        name: 'VALIDATION_ERROR',
        message: 'Could not get recipient value',
        cause: new Error(`Missing recipient value for user ID: ${userId}. RECIPIENT: ${recipient}`),
      });
    }

    if (subjectOrError.isFailure) {
      const defaultErrorMessage = `encountered error in sending notification to user ${userId}`;
      const err = subjectOrError.errorValue() || defaultErrorMessage;
      throw new SendNotificationError({
        name: 'VALIDATION_ERROR',
        message: err.toString(),
        cause: subjectOrError.errorValue(),
      });
    }

    const subject = subjectOrError.getValue();
    if (!subject) {
      throw new SendNotificationError({
        name: 'VALIDATION_ERROR',
        message: 'Could not get subject value',
        cause: new Error(`Missing subject value for user ID: ${userId}. Subject: ${subject}`),
      });
    }

    if (messageOrError.isFailure) {
      const defaultErrorMessage = `encountered error in sending notification to user ${userId}`;
      const err = messageOrError.errorValue() || defaultErrorMessage;
      throw new SendNotificationError({
        name: 'VALIDATION_ERROR',
        message: err.toString(),
        cause: messageOrError.errorValue(),
      });
    }

    const message = messageOrError.getValue();
    if (!message) {
      throw new SendNotificationError({
        name: 'VALIDATION_ERROR',
        message: 'Could not get message value',
        cause: new Error(`Missing message value for user ID: ${userId}. Message: ${message}`),
      });
    }

    const smsOrError = Email.create({
      recipient,
      subject,
      message,
    });
    if (smsOrError.isFailure) {
      const defaultErrorMessage = `encountered error in sending notification to user ${userId}`;
      const err = smsOrError.errorValue() || defaultErrorMessage;
      throw new SendNotificationError({
        name: 'VALIDATION_ERROR',
        message: err.toString(),
        cause: smsOrError.errorValue(),
      });
    }

    const emailEntity = smsOrError.getValue();
    if (!emailEntity) {
      throw new SendNotificationError({
        name: 'VALIDATION_ERROR',
        message: 'Could not get message value',
        cause: new Error(`Missing message value for user ID: ${userId}. Message: ${message}`),
      });
    }
    return emailEntity;
  }
};

export const createSmsFromSmsPref = (
  userId: string,
  smsPref: SmsPreference,
  smsChannel: SmsRequest,
  notificationType: NotificationType,
): Sms | undefined => {
  const { phoneNumber, enabled, notificationType: prefNotificationType } = smsPref;

  if (enabled && prefNotificationType === notificationType) {
    const phoneOrError = SmsParticipant.create(phoneNumber);
    const smsMessageOrError = SmsMessage.create(smsChannel.message);

    if (phoneOrError.isFailure) {
      const defaultErrorMessage = `encountered error in sending sms notification to user ${userId}`;
      const err = phoneOrError.errorValue() || defaultErrorMessage;
      throw new SendNotificationError({
        name: 'VALIDATION_ERROR',
        message: err.toString(),
        cause: phoneOrError.errorValue(),
      });
    }

    const phone = phoneOrError.getValue();
    if (!phone) {
      throw new SendNotificationError({
        name: 'VALIDATION_ERROR',
        message: 'Could not get phone number value',
        cause: new Error(`Missing recipient value for user ID: ${userId}. Recipient: ${phone}`),
      });
    }

    if (smsMessageOrError.isFailure) {
      const defaultErrorMessage = `encountered error in sending notification to user ${userId}`;
      const err = smsMessageOrError.errorValue() || defaultErrorMessage;
      throw new SendNotificationError({
        name: 'VALIDATION_ERROR',
        message: err.toString(),
        cause: smsMessageOrError.errorValue(),
      });
    }

    const message = smsMessageOrError.getValue();
    if (!message) {
      throw new SendNotificationError({
        name: 'VALIDATION_ERROR',
        message: 'Could not get message value',
        cause: new Error(`Missing message value for user ID: ${userId}. Message: ${message}`),
      });
    }

    const smsOrError = Sms.create({
      phone,
      message,
    });
    if (smsOrError.isFailure) {
      const defaultErrorMessage = `encountered error in sending notification to user ${userId}`;
      const err = smsOrError.errorValue() || defaultErrorMessage;
      throw new SendNotificationError({
        name: 'VALIDATION_ERROR',
        message: err.toString(),
        cause: smsOrError.errorValue(),
      });
    }

    const sms = smsOrError.getValue();
    if (!sms) {
      throw new SendNotificationError({
        name: 'VALIDATION_ERROR',
        message: 'Could not get message value',
        cause: new Error(`Missing message value for user ID: ${userId}. Message: ${message}`),
      });
    }
    return sms;
  }
};

export const createPushFromPushPref = (
  userId: string,
  smsPref: SmsPreference,
  smsChannel: SmsRequest,
  notificationType: NotificationType,
): Sms | undefined => {
  const { phoneNumber, enabled, notificationType: prefNotificationType } = smsPref;

  if (enabled && prefNotificationType === notificationType) {
    const phoneOrError = SmsParticipant.create(phoneNumber);
    const smsMessageOrError = SmsMessage.create(smsChannel.message);

    if (phoneOrError.isFailure) {
      const defaultErrorMessage = `encountered error in sending sms notification to user ${userId}`;
      const err = phoneOrError.errorValue() || defaultErrorMessage;
      throw new SendNotificationError({
        name: 'VALIDATION_ERROR',
        message: err.toString(),
        cause: phoneOrError.errorValue(),
      });
    }

    const phone = phoneOrError.getValue();
    if (!phone) {
      throw new SendNotificationError({
        name: 'VALIDATION_ERROR',
        message: 'Could not get phone number value',
        cause: new Error(`Missing recipient value for user ID: ${userId}. Recipient: ${phone}`),
      });
    }

    if (smsMessageOrError.isFailure) {
      const defaultErrorMessage = `encountered error in sending notification to user ${userId}`;
      const err = smsMessageOrError.errorValue() || defaultErrorMessage;
      throw new SendNotificationError({
        name: 'VALIDATION_ERROR',
        message: err.toString(),
        cause: smsMessageOrError.errorValue(),
      });
    }

    const message = smsMessageOrError.getValue();
    if (!message) {
      throw new SendNotificationError({
        name: 'VALIDATION_ERROR',
        message: 'Could not get message value',
        cause: new Error(`Missing message value for user ID: ${userId}. Message: ${message}`),
      });
    }

    const smsOrError = Sms.create({
      phone,
      message,
    });
    if (smsOrError.isFailure) {
      const defaultErrorMessage = `encountered error in sending notification to user ${userId}`;
      const err = smsOrError.errorValue() || defaultErrorMessage;
      throw new SendNotificationError({
        name: 'VALIDATION_ERROR',
        message: err.toString(),
        cause: smsOrError.errorValue(),
      });
    }

    const sms = smsOrError.getValue();
    if (!sms) {
      throw new SendNotificationError({
        name: 'VALIDATION_ERROR',
        message: 'Could not get message value',
        cause: new Error(`Missing message value for user ID: ${userId}. Message: ${message}`),
      });
    }
    return sms;
  }
};

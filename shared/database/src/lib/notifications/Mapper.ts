import { UniqueEntityId } from '@entities';
import NotificationModel from './models/Notification.model';
import {
  Notification,
  Email,
  EmailParticipant,
  EmailSubject,
  EmailMessage,
  EmailAttachment,
  Sms,
  SmsParticipant,
  SmsMessage,
  PushNotificationEntity
} from '@domain';
import { EmailNotificationModel, PushNotificationModel, SmsNotificationModel } from './models';

export const mapFromModelToEntity = (model: NotificationModel): Notification => {
  const { id, type, uid, email, sms, push, attempts, createdOn, updatedOn } = model;

  const emailNotification = mapFromEmailModelToEntity(email)
  const smsNotification = sms ? mapFromSmsModelToEntity(sms) : undefined;
  const pushNotification = push ?  mapFromPushModelToEntity(push) : undefined;

  return Notification.create(
    {
      type,
      userId: uid,
      channels: {
        email: emailNotification,
        sms: smsNotification,
        push: pushNotification,
      },
      attempts,
      createdOn,
      updatedOn,
    },
    new UniqueEntityId(id),
  );
};

export const mapFromEmailModelToEntity = (model: EmailNotificationModel): Email => {
  const { id, to, senderName, recipientName, from, subject, message, attachments, createdOn, updatedOn, status } = model;

  const emailAttachments = attachments
    ? attachments.map((attachment) => {
        const { filename, content, type } = attachment;
        return EmailAttachment.create({ filename, content, type });
      })
    : [];

  return Email.create(
    {
      recipient: EmailParticipant.create({ email: to, name: recipientName }),
      sender: from ? EmailParticipant.create({ email: from, name: senderName }) : undefined,
      subject: EmailSubject.create(subject),
      message: EmailMessage.create(message),
      status,
      attachments: emailAttachments,
      createdOn,
      updatedOn,
    },
    new UniqueEntityId(id),
  );
};

export const mapFromSmsModelToEntity = (model: SmsNotificationModel): Sms => {
  const { id, sender, phoneNumber, message, createdOn, updatedOn, status } = model;

  return Sms.create(
    {
      sender: sender ? SmsParticipant.create(sender) : undefined,
      recipient: SmsParticipant.create(phoneNumber),
      message: SmsMessage.create(message),
      status,
      createdOn,
      updatedOn,
    },
    new UniqueEntityId(id),
  );
};

export const mapFromPushModelToEntity = (model: PushNotificationModel): PushNotificationEntity => {
  const { id, deviceToken, title, message, createdOn, updatedOn, status } = model;

  return PushNotificationEntity.create(
    {
      token: deviceToken,
      title,
      message,
      status,
      createdOn,
      updatedOn,
    },
    new UniqueEntityId(id),
  );
};

export const mapFromEntityToModel = (entity: Notification): NotificationModel => {
  const { id, userId, email, sms, push, attempts, type, createdOn, updatedOn } = entity;

  const emailNotification = mapFromEmailEntityToModel(email);

  const smsNotification = sms ? mapFromSmsEntityToModel(sms) : undefined;

  const pushNotification = push ? mapFromPushEntityToModel(push) : undefined;

  return {
    id: id.toValue(),
    uid: userId,
    type,
    email: emailNotification,
    sms: smsNotification,
    push: pushNotification,
    attempts,
    createdOn: createdOn || new Date(),
    updatedOn: updatedOn || new Date(),
  };
};

export const mapFromEmailEntityToModel = (email: Email): EmailNotificationModel => {
  const {
    id,
    subject,
    message,
    recipientEmail,
    recipientName,
    senderEmail,
    senderName,
    attachments,
    createdOn,
    updatedOn,
    status,
  } = email;

  const emailAttachments = attachments
    ? attachments.map(({ filename, content, type }) => ({
        filename,
        content,
        type,
      }))
    : [];

  return {
    subject,
    message,
    to: recipientEmail,
    recipientName,
    from: senderEmail,
    senderName,
    attachments: emailAttachments,
    id: id,
    status,
    createdOn: createdOn || new Date(),
    updatedOn: updatedOn || new Date(),
  };
};

export const mapFromSmsEntityToModel = (sms: Sms): SmsNotificationModel => {
  const { id, sender, recipient, message, createdOn, updatedOn, status } = sms;

  return {
    id,
    message,
    sender,
    status,
    phoneNumber: recipient,
    createdOn: createdOn || new Date(),
    updatedOn: updatedOn || new Date(),
  };
};

export const mapFromPushEntityToModel = (push: PushNotificationEntity): PushNotificationModel => {
  const { id, token, title, message, createdOn, updatedOn, status } = push;

  return {
    id,
    title,
    message,
    deviceToken: token,
    status,
    createdOn: createdOn || new Date(),
    updatedOn: updatedOn || new Date(),
  };
};

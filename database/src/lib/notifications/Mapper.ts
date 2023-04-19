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
  PushNotificationEntity,
} from '@domain';
import { EmailNotificationModel, PushNotificationModel, SmsNotificationModel } from './models';

export const mapFromModelToEntity = (model: NotificationModel): Notification => {
  const { id, type, uid, email, sms, push, attempts, createdOn, updatedOn } = model;

  const emailNotification = {
    email: mapFromEmailModelToEntity(email),
    status: email?.status,
  };

  const smsNotification = sms
    ? { sms: mapFromSmsModelToEntity(sms), status: sms?.status }
    : undefined;

  const pushNotification = push
    ? {
        push: mapFromPushModelToEntity(push),
        status: push.status,
      }
    : undefined;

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
  const { id, to, subject, message, attachments, createdOn, updatedOn, status } = model;

  const emailAttachments = attachments
    ? attachments.map((attachment) => {
        const { filename, content, type } = attachment;
        return EmailAttachment.create({ filename, content, type });
      })
    : [];

  return Email.create(
    {
      recipient: EmailParticipant.create({ email: to }),
      subject: EmailSubject.create(subject),
      message: EmailMessage.create(message),
      attachments: emailAttachments,
      createdOn: createdOn,
      updatedOn: updatedOn,
    },
    new UniqueEntityId(id),
  );
};

export const mapFromSmsModelToEntity = (model: SmsNotificationModel): Sms => {
  const { id, sender, phoneNumber, message, createdOn, updatedOn } = model;

  return Sms.create(
    {
      sender: SmsParticipant.create(sender),
      recipient: SmsParticipant.create(phoneNumber),
      message: SmsMessage.create(message),
      createdOn: createdOn,
      updatedOn: updatedOn,
    },
    new UniqueEntityId(id),
  );
};

export const mapFromPushModelToEntity = (model: PushNotificationModel): PushNotificationEntity => {
  const { id, deviceToken, title, message, createdOn, updatedOn } = model;

  return PushNotificationEntity.create(
    {
      token: deviceToken,
      title,
      message,
      createdOn: createdOn,
      updatedOn: updatedOn,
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

export const mapFromEmailEntityToModel = (entity: {
  email: Email;
  status: 'pending' | 'delivered' | 'failed' | 'received';
}): EmailNotificationModel => {
  const {
    email: {
      id,
      subject,
      message,
      recipientEmail,
      recipientName,
      senderEmail,
      senderName,
      attachments,
    },
    status,
  } = entity;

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
    createdOn: new Date(),
    updatedOn: new Date(),
  };
};

export const mapFromSmsEntityToModel = (entity: {
  sms: Sms;
  status: 'pending' | 'delivered' | 'failed' | 'received';
}): SmsNotificationModel => {
  const {
    sms: { id, sender, recipient, message },
    status,
  } = entity;

  return {
    id,
    message,
    sender,
    status,
    phoneNumber: recipient,
    createdOn: new Date(),
    updatedOn: new Date(),
  };
};

export const mapFromPushEntityToModel = (entity: {
  push: PushNotificationEntity;
  status: 'pending' | 'delivered' | 'failed' | 'received';
}): PushNotificationModel => {
  const {
    push: { id, token, title, message },
    status,
  } = entity;

  return {
    id,
    title,
    message,
    deviceToken: token,
    status,
    createdOn: new Date(),
    updatedOn: new Date(),
  };
};

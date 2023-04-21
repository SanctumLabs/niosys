import { faker } from '@faker-js/faker';
import { NotificationModel } from '../../notifications';
import {
  EmailNotificationModel,
  PushNotificationModel,
  SmsNotificationModel,
} from '../../notifications/models';
import { ObjectId } from 'mongodb';
import { DeliveryStatus } from '@domain';

export const createMockEmailNotificationModel = ({
  id = faker.datatype.uuid(),
  subject = faker.word.noun(),
  message = faker.lorem.paragraph(),
  to = faker.internet.email(),
  recipientName = faker.name.fullName(),
  from = faker.internet.email(),
  senderName = faker.name.fullName(),
  createdOn = new Date(),
  updatedOn = new Date(),
  attachments = [
    {
      filename: faker.system.fileName(),
      content: faker.image.dataUri(),
      type: faker.system.mimeType(),
    },
  ],
  status = faker.helpers.arrayElement<DeliveryStatus>([
    DeliveryStatus.DELIVERED,
    DeliveryStatus.FAILED,
    DeliveryStatus.PENDING,
    DeliveryStatus.RECEIVED,
    DeliveryStatus.UNKNOWN,
  ]),
}: {
  id?: string;
  subject?: string;
  message?: string;
  to?: string;
  recipientName?: string;
  from?: string;
  senderName?: string;
  createdOn?: Date;
  updatedOn?: Date;
  attachments?: {
    filename: string;
    content: string;
    type: string;
  }[];
  status?: DeliveryStatus;
}): EmailNotificationModel => {
  return {
    id,
    to,
    recipientName,
    from,
    senderName,
    subject,
    message,
    attachments,
    status,
    createdOn,
    updatedOn,
  };
};

export const createMockSmsNotificationModel = ({
  id = faker.datatype.uuid(),
  createdOn = new Date(),
  updatedOn = new Date(),
  message = faker.lorem.sentence(),
  sender = faker.phone.number('+48 91 ### ## ##'),
  phoneNumber = faker.phone.number('+48 91 ### ## ##'),
  status = faker.helpers.arrayElement<DeliveryStatus>([
    DeliveryStatus.DELIVERED,
    DeliveryStatus.FAILED,
    DeliveryStatus.PENDING,
    DeliveryStatus.RECEIVED,
    DeliveryStatus.UNKNOWN,
  ]),
}: {
  id?: string;
  createdOn?: Date;
  updatedOn?: Date;
  message?: string;
  sender?: string;
  phoneNumber?: string;
  status?: DeliveryStatus;
}): SmsNotificationModel => {
  return {
    id,
    createdOn,
    updatedOn,
    message,
    sender,
    phoneNumber,
    status,
  };
};

export const createMockPushNotificationModel = ({
  id = faker.datatype.uuid(),
  title = faker.word.noun(),
  message = faker.lorem.sentence(),
  deviceToken = faker.datatype.uuid(),
  status = faker.helpers.arrayElement<DeliveryStatus>([
    DeliveryStatus.DELIVERED,
    DeliveryStatus.FAILED,
    DeliveryStatus.PENDING,
    DeliveryStatus.RECEIVED,
    DeliveryStatus.UNKNOWN,
  ]),
  createdOn = new Date(),
  updatedOn = new Date(),
}: {
  id?: string;
  title?: string;
  message?: string;
  deviceToken?: string;
  status?: DeliveryStatus;
  createdOn?: Date;
  updatedOn?: Date;
}): PushNotificationModel => {
  return {
    id,
    title,
    message,
    deviceToken,
    status,
    createdOn,
    updatedOn,
  };
};

export const createMockNotificationModel = ({
  createdOn = new Date(),
  updatedOn = new Date(),
  id = faker.datatype.uuid(),
  uid = faker.datatype.uuid(),
  type = faker.word.noun(),
  attempts = faker.datatype.number(),
  email = createMockEmailNotificationModel({}),
  sms = createMockSmsNotificationModel({}),
  push = createMockPushNotificationModel({}),
}: {
  id?: string;
  uid?: string;
  email?: EmailNotificationModel;
  sms?: SmsNotificationModel;
  push?: PushNotificationModel;
  attempts?: number;
  type?: string;
  createdOn?: Date;
  updatedOn?: Date;
}): NotificationModel => {
  const objectId = new ObjectId();

  return {
    _id: objectId,
    id,
    uid,
    createdOn,
    updatedOn,
    email,
    sms,
    push,
    attempts,
    type,
  };
};

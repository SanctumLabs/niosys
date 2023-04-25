import { faker } from '@faker-js/faker';
import { UniqueEntityId } from '@entities';
import { Email, Notification, PushNotificationEntity, Sms } from '@domain';
import { createMockEmail } from './mockEmail';
import { createMockSms } from './mockSms';
import { createMockPushNotification } from './mockPushNotification';

export const createMockNotification = ({
  id = faker.datatype.uuid(),
  userId = faker.datatype.uuid(),
  type = faker.word.noun(),
  attempts = faker.datatype.number(),
  channels = {
    email: createMockEmail({}),
    sms: createMockSms({}),
    push: createMockPushNotification({}),
  },
  createdOn = new Date(),
  updatedOn = new Date(),
}: {
  id?: string;
  userId?: string | undefined;
  type?: string | undefined;
  channels?: {
    email: Email;
    sms?: Sms;
    push?: PushNotificationEntity;
  };
  attempts?: number;
  createdOn?: Date;
  updatedOn?: Date;
}): Notification => {
  const notificationId = new UniqueEntityId(id);

  return Notification.create(
    {
      userId,
      type,
      channels,
      attempts,
      createdOn,
      updatedOn,
    },
    notificationId,
  );
};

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
    email: {
      email: createMockEmail({}),
      status: faker.helpers.arrayElement(['pending', 'delivered', 'failed', 'received']),
    },
    sms: {
      sms: createMockSms({}),
      status: faker.helpers.arrayElement(['pending', 'delivered', 'failed', 'received']),
    },
    push: {
      push: createMockPushNotification({}),
      status: faker.helpers.arrayElement(['pending', 'delivered', 'failed', 'received']),
    },
  },
  createdOn = new Date(),
  updatedOn = new Date(),
}: {
  id?: string;
  userId?: string | undefined;
  type?: string | undefined;
  channels?: {
    email: {
      email: Email;
      status: 'pending' | 'delivered' | 'failed' | 'received';
    };
    sms?: {
      sms: Sms;
      status: 'pending' | 'delivered' | 'failed' | 'received';
    };
    push?: {
      push: PushNotificationEntity;
      status: 'pending' | 'delivered' | 'failed' | 'received';
    };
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

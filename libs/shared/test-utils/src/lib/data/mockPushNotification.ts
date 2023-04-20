import { faker } from '@faker-js/faker';
import { PushNotificationEntity } from '@domain';
import { UniqueEntityId } from '@entities';

export const createMockPushNotification = ({
  id = faker.datatype.uuid(),
  token = faker.datatype.uuid(),
  title = faker.word.noun(),
  message = faker.lorem.sentence(),
  createdOn = new Date(),
  updatedOn = new Date(),
}: {
  id?: string;
  title?: string;
  token?: string;
  message?: string;
  createdOn?: Date;
  updatedOn?: Date;
}): PushNotificationEntity => {
  const pnId = new UniqueEntityId(id);

  return PushNotificationEntity.create(
    {
      token,
      title,
      message,
      createdOn,
      updatedOn,
    },
    pnId,
  );
};

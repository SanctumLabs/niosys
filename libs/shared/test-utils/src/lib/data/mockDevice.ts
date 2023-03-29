import { faker } from '@faker-js/faker';
import { UserDevice } from '@domain';
import { UniqueEntityId } from '@entities';

export const createMockDevice = ({
  id = faker.datatype.uuid(),
  token = faker.datatype.uuid(),
  type = 'mobile/android',
  lastLoggedInAt = new Date(),
  userId = faker.datatype.uuid(),
  createdOn = new Date(),
  updatedOn = new Date(),
}: {
  id?: string;
  token?: string;
  type?: string;
  lastLoggedInAt?: Date;
  userId?: string;
  createdOn?: Date;
  updatedOn?: Date;
}): UserDevice => {
  const device = UserDevice.create(
    {
      token,
      type,
      lastLoggedInAt,
      userId,
      createdOn,
      updatedOn,
    },
    new UniqueEntityId(id),
  );

  return device;
};

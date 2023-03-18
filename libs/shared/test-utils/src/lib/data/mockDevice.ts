import { UserDevice } from '@modules/devices/domain/entities';
import UniqueEntityId from '@core/domain/entities/UniqueEntityId';
import { faker } from '@faker-js/faker';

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
  const deviceOrError = UserDevice.create(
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

  const device = deviceOrError.getValue();

  if (!device) {
    throw new Error('Failed to create mock user device');
  }

  return device;
};

import Mapper from '@core/adapters/Mapper';
import { UserDevice } from '@modules/devices/domain/entities';
import UniqueEntityId from '@core/domain/entities/UniqueEntityId';
import logger from '@logger';
import { DeviceModel } from './Device.model';

export default class DeviceMapper implements Mapper<DeviceModel, UserDevice> {
  map(entity: DeviceModel): UserDevice {
    const { deviceId, token, type, user, lastLoggedInAt, createdOn, updatedOn } = entity;

    const deviceOrError = UserDevice.create(
      {
        userId: user.uid,
        token,
        type,
        lastLoggedInAt,
        createdOn,
        updatedOn,
      },
      new UniqueEntityId(deviceId),
    );

    deviceOrError.isFailure
      ? logger.error(`Failed to map device entity to domain`, deviceOrError.error)
      : '';
    if (deviceOrError.isSuccess) {
      return deviceOrError.getValue()!;
    }
    throw new Error('Failed to map device entity');
  }

  public static toDomain(entity: DeviceModel): UserDevice {
    const { deviceId, token, type, user, lastLoggedInAt, createdOn, updatedOn } = entity;

    const deviceOrError = UserDevice.create(
      {
        userId: user.uid,
        token,
        type,
        lastLoggedInAt,
        createdOn,
        updatedOn,
      },
      new UniqueEntityId(deviceId),
    );

    deviceOrError.isFailure
      ? logger.error(`Failed to map device entity to domain`, deviceOrError.error)
      : '';
    if (deviceOrError.isSuccess) {
      return deviceOrError.getValue()!;
    }
    throw new Error('Failed to map device entity');
  }
}

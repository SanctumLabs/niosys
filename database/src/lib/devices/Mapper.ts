import { UserDevice } from '@domain';
import { UniqueEntityId } from '@entities';
import logger from '@logger';
import DeviceModel from './Device.model';

export const mapDeviceModelToUserDevice = (model: DeviceModel): UserDevice => {
  const { deviceId, token, type, user, lastLoggedInAt, createdOn, updatedOn } = model;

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

  if (deviceOrError.isSuccess) {
    const device =  deviceOrError.getValue();

    if (device) {
      return device
    }

    logger.error(`Failed to map device model to UserDevice`, deviceOrError.errorValue())
    throw new Error('Failed to map device entity');
  }

  logger.error(`Failed to map device model to UserDevice`, deviceOrError.errorValue())

  throw new Error('Failed to map device entity');  
}

import { UserDevice } from '@domain';
import { UniqueEntityId } from '@entities';
import DeviceModel from './Device.model';

export const mapDeviceModelToUserDevice = (model: DeviceModel, userId?: string): UserDevice => {
  const { deviceId, token, type, user, lastLoggedInAt, createdOn, updatedOn } = model;

  const userIdentifier = user ? user.uid : userId;
  const device = UserDevice.create(
    {
      userId: userIdentifier!,
      token,
      type,
      lastLoggedInAt,
      createdOn,
      updatedOn,
    },
    new UniqueEntityId(deviceId),
  );
  return device
}

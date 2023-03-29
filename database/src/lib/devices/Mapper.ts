import { UserDevice } from '@domain';
import { UniqueEntityId } from '@entities';
import DeviceModel from './Device.model';

export const mapDeviceModelToUserDevice = (model: DeviceModel): UserDevice => {
  const { deviceId, token, type, user, lastLoggedInAt, createdOn, updatedOn } = model;

  const device = UserDevice.create(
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
  return device
}

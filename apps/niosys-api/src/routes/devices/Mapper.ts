import { Mapper } from '@core';
import { UserDevice } from '@domain';

export default class DeviceMapper implements Mapper<UserDevice, DeviceResponseDto> {
  map(entity: UserDevice): DeviceResponseDto {
    const { id, token, type, userId } = entity;

    return {
      id,
      token,
      type,
      userId,
    };
  }

  public static toDto(entity: UserDevice): DeviceResponseDto {
    const { id, token, type, userId } = entity;

    return {
      id,
      token,
      type,
      userId,
    };
  }
}

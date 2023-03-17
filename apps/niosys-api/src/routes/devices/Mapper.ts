import Mapper from '@core/adapters/Mapper';
import { UserDevice } from '@modules/devices/domain/entities';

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

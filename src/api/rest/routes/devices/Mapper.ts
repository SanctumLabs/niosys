import Mapper from '@core/adapters/Mapper';
import { UserDevice } from '@core/domain/devices/entities';
import { DeviceResponseDto } from './Device.dto';

export default class DeviceMapper implements Mapper<UserDevice> {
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

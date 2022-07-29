import Mapper from '@core/adapters/Mapper';
import { User } from '@core/domain/users/entities';
import { UserResponseDto } from './User.dto';

export default class UserMapper implements Mapper<User, UserResponseDto> {
  map(entity: User): UserResponseDto {
    const devices = entity.devices.map(
      ({ id, token, type, lastLoggedInAt, createdOn, updatedOn }) => ({
        id,
        token,
        type,
        lastLoggedInAt,
        createdOn,
        updatedOn,
      }),
    );

    return {
      id: entity.uid,
      firstName: entity.firstName.value,
      middleName: entity.middleName?.value,
      lastName: entity.lastName.value,
      email: entity.email.value,
      phoneNumber: entity.phoneNumber?.value,
      createdOn: entity.createdOn,
      updatedOn: entity.updatedOn,
      devices,
    };
  }

  public static toDto(entity: User): UserResponseDto {
    const devices = entity.devices.map(
      ({ id, token, type, lastLoggedInAt, createdOn, updatedOn }) => ({
        id,
        token,
        type,
        lastLoggedInAt,
        createdOn,
        updatedOn,
      }),
    );

    return {
      id: entity.uid,
      firstName: entity.firstName.value,
      middleName: entity.middleName?.value,
      lastName: entity.lastName.value,
      email: entity.email.value,
      phoneNumber: entity.phoneNumber?.value,
      createdOn: entity.createdOn,
      updatedOn: entity.updatedOn,
      devices,
    };
  }
}

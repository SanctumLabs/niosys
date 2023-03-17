import Mapper from '@core/adapters/Mapper';
import { User } from '@modules/users/domain/entities';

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
      emails: entity.emails.map(({ value }) => value),
      phoneNumbers: entity.phoneNumbers?.map((phone) => phone.value),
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
      emails: entity.emails.map(({ value }) => value),
      phoneNumbers: entity.phoneNumbers?.map((phone) => phone.value),
      createdOn: entity.createdOn,
      updatedOn: entity.updatedOn,
      devices,
    };
  }
}

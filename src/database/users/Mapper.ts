import Mapper from '@core/adapters/Mapper';
import { UserEmail, UserPhone } from '@core/domain/entities';
import { User } from 'modules/users/domain/entities';
import Name from '@core/entities/Name';
import UniqueEntityId from '@core/entities/UniqueEntityId';
import DeviceMapper from '@database/devices/Mapper';
import logger from '@logger';
import { UserModel } from './User.model';

export default class UserMapper implements Mapper<UserModel, User> {
  map(entity: UserModel): User {
    const {
      uid,
      firstname,
      middlename,
      lastname,
      email,
      phoneNumber,
      createdOn,
      updatedOn,
      devices: deviceEntities,
    } = entity;

    const devices = deviceEntities.map((device) => DeviceMapper.toDomain(device));

    const userOrError = User.create(
      {
        name: {
          firstName: Name.create(firstname).getValue()!,
          middleName: middlename ? Name.create(middlename).getValue() : undefined,
          lastName: Name.create(lastname).getValue()!,
        },
        email: UserEmail.create(email).getValue()!,
        phoneNumber: phoneNumber ? UserPhone.create(phoneNumber).getValue() : undefined,
        createdOn,
        updatedOn,
        devices,
      },
      new UniqueEntityId(uid),
    );

    userOrError.isFailure
      ? logger.error(`Failed to map user entity to domain`, userOrError.error)
      : '';
    if (userOrError.isSuccess) {
      return userOrError.getValue()!;
    }
    throw new Error('Failed to map user entity to user');
  }

  public static toDomain(entity: UserModel): User {
    const {
      uid,
      firstname,
      middlename,
      lastname,
      email,
      phoneNumber,
      createdOn,
      updatedOn,
      devices: deviceEntities,
    } = entity;

    const devices = deviceEntities.map((device) =>
      DeviceMapper.toDomain({ ...device, user: entity }),
    );

    const userOrError = User.create(
      {
        name: {
          firstName: Name.create(firstname).getValue()!,
          middleName: middlename ? Name.create(middlename).getValue() : undefined,
          lastName: Name.create(lastname).getValue()!,
        },
        email: UserEmail.create(email).getValue()!,
        phoneNumber: phoneNumber ? UserPhone.create(phoneNumber).getValue() : undefined,
        createdOn,
        updatedOn,
        devices,
      },
      new UniqueEntityId(uid),
    );

    userOrError.isFailure
      ? logger.error(`Failed to map user entity to domain`, userOrError.error)
      : '';
    if (userOrError.isSuccess) {
      return userOrError.getValue()!;
    }
    throw new Error('Failed to map user entity to user');
  }
}

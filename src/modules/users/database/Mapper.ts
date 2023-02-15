import Mapper from '@core/adapters/Mapper';
import { UserEmail, UserPhone } from '@core/domain/entities';
import { User } from 'modules/users/domain/entities';
import Name from '@core/domain/entities/Name';
import UniqueEntityId from '@core/domain/entities/UniqueEntityId';
import logger from '@logger';
import { UserModel } from './User.model';
import DeviceMapper from 'modules/devices/database/Mapper';

export default class UserMapper implements Mapper<UserModel, User> {
  map(entity: UserModel): User {
    const {
      uid,
      firstName,
      middleName,
      lastName,
      emails,
      phones,
      createdOn,
      updatedOn,
      devices: deviceEntities,
    } = entity;

    const devices = deviceEntities.map((device) => DeviceMapper.toDomain(device));

    const userOrError = User.create(
      {
        name: {
          firstName: Name.create(firstName).getValue()!,
          middleName: middleName ? Name.create(middleName).getValue() : undefined,
          lastName: Name.create(lastName).getValue()!,
        },
        emails: emails.map((email) => UserEmail.create(email.address).getValue()!),
        phoneNumbers: phones.map((phone) => UserPhone.create(phone.number).getValue()!),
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
      firstName,
      middleName,
      lastName,
      emails,
      phones,
      createdOn,
      updatedOn,
      devices: deviceEntities,
    } = entity;

    const devices = deviceEntities.map((device) => DeviceMapper.toDomain(device));

    const userOrError = User.create(
      {
        name: {
          firstName: Name.create(firstName).getValue()!,
          middleName: middleName ? Name.create(middleName).getValue() : undefined,
          lastName: Name.create(lastName).getValue()!,
        },
        emails: emails.map((email) => UserEmail.create(email.address).getValue()!),
        phoneNumbers: phones.map((phone) => UserPhone.create(phone.number).getValue()!),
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

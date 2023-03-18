import { User, UserEmail, UserPhone } from '@domain';
import { Name, UniqueEntityId } from '@entities';
import logger from '@logger';
import { UserModel } from './User.model';

import { Mapper } from '@core';
import DeviceMapper from '../devices/Mapper';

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
          firstName: Name.create(firstName),
          middleName: middleName ? Name.create(middleName) : undefined,
          lastName: Name.create(lastName),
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
          firstName: Name.create(firstName),
          middleName: middleName ? Name.create(middleName) : undefined,
          lastName: Name.create(lastName),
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

import { User, UserEmail, UserPhone } from '@domain';
import { Name, UniqueEntityId } from '@entities';
import logger from '@logger';
import { UserModel } from './User.model';
import { Mapper } from '@core';
import DeviceMapper from '../devices/Mapper';
import { EmailModel } from './Email.model';
import { PhoneModel } from './Phone.model';
import { DeviceModel } from '../devices/Device.model';

export const mapToUserModel = (user: User): UserModel => {
  const { id, firstName, middleName, lastName, emails, phoneNumbers, devices } = user;

  const userEntity = new UserModel();
  userEntity.uid = id.toValue();
  userEntity.firstName = firstName.value;
  userEntity.middleName = middleName ? middleName.value : undefined;
  userEntity.lastName = lastName.value;

  userEntity.emails = emails.map(({ value, isPrimary }) => {
    const emailEntity = new EmailModel();
    emailEntity.address = value;
    emailEntity.isPrimary = isPrimary;
    emailEntity.user = userEntity;
    return emailEntity;
  });

  const phoneEntities = phoneNumbers
    ? phoneNumbers?.map(({ isPrimary, value }) => {
        const phoneEntity = new PhoneModel();
        phoneEntity.isPrimary = isPrimary;
        phoneEntity.number = value;
        phoneEntity.user = userEntity;
        return phoneEntity;
      })
    : [];
  userEntity.phones = phoneEntities;

  userEntity.devices = devices.map(({ id, token, type }) => {
    const deviceEntity = new DeviceModel();
    deviceEntity.deviceId = id;
    deviceEntity.token = token;
    deviceEntity.type = type;
    deviceEntity.user = userEntity;
    deviceEntity.lastLoggedInAt = new Date();
    return deviceEntity;
  });

  return userEntity
}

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

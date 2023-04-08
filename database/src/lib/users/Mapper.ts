import { User, UserEmail, UserPhone } from '@domain';
import { Name, UniqueEntityId } from '@entities';
import UserModel from './User.model';
import { mapDeviceModelToUserDevice } from '../devices/Mapper';
import EmailModel from './Email.model';
import PhoneModel from './Phone.model';
import DeviceModel from '../devices/Device.model';
import UserPreferenceModel from '../preferences/UserPreference.model';

export const mapFromUserToUserModel = (user: User): UserModel => {
  const { id, firstName, middleName, lastName, emails, phoneNumbers, devices, preferences } = user;

  const userEntity = new UserModel();
  userEntity.uid = id.toValue();
  userEntity.firstName = firstName;
  userEntity.middleName = middleName;
  userEntity.lastName = lastName;
  
  const userPreferences = new UserPreferenceModel();
  // userPreferences.channel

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

export const mapFromUserModelToUser = (entity: UserModel): User => {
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

  const devices = deviceEntities.map((device) => mapDeviceModelToUserDevice(device, uid));

  return User.create(
    {
      name: {
        firstName: Name.create(firstName),
        middleName: middleName ? Name.create(middleName) : undefined,
        lastName: Name.create(lastName),
      },
      emails: emails.map(({ address, isPrimary }) => UserEmail.create(address, isPrimary)),
      phoneNumbers: phones.map(({ number, isPrimary }) => UserPhone.create(number, isPrimary)),
      createdOn,
      updatedOn,
      devices,
    },
    new UniqueEntityId(uid),
  );
}

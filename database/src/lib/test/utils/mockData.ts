import { faker } from '@faker-js/faker';
import DeviceModel from '../../devices/Device.model';
import EmailModel from '../../users/Email.model';
import PhoneModel from '../../users/Phone.model';
import UserModel from '../../users/User.model';

export const createMockUserDatabaseEntity = ({
  createdOn = new Date(),
  updatedOn = new Date(),
  id = parseInt(faker.random.numeric()),
  uid = faker.datatype.uuid(),
  firstName = faker.name.firstName(),
  middleName = faker.name.middleName(),
  lastName = faker.name.lastName(),
  emails = [
    {
      id: parseInt(faker.random.numeric()),
      address: faker.internet.email(),
      isPrimary: faker.datatype.boolean(),
      createdOn: new Date(),
      updatedOn: new Date(),
    },
  ],
  phoneNumbers = [faker.phone.number('+48 91 ### ## ##')],
  devices = [
    {
      id: parseInt(faker.random.numeric()),
      deviceId: faker.datatype.uuid(),
      token: faker.datatype.uuid(),
      type: 'mobile/android',
      lastLoggedInAt: new Date(),
      createdOn: new Date(),
      updatedOn: new Date(),
    },
  ],
  phones = [
    {
      id: parseInt(faker.random.numeric()),
      number: faker.phone.number('+48 91 ### ## ##'),
      isPrimary: faker.datatype.boolean(),
      createdOn: new Date(),
      updatedOn: new Date(),
    },
  ],
}: {
  id?: number;
  createdOn?: Date;
  updatedOn?: Date;
  uid?: string;
  firstName?: string | undefined;
  middleName?: string | undefined;
  lastName?: string | undefined;
  emails?:
    | {
        id?: number;
        address?: string;
        isPrimary?: boolean;
        createdOn?: Date;
        updatedOn?: Date;
      }[]
    | [];
  phoneNumbers?: string[] | undefined;
  devices?:
    | {
        id?: number;
        deviceId?: string;
        token?: string;
        type?: string;
        lastLoggedInAt?: Date;
        createdOn?: Date;
        updatedOn?: Date;
      }[]
    | [];
  phones?:
    | {
        id?: number;
        number?: string;
        isPrimary?: boolean;
        createdOn?: Date;
        updatedOn?: Date;
      }[]
    | [];
}): UserModel => {
  const userModel = new UserModel();

  userModel.id = id;
  userModel.createdOn = createdOn;
  userModel.updatedOn = updatedOn;
  userModel.uid = uid;
  userModel.firstName = firstName;
  userModel.middleName = middleName ? middleName : undefined;
  userModel.lastName = lastName;

  const deviceEntities = devices.map((device) =>
    createMockDeviceDatabaseEntity({ ...device, user: userModel }),
  );
  const emailModels = emails.map((email) =>
    createMockEmailDatabaseModel({ ...email, user: userModel }),
  );

  const phoneModels = phones.map((phone) =>
    createMockPhoneDatabaseModel({
      ...phone,
      user: userModel,
    }),
  );

  userModel.devices = deviceEntities;
  userModel.emails = emailModels;
  userModel.phones = phoneModels;

  return userModel;
};

export const createMockDeviceDatabaseEntity = ({
  id = parseInt(faker.random.numeric()),
  deviceId = faker.datatype.uuid(),
  token = faker.datatype.uuid(),
  type = 'mobile/android',
  lastLoggedInAt = new Date(),
  createdOn = new Date(),
  updatedOn = new Date(),
  user = new UserModel(),
}: {
  id?: number;
  deviceId?: string;
  token?: string;
  type?: string;
  lastLoggedInAt?: Date;
  createdOn?: Date;
  updatedOn?: Date;
  user?: UserModel;
}): DeviceModel => {
  const deviceModel = new DeviceModel();

  deviceModel.createdOn = createdOn;
  deviceModel.updatedOn = updatedOn;
  deviceModel.id = id;
  deviceModel.deviceId = deviceId;
  deviceModel.token = token;
  deviceModel.type = type;
  deviceModel.lastLoggedInAt = lastLoggedInAt;
  deviceModel.user = user;

  return deviceModel;
};

export const createMockEmailDatabaseModel = ({
  id = parseInt(faker.random.numeric()),
  address = faker.internet.email(),
  isPrimary = faker.datatype.boolean(),
  createdOn = new Date(),
  updatedOn = new Date(),
  user = new UserModel(),
}: {
  id?: number;
  address?: string;
  isPrimary?: boolean;
  createdOn?: Date;
  updatedOn?: Date;
  user?: UserModel;
}): EmailModel => {
  const emailModel = new EmailModel();

  emailModel.createdOn = createdOn;
  emailModel.updatedOn = updatedOn;
  emailModel.id = id;
  emailModel.address = address;
  emailModel.isPrimary = isPrimary;
  emailModel.user = user;

  return emailModel;
};

export const createMockPhoneDatabaseModel = ({
  id = parseInt(faker.random.numeric()),
  number = faker.phone.number('+48 91 ### ## ##'),
  isPrimary = faker.datatype.boolean(),
  createdOn = new Date(),
  updatedOn = new Date(),
  user = new UserModel(),
}: {
  id?: number;
  number?: string;
  isPrimary?: boolean;
  createdOn?: Date;
  updatedOn?: Date;
  user?: UserModel;
}): PhoneModel => {
  const phoneModel = new PhoneModel();

  phoneModel.createdOn = createdOn;
  phoneModel.updatedOn = updatedOn;
  phoneModel.id = id;
  phoneModel.number = number;
  phoneModel.isPrimary = isPrimary;
  phoneModel.user = user;

  return phoneModel;
};

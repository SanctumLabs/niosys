import { faker } from '@faker-js/faker';
import { UserDevice } from '@modules/devices/domain/entities';
import { User, UserEmail, UserPhone } from '@modules/users/domain/entities';
import Name from '@core/domain/entities/Name';
import UniqueEntityId from '@core/domain/entities/UniqueEntityId';

export const createMockUser = ({
  id = faker.datatype.uuid(),
  firstName = faker.name.firstName(),
  middleName = faker.name.middleName(),
  lastName = faker.name.lastName(),
  emails = [faker.internet.email()],
  primaryEmail = faker.internet.email(),
  phoneNumbers = [faker.phone.number('+48 91 ### ## ##')],
  devices = [
    {
      token: faker.datatype.uuid(),
      type: faker.internet.userAgent(),
    },
  ],
}: {
  id?: string;
  firstName?: string | undefined;
  middleName?: string | undefined;
  lastName?: string | undefined;
  emails?: string[] | undefined;
  primaryEmail?: string | undefined;
  phoneNumbers?: string[] | undefined;
  devices?: { token: string; type: string }[] | [];
}): User => {
  const userId = new UniqueEntityId(id);

  const firstNameValue = Name.create(firstName).getValue();
  if (!firstNameValue) {
    throw new Error(`Failed to create Mock User first name ${firstNameValue}`);
  }

  const middleNameValue = Name.create(middleName).getValue();
  if (!middleNameValue) {
    throw new Error(`Failed to create Mock User middle name ${middleNameValue}`);
  }

  const lastNameValue = Name.create(lastName).getValue();
  if (!lastNameValue) {
    throw new Error(`Failed to create Mock User last name ${lastNameValue}`);
  }

  const emailValues = emails.map((email) => {
    const emailValue = UserEmail.create(email).getValue();
    if (!emailValue) {
      throw new Error(`Failed to create Mock User email ${emailValue}`);
    }
    return emailValue;
  });

  const primaryEmailValue = UserEmail.create(primaryEmail, true).getValue();
  if (!primaryEmailValue) {
    throw new Error(`Failed to create Mock User primary email ${primaryEmailValue}`);
  }

  emailValues.push(primaryEmailValue);

  const phoneNumberValues = phoneNumbers.map((phoneNumber) => {
    const phoneNumberValue = UserPhone.create(phoneNumber).getValue();
    if (!phoneNumberValue) {
      throw new Error(`Failed to create Mock User phone number ${phoneNumberValue}`);
    }
    return phoneNumberValue;
  });

  const deviceValues = devices.map(({ type, token }) => {
    const value = UserDevice.create({
      type,
      token,
      lastLoggedInAt: new Date(),
      userId: userId.toValue(),
    }).getValue();

    if (!value) {
      throw new Error('Failed to create mock user device');
    }
    return value;
  });

  const userOrError = User.create(
    {
      name: {
        firstName: firstNameValue,
        middleName: middleNameValue,
        lastName: lastNameValue,
      },
      emails: emailValues,
      phoneNumbers: phoneNumberValues,
      devices: deviceValues,
    },
    userId,
  );

  const user = userOrError.getValue();
  if (!user) {
    throw new Error(`Failed to create mock user ${user}`);
  }

  return user;
};

import { faker } from '@faker-js/faker';
import { UserDevice, User, UserEmail, UserPhone } from '@domain';
import { Name, UniqueEntityId } from '@entities';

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

  const firstNameValue = Name.create(firstName);
  if (!firstNameValue) {
    throw new Error(`Failed to create Mock User first name ${firstNameValue}`);
  }

  const middleNameValue = Name.create(middleName);
  if (!middleNameValue) {
    throw new Error(`Failed to create Mock User middle name ${middleNameValue}`);
  }

  const lastNameValue = Name.create(lastName);
  if (!lastNameValue) {
    throw new Error(`Failed to create Mock User last name ${lastNameValue}`);
  }

  const emailValues = emails.map((email) => {
    return UserEmail.create(email);
  });

  const primaryEmailValue = UserEmail.create(primaryEmail, true);

  emailValues.push(primaryEmailValue);

  const phoneNumberValues = phoneNumbers.map((phoneNumber) => {
    return UserPhone.create(phoneNumber);
  });

  const deviceValues = devices.map(({ type, token }) => {
    return UserDevice.create({
      type,
      token,
      lastLoggedInAt: new Date(),
      userId: userId.toValue(),
    });
  });

  return User.create(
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
};

/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { faker } from '@faker-js/faker';
import { Name } from '@entities';
import User, { UserProps } from './User';
import UserDevice from './UserDevice';
import UserEmail from './UserEmail';
import UserPhone from './UserPhone';

describe('User', () => {
  it('builds the full name without a missing middle name', () => {
    const user = User.create({
      name: { firstName: Name.create('Ada'), lastName: Name.create('Lovelace') },
      emails: [UserEmail.create('ada@example.com', true)],
      phoneNumbers: [],
      devices: [],
    });

    expect(user.fullName).toEqual('Ada Lovelace');
  });

  it('should create user successfully when UserProps has valid data', () => {
    const firstName = faker.name.firstName();
    const middleName = faker.name.middleName();
    const lastName = faker.name.lastName();
    const email = faker.internet.email();
    const phone = '+254700000000';
    const deviceProps = {
      token: faker.datatype.uuid(),
      type: 'android',
      lastLoggedInAt: new Date(),
      userId: faker.datatype.uuid(),
    };

    const device = UserDevice.create(deviceProps);
    const firstNameValue = Name.create(firstName);
    const middleNameValue = Name.create(middleName);
    const lastNameValue = Name.create(lastName);
    const emailValue = UserEmail.create(email);
    const phoneValue = UserPhone.create(phone);

    const props: UserProps = {
      name: {
        firstName: firstNameValue!,
        middleName: middleNameValue,
        lastName: lastNameValue!,
      },
      emails: [emailValue!],
      phoneNumbers: [phoneValue!],
      devices: [device!],
    };

    const user = User.create(props);

    expect(user.emails).toEqual([emailValue]);
    expect(user.phoneNumbers).toEqual([phoneValue]);
    expect(user.devices).toEqual([device]);
    expect(user.firstName).toEqual(firstName);
    expect(user.middleName).toEqual(middleName);
    expect(user.lastName).toEqual(lastName);
  });
});

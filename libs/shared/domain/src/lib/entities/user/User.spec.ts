/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { faker } from '@faker-js/faker';
import { Name } from '@entities';
import User, { UserProps } from './User';
import UserDevice from './UserDevice';
import UserEmail from './UserEmail';
import UserPhone from './UserPhone';

describe('User', () => {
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

    const deviceValue = UserDevice.create(deviceProps).getValue();
    const firstNameValue = Name.create(firstName);
    const middleNameValue = Name.create(middleName);
    const lastNameValue = Name.create(lastName);
    const emailValue = UserEmail.create(email).getValue();
    const phoneValue = UserPhone.create(phone).getValue();

    const props: UserProps = {
      name: {
        firstName: firstNameValue!,
        middleName: middleNameValue,
        lastName: lastNameValue!,
      },
      emails: [emailValue!],
      phoneNumbers: [phoneValue!],
      devices: [deviceValue!],
    };

    const user = User.create(props);

    expect(user.isSuccess).toBeTruthy();
    expect(user.isFailure).toBeFalsy();
  });
});

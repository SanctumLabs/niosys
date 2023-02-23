/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { faker } from '@faker-js/faker';
import Name from '@core/domain/entities/Name';
import User, { UserProps } from './User';
import { UserDevice } from '@modules/devices/domain/entities';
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
    const firstNameValue = Name.create(firstName).getValue();
    const middleNameValue = Name.create(middleName).getValue();
    const lastNameValue = Name.create(lastName).getValue();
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

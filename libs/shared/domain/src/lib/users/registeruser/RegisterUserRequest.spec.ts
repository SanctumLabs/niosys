import { faker } from '@faker-js/faker';
import RegisterUserRequest from './RegisterUserRequest';

describe('RegisterUserRequest', () => {
  it('should throw exception when userId is invalid', () => {
    const userId = '';
    const firstName = faker.name.firstName();
    const middleName = faker.name.middleName();
    const lastName = faker.name.lastName();
    const email = faker.internet.email();
    const deviceToken = faker.datatype.uuid();
    const deviceType = faker.internet.userAgent();

    expect(() => {
      new RegisterUserRequest({
        userId,
        firstName,
        middleName,
        lastName,
        email,
        deviceTokens: [
          {
            token: deviceToken,
            type: deviceType,
          },
        ],
      });
    }).toThrowError();
  });

  it('should throw exception when firstName is invalid', () => {
    const userId = faker.datatype.uuid();
    const firstName = '';
    const middleName = faker.name.middleName();
    const lastName = faker.name.lastName();
    const email = faker.internet.email();
    const deviceToken = faker.datatype.uuid();
    const deviceType = faker.internet.userAgent();

    expect(() => {
      new RegisterUserRequest({
        userId,
        firstName,
        middleName,
        lastName,
        email,
        deviceTokens: [
          {
            token: deviceToken,
            type: deviceType,
          },
        ],
      });
    }).toThrowError();
  });

  it('should throw exception when lastName is invalid', () => {
    const userId = faker.datatype.uuid();
    const firstName = faker.name.firstName();
    const middleName = faker.name.middleName();
    const lastName = '';
    const email = faker.internet.email();
    const deviceToken = faker.datatype.uuid();
    const deviceType = faker.internet.userAgent();

    expect(() => {
      new RegisterUserRequest({
        userId,
        firstName,
        middleName,
        lastName,
        email,
        deviceTokens: [
          {
            token: deviceToken,
            type: deviceType,
          },
        ],
      });
    }).toThrowError();
  });

  it('should throw exception when email is invalid', () => {
    const userId = faker.datatype.uuid();
    const firstName = faker.name.firstName();
    const middleName = faker.name.middleName();
    const lastName = faker.name.lastName();
    const email = '';
    const deviceToken = faker.datatype.uuid();
    const deviceType = faker.internet.userAgent();

    expect(() => {
      new RegisterUserRequest({
        userId,
        firstName,
        middleName,
        lastName,
        email,
        deviceTokens: [
          {
            token: deviceToken,
            type: deviceType,
          },
        ],
      });
    }).toThrowError();
  });

  it('should throw exception when provided phone number is invalid', () => {
    const userId = faker.datatype.uuid();
    const firstName = faker.name.firstName();
    const middleName = faker.name.middleName();
    const lastName = faker.name.lastName();
    const email = faker.internet.email();
    const phoneNumber = 'qzwxcurtiuyujkpkoiuigyuftdres';
    const deviceToken = faker.datatype.uuid();
    const deviceType = faker.internet.userAgent();

    expect(() => {
      new RegisterUserRequest({
        userId,
        firstName,
        middleName,
        lastName,
        email,
        phoneNumber,
        deviceTokens: [
          {
            token: deviceToken,
            type: deviceType,
          },
        ],
      });
    }).toThrowError();
  });

  it('should not throw exception when provided fields are valid', () => {
    const userId = faker.datatype.uuid();
    const firstName = faker.name.firstName();
    const middleName = faker.name.middleName();
    const lastName = faker.name.lastName();
    const email = faker.internet.email();
    const phoneNumber = faker.phone.number('+48 91 ### ## ##');
    const deviceToken = faker.datatype.uuid();
    const deviceType = faker.internet.userAgent();

    expect(() => {
      new RegisterUserRequest({
        userId,
        firstName,
        middleName,
        lastName,
        email,
        phoneNumber,
        deviceTokens: [
          {
            token: deviceToken,
            type: deviceType,
          },
        ],
      });
    }).not.toThrowError();
  });
});

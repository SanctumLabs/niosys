import { faker } from '@faker-js/faker';
import { mock, MockProxy } from 'jest-mock-extended';
import RegisterUser from './RegisterUser';
import UserRepository from '../UserRepository';
import { RegisterUserRequest } from './RegisterUser.types';

describe('RegisterUser', () => {
  let registerUser: RegisterUser;
  let mockUserRepo: MockProxy<UserRepository>;

  beforeAll(() => {
    mockUserRepo = mock<UserRepository>();
    registerUser = new RegisterUser(mockUserRepo);
  });

  describe('should throw error for invalid', () => {
    it('first name', async () => {
      const firstName = '';
      const middleName = faker.name.middleName();
      const lastName = faker.name.lastName();
      const email = faker.internet.email();
      const deviceToken = faker.datatype.uuid();
      const deviceType = faker.internet.userAgent();

      const registerUserRequest: RegisterUserRequest = {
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
      };

      const errorMessage = `Encountered errors in registering user, Name must be greater than 2 chars and less than 100.`;
      await expect(registerUser.execute(registerUserRequest)).rejects.toThrow(errorMessage);
    });

    it('last name', async () => {
      const firstName = faker.name.firstName();
      const middleName = faker.name.middleName();
      const lastName = '';
      const email = faker.internet.email();
      const deviceToken = faker.datatype.uuid();
      const deviceType = faker.internet.userAgent();

      const registerUserRequest: RegisterUserRequest = {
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
      };

      const errorMessage = `Encountered errors in registering user, Name must be greater than 2 chars and less than 100.`;
      await expect(registerUser.execute(registerUserRequest)).rejects.toThrow(errorMessage);
    });

    it('email', async () => {
      const firstName = faker.name.firstName();
      const middleName = faker.name.middleName();
      const lastName = faker.name.lastName();
      const email = '';
      const deviceToken = faker.datatype.uuid();
      const deviceType = faker.internet.userAgent();

      const registerUserRequest: RegisterUserRequest = {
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
      };

      const errorMessage = `Encountered errors in registering user, Email ${email} not valid`;
      await expect(registerUser.execute(registerUserRequest)).rejects.toThrow(errorMessage);
    });

    it('device token', async () => {
      const firstName = faker.name.firstName();
      const middleName = faker.name.middleName();
      const lastName = faker.name.lastName();
      const email = faker.internet.email();
      const deviceToken = '';
      const deviceType = faker.internet.userAgent();

      const registerUserRequest: RegisterUserRequest = {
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
      };

      const errorMessage = `Encountered errors in registering user, device token ${deviceToken} must be defined`;
      await expect(registerUser.execute(registerUserRequest)).rejects.toThrow(errorMessage);
    });

    it('device type', async () => {
      const firstName = faker.name.firstName();
      const middleName = faker.name.middleName();
      const lastName = faker.name.lastName();
      const email = faker.internet.email();
      const deviceToken = faker.datatype.uuid();
      const deviceType = '';

      const registerUserRequest: RegisterUserRequest = {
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
      };

      const errorMessage = `Encountered errors in registering user, device type ${deviceType} must be defined`;
      await expect(registerUser.execute(registerUserRequest)).rejects.toThrow(errorMessage);
    });

    it('phone number', async () => {
      const firstName = faker.name.firstName();
      const middleName = faker.name.middleName();
      const lastName = faker.name.lastName();
      const email = faker.internet.email();
      const phoneNumber = 'fa3afeareaearcqreaf';
      const deviceToken = faker.datatype.uuid();
      const deviceType = faker.internet.userAgent();

      const registerUserRequest: RegisterUserRequest = {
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
      };

      const errorMessage = `Encountered errors in registering user, Phone Number ${phoneNumber} is not valid`;
      await expect(registerUser.execute(registerUserRequest)).rejects.toThrow(errorMessage);
    });
  });
});

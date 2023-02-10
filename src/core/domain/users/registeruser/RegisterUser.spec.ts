/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { faker } from '@faker-js/faker';
import { mock, MockProxy } from 'jest-mock-extended';
import RegisterUser from './RegisterUser';
import UserRepository from '../UserRepository';
import { RegisterUserRequest } from './RegisterUser.types';
import { User } from '../entities';
import Name from '@core/entities/Name';
import { UserEmail, UserPhone } from '@core/domain/entities';
import { UserDevice } from 'modules/devices/domain/entities';
import UniqueEntityId from '@core/entities/UniqueEntityId';

describe('RegisterUser', () => {
  let registerUser: RegisterUser;
  let mockUserRepo: MockProxy<UserRepository>;

  beforeAll(() => {
    mockUserRepo = mock<UserRepository>();
    registerUser = new RegisterUser(mockUserRepo);
  });

  describe('should throw error for invalid', () => {
    it('first name', async () => {
      const userId = faker.datatype.uuid();
      const firstName = '';
      const middleName = faker.name.middleName();
      const lastName = faker.name.lastName();
      const email = faker.internet.email();
      const deviceToken = faker.datatype.uuid();
      const deviceType = faker.internet.userAgent();

      const registerUserRequest: RegisterUserRequest = {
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
      };

      const errorMessage = `Encountered errors in registering user, Name must be greater than 2 chars and less than 100.`;
      await expect(registerUser.execute(registerUserRequest)).rejects.toThrow(errorMessage);
    });

    it('last name', async () => {
      const userId = faker.datatype.uuid();
      const firstName = faker.name.firstName();
      const middleName = faker.name.middleName();
      const lastName = '';
      const email = faker.internet.email();
      const deviceToken = faker.datatype.uuid();
      const deviceType = faker.internet.userAgent();

      const registerUserRequest: RegisterUserRequest = {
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
      };

      const errorMessage = `Encountered errors in registering user, Name must be greater than 2 chars and less than 100.`;
      await expect(registerUser.execute(registerUserRequest)).rejects.toThrow(errorMessage);
    });

    it('email', async () => {
      const userId = faker.datatype.uuid();
      const firstName = faker.name.firstName();
      const middleName = faker.name.middleName();
      const lastName = faker.name.lastName();
      const email = '';
      const deviceToken = faker.datatype.uuid();
      const deviceType = faker.internet.userAgent();

      const registerUserRequest: RegisterUserRequest = {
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
      };

      const errorMessage = `Encountered errors in registering user, Email ${email} not valid`;
      await expect(registerUser.execute(registerUserRequest)).rejects.toThrow(errorMessage);
    });

    it('device token', async () => {
      const userId = faker.datatype.uuid();
      const firstName = faker.name.firstName();
      const middleName = faker.name.middleName();
      const lastName = faker.name.lastName();
      const email = faker.internet.email();
      const deviceToken = '';
      const deviceType = faker.internet.userAgent();

      const registerUserRequest: RegisterUserRequest = {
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
      };

      const errorMessage = `Encountered errors in registering user, device token ${deviceToken} must be defined`;
      await expect(registerUser.execute(registerUserRequest)).rejects.toThrow(errorMessage);
    });

    it('device type', async () => {
      const userId = faker.datatype.uuid();
      const firstName = faker.name.firstName();
      const middleName = faker.name.middleName();
      const lastName = faker.name.lastName();
      const email = faker.internet.email();
      const deviceToken = faker.datatype.uuid();
      const deviceType = '';

      const registerUserRequest: RegisterUserRequest = {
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
      };

      const errorMessage = `Encountered errors in registering user, device type ${deviceType} must be defined`;
      await expect(registerUser.execute(registerUserRequest)).rejects.toThrow(errorMessage);
    });

    it('phone number', async () => {
      const userId = faker.datatype.uuid();
      const firstName = faker.name.firstName();
      const middleName = faker.name.middleName();
      const lastName = faker.name.lastName();
      const email = faker.internet.email();
      const phoneNumber = 'fa3afeareaearcqreaf';
      const deviceToken = faker.datatype.uuid();
      const deviceType = faker.internet.userAgent();

      const registerUserRequest: RegisterUserRequest = {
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
      };

      const errorMessage = `Encountered errors in registering user, Phone Number ${phoneNumber} is not valid`;
      await expect(registerUser.execute(registerUserRequest)).rejects.toThrow(errorMessage);
    });
  });

  it('should throw AccountAlreadyExists Error for already existing accounts', async () => {
    const userId = faker.datatype.uuid();
    const firstName = faker.name.firstName();
    const middleName = faker.name.middleName();
    const lastName = faker.name.lastName();
    const email = faker.internet.email();
    const phoneNumber = faker.phone.number('+48 91 ### ## ##');
    const deviceToken = faker.datatype.uuid();
    const deviceType = faker.internet.userAgent();

    const registerUserRequest: RegisterUserRequest = {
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
    };

    mockUserRepo.exists.mockResolvedValue(true);

    const errorMessage = `The account associated with the email ${email} already exists`;
    await expect(registerUser.execute(registerUserRequest)).rejects.toThrow(errorMessage);
  });

  it('should throw RegistrationException Error when there is an error creating user account', async () => {
    const userId = faker.datatype.uuid();
    const firstName = faker.name.firstName();
    const middleName = faker.name.middleName();
    const lastName = faker.name.lastName();
    const email = faker.internet.email();
    const phoneNumber = faker.phone.number('+48 91 ### ## ##');
    const deviceToken = faker.datatype.uuid();
    const deviceType = faker.internet.userAgent();

    const registerUserRequest: RegisterUserRequest = {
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
    };

    mockUserRepo.exists.mockResolvedValue(false);

    const errorMessage = `Error registering account`;
    mockUserRepo.create.mockRejectedValue(new Error(errorMessage));

    await expect(registerUser.execute(registerUserRequest)).rejects.toThrow(errorMessage);
  });

  it('should return created user information when there is a success creating user account', async () => {
    const userId = faker.datatype.uuid();
    const firstName = faker.name.firstName();
    const middleName = faker.name.middleName();
    const lastName = faker.name.lastName();
    const email = faker.internet.email();
    const phoneNumber = faker.phone.number('+48 91 ### ## ##');
    const deviceToken = faker.datatype.uuid();
    const deviceType = faker.internet.userAgent();
    const deviceTokens = [
      {
        token: deviceToken,
        type: deviceType,
      },
    ];

    const registerUserRequest: RegisterUserRequest = {
      userId,
      firstName,
      middleName,
      lastName,
      email,
      phoneNumber,
      deviceTokens,
    };

    const userIdentifier = new UniqueEntityId(userId);
    const userOrError = User.create(
      {
        name: {
          firstName: Name.create(firstName).getValue()!,
          middleName: Name.create(middleName).getValue(),
          lastName: Name.create(lastName).getValue()!,
        },
        emails: [UserEmail.create(email).getValue()!],
        phoneNumbers: [UserPhone.create(phoneNumber).getValue()!],
        devices: deviceTokens.map(
          ({ type, token }) =>
            UserDevice.create({
              type,
              token,
              lastLoggedInAt: new Date(),
              userId: userIdentifier.toValue(),
            }).getValue()!,
        ),
      },
      userIdentifier,
    );

    const user = userOrError.getValue();

    expect(user).toBeDefined();

    if (!user) {
      // test should never end up here
      throw Error();
    }

    mockUserRepo.exists.mockResolvedValue(false);
    mockUserRepo.create.mockResolvedValue(user);

    await expect(registerUser.execute(registerUserRequest)).resolves.toEqual(user);

    mockUserRepo.exists.calledWith(user);
    mockUserRepo.create.calledWith(user);
  });
});

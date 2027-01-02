/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { faker } from '@faker-js/faker';
import { mock, MockProxy } from 'jest-mock-extended';
import logger from '@logger';
import RegisterUser from './RegisterUser';
import UserRepository from '../UserRepository';
import { User, UserEmail, UserPhone, UserDevice } from '../../entities';
import { Name, UniqueEntityId } from '@entities';
import RegisterUserRequest from './RegisterUserRequest';

describe('RegisterUser', () => {
  let registerUser: RegisterUser;
  let mockUserRepo: MockProxy<UserRepository>;

  beforeAll(() => {
    mockUserRepo = mock<UserRepository>();
    registerUser = new RegisterUser(mockUserRepo);
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    // eslint-disable-next-line @typescript-eslint/no-empty-function
    jest.spyOn(logger, 'error').mockImplementation((): void => {});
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

    const registerUserRequest = new RegisterUserRequest({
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

    mockUserRepo.exists.mockResolvedValue(true);

    await expect(registerUser.execute(registerUserRequest)).rejects.toThrowError();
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

    const registerUserRequest = new RegisterUserRequest({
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

    mockUserRepo.exists.mockResolvedValue(false);

    const errorMessage = `Error registering account`;
    mockUserRepo.create.mockRejectedValue(new Error(errorMessage));

    await expect(registerUser.execute(registerUserRequest)).rejects.toThrowError();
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

    const registerUserRequest = new RegisterUserRequest({
      userId,
      firstName,
      middleName,
      lastName,
      email,
      phoneNumber,
      deviceTokens,
    });

    const userIdentifier = new UniqueEntityId(userId);
    const user = User.create(
      {
        name: {
          firstName: Name.create(firstName),
          middleName: Name.create(middleName),
          lastName: Name.create(lastName),
        },
        emails: [UserEmail.create(email)],
        phoneNumbers: [UserPhone.create(phoneNumber)],
        devices: deviceTokens.map(({ type, token }) =>
          UserDevice.create({
            type,
            token,
            lastLoggedInAt: new Date(),
            userId: userIdentifier.toValue(),
          }),
        ),
      },
      userIdentifier,
    );

    expect(user).toBeDefined();

    mockUserRepo.exists.mockResolvedValue(false);
    mockUserRepo.create.mockResolvedValue(user);

    await expect(registerUser.execute(registerUserRequest)).resolves.toEqual(user);

    mockUserRepo.exists.calledWith(user);
    mockUserRepo.create.calledWith(user);
  });

  it('registers the given email and phone number as the primary ones', async () => {
    const email = faker.internet.email();
    const phoneNumber = faker.phone.number('+48 91 ### ## ##');
    const registerUserRequest = new RegisterUserRequest({
      userId: faker.datatype.uuid(),
      firstName: faker.name.firstName(),
      lastName: faker.name.lastName(),
      email,
      phoneNumber,
      deviceTokens: [],
    });

    mockUserRepo.exists.mockResolvedValue(false);
    mockUserRepo.create.mockImplementation(async (user) => user);

    const created = await registerUser.execute(registerUserRequest);

    expect(created.emails.map(({ value, isPrimary }) => ({ value, isPrimary }))).toEqual([
      { value: email, isPrimary: true },
    ]);
    expect(created.phoneNumbers?.map(({ value, isPrimary }) => ({ value, isPrimary }))).toEqual([
      { value: phoneNumber, isPrimary: true },
    ]);
  });
});

import PostgresDbClient from '@postgresDbClient';
import { StartedPostgreSqlContainer } from 'testcontainers';
import DatabaseRepository from '../DatabaseRepository';
import UserModel from './User.model';
import UserRepositoryImpl from './UserRepositoryImpl';
import {
  TEST_DATABASE_NAME,
  TEST_DATABASE_PASSWORD,
  TEST_DATABASE_PORT,
  TEST_DATABASE_USER,
  TEST_TIMEOUT,
  createMockDevice,
  createMockUser,
  startDatabaseContainer,
  stopDatabaseContainer,
} from '@testUtils';
import { faker } from '@faker-js/faker';
import { User, UserEmail, UserPhone } from '@domain';
import { Name, UniqueEntityId } from '@entities';

describe('UserRepository Integration Test', () => {
  let databaseContainer: StartedPostgreSqlContainer;
  let postgresDbClient: PostgresDbClient;
  let databaseRepository: DatabaseRepository<UserModel>;
  let userRepository: UserRepositoryImpl;

  beforeAll(async () => {
    databaseContainer = await startDatabaseContainer();

    postgresDbClient = new PostgresDbClient({
      database: TEST_DATABASE_NAME,
      user: TEST_DATABASE_USER,
      password: TEST_DATABASE_PASSWORD,
      host: databaseContainer.getHost(),
      port: databaseContainer.getMappedPort(TEST_DATABASE_PORT),
      logging: false,
      // set synchronize to true to set migrations
      synchronize: true,
    });

    databaseRepository = new DatabaseRepository<UserModel>(postgresDbClient, UserModel);
    userRepository = new UserRepositoryImpl(databaseRepository);

    await postgresDbClient.connect();
  }, TEST_TIMEOUT);

  afterAll(async () => {
    if (postgresDbClient) {
      await postgresDbClient.disconnect();
    }

    if (databaseContainer) {
      await stopDatabaseContainer(databaseContainer);
    }
  });

  it('should connect successfully to database', async () => {
    const results = await postgresDbClient.manager().query('SELECT NOW()');
    expect(results).toBeDefined();
  });

  describe('create user', () => {
    const mockUser = createMockUser({});

    it('should be able to successfully create a new user record', async () => {
      await expect(userRepository.create(mockUser)).resolves.toEqual(mockUser);

      const actualUser = await postgresDbClient
        .repository(UserModel)
        .createQueryBuilder('users')
        .leftJoinAndSelect('users.emails', 'emails')
        .leftJoinAndSelect('users.devices', 'devices')
        .leftJoinAndSelect('users.phones', 'phones')
        .where('users.uid=:uid', { uid: mockUser.id.toValue() })
        .getOne();

      expect(actualUser).not.toBeNull();
      expect(actualUser?.firstName).toEqual(mockUser.firstName);
      expect(actualUser?.middleName).toEqual(mockUser.middleName);
      expect(actualUser?.emails.length).toEqual(mockUser.emails.length);
      expect(actualUser?.phones.length).toEqual(mockUser.phoneNumbers?.length);
    });

    it('should not be able to create a duplicate user record', async () => {
      await expect(userRepository.create(mockUser)).rejects.toThrowError();
    });
  });

  describe('find user', () => {
    describe('by ID', () => {
      it('should be able to retrieve an existing user record', async () => {
        // insert record
        const mockUser = createMockUser({});

        await expect(userRepository.create(mockUser)).resolves.toEqual(mockUser);

        const uid = mockUser.id.toValue();

        const actualUser = await userRepository.findById(uid);

        expect(actualUser).toBeDefined();
        expect(actualUser?.uid).toEqual(mockUser.id.toValue());
        expect(actualUser?.firstName).toEqual(mockUser.firstName);
        expect(actualUser?.middleName).toEqual(mockUser.middleName);
        expect(actualUser?.lastName).toEqual(mockUser.lastName);
        expect(actualUser?.emails).toEqual(mockUser.emails);
        expect(actualUser?.devices.length).toEqual(mockUser.devices.length);
      });

      it('should return null if record does not exist', async () => {
        await expect(userRepository.findById('123456')).resolves.toEqual(null);
      });
    });

    describe('by Email', () => {
      it('should be able to retrieve an existing user record', async () => {
        const primaryEmail = faker.internet.email();
        const mockUser = createMockUser({ primaryEmail });

        await expect(userRepository.create(mockUser)).resolves.toEqual(mockUser);

        const actualUser = await userRepository.findByEmail(primaryEmail);

        expect(actualUser).toBeDefined();
        expect(actualUser?.uid).toEqual(mockUser.id.toValue());
        expect(actualUser?.firstName).toEqual(mockUser.firstName);
        expect(actualUser?.middleName).toEqual(mockUser.middleName);
        expect(actualUser?.lastName).toEqual(mockUser.lastName);
        expect(actualUser?.emails.flatMap((e) => e.value)).toContain(primaryEmail);
        expect(actualUser?.devices.length).toEqual(mockUser.devices.length);
      });

      it('should return null if record does not exist', async () => {
        await expect(userRepository.findByEmail('nonexistent@example.com')).resolves.toEqual(null);
      });
    });

    describe('by Phone', () => {
      it('should be able to retrieve an existing user record', async () => {
        const phoneNumber = faker.phone.number('+48 91 ### ## ##');
        const mockUser = createMockUser({ phoneNumbers: [phoneNumber] });

        await expect(userRepository.create(mockUser)).resolves.toEqual(mockUser);

        const actualUser = await userRepository.findByPhone(phoneNumber);

        expect(actualUser).toBeDefined();
        expect(actualUser?.uid).toEqual(mockUser.id.toValue());
        expect(actualUser?.firstName).toEqual(mockUser.firstName);
        expect(actualUser?.middleName).toEqual(mockUser.middleName);
        expect(actualUser?.lastName).toEqual(mockUser.lastName);
        expect(actualUser?.phoneNumbers?.flatMap((e) => e.value)).toContain(phoneNumber);
        expect(actualUser?.devices.length).toEqual(mockUser.devices.length);
      });

      it('should return null if record does not exist', async () => {
        await expect(userRepository.findByPhone('+254700000000')).resolves.toEqual(null);
      });
    });

    describe('check if exists', () => {
      it('should be able to retrieve an existing user record', async () => {
        const mockUser = createMockUser({});

        await expect(userRepository.create(mockUser)).resolves.toEqual(mockUser);

        await expect(userRepository.exists(mockUser)).resolves.toEqual(true);
      });

      it('should return false if record does not exist', async () => {
        const mockUser = createMockUser({});
        await expect(userRepository.exists(mockUser)).resolves.toEqual(false);
      });
    });
  });

  describe('delete user', () => {
    it('should delete an existing user record', async () => {
      const mockUser = createMockUser({});

      await expect(userRepository.create(mockUser)).resolves.toEqual(mockUser);

      await expect(userRepository.delete(mockUser)).resolves.toEqual(undefined);

      const actualUser = await postgresDbClient
        .repository(UserModel)
        .createQueryBuilder('users')
        .where('users.uid=:uid', { uid: mockUser.id.toValue() })
        .getOne();

      expect(actualUser).toBeNull();
    });
  });

  describe('update user', () => {
    it('should throw error if user does not exist', async () => {
      const mockUser = createMockUser({});

      await expect(userRepository.update(mockUser)).rejects.toThrowError();
    });

    it('should correctly update user with new information', async () => {
      const mockUser = createMockUser({});

      const { uid, firstName, middleName, lastName, emails, devices, phoneNumbers } = mockUser;

      const userEmails = emails.map((email) => ({
        address: email.value,
        isPrimary: email.isPrimary,
      }));

      const userDevices = devices.map((device) => ({
        deviceId: device.id,
        token: device.token,
        type: device.type,
        lastLoggedInAt: device.lastLoggedInAt,
      }));

      const userPhones = phoneNumbers?.map((phone) => ({
        number: phone.value,
        isPrimary: phone.isPrimary,
      }));

      // create a user
      await postgresDbClient
        .repository(UserModel)
        .createQueryBuilder('users')
        .insert()
        .into(UserModel)
        .values({
          uid,
          firstName,
          middleName,
          lastName,
          emails: userEmails,
          devices: userDevices,
          phones: userPhones,
        })
        .execute();

      // update our user
      const updatedFirstName = faker.name.firstName();
      const updatedMiddleName = faker.name.middleName();
      const updatedLastName = faker.name.lastName();

      const updatedEmail = faker.internet.email()

      const updatedPhone = faker.phone.number("+48 91 ### ## ##");

      const newDevice = createMockDevice({})

      const updatedUserProps = {
        name: {
          firstName: Name.create(updatedFirstName),
          middleName: Name.create(updatedMiddleName),
          lastName: Name.create(updatedLastName)
        },
        emails: [UserEmail.create(updatedEmail, false)],
        phoneNumbers: [UserPhone.create(updatedPhone, false)],
        devices: [newDevice],
      }

      const updatedUser = User.create(updatedUserProps, new UniqueEntityId(uid));

      await expect(userRepository.update(updatedUser)).resolves.toEqual(updatedUser);

      // check that values have been updated
      const actualUpdatedUser = await postgresDbClient
        .repository(UserModel)
        .createQueryBuilder('users')
        .leftJoinAndSelect('users.emails', 'emails')
        .leftJoinAndSelect('users.devices', 'devices')
        .leftJoinAndSelect('users.phones', 'phones')
        .where('users.uid=:uid', { uid })
        .getOne();

      expect(actualUpdatedUser).not.toBeNull();
      expect(actualUpdatedUser?.uid).toEqual(uid)
      expect(actualUpdatedUser?.firstName).toEqual(updatedFirstName)
      expect(actualUpdatedUser?.middleName).toEqual(updatedMiddleName)
      expect(actualUpdatedUser?.lastName).toEqual(updatedLastName)
      // TODO: test that emails, phones & devices are appended
      // expect(actualUpdatedUser?.emails.length).toEqual(2)
      // expect(actualUpdatedUser?.phones.length).toEqual(2)
      // expect(actualUpdatedUser?.devices.length).toEqual(2)
    });
  });
});

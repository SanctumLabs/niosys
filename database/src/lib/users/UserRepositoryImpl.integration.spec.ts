import DatabaseClient from '@dbClient';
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
  createMockUser,
  startDatabaseContainer,
  stopDatabaseContainer,
} from '@testUtils';
import { faker } from '@faker-js/faker';

describe('UserRepository Integration Test', () => {
  let databaseContainer: StartedPostgreSqlContainer;
  let dbClient: DatabaseClient;
  let databaseRepository: DatabaseRepository<UserModel>;
  let userRepository: UserRepositoryImpl;

  beforeAll(async () => {
    databaseContainer = await startDatabaseContainer();

    dbClient = new DatabaseClient({
      database: TEST_DATABASE_NAME,
      user: TEST_DATABASE_USER,
      password: TEST_DATABASE_PASSWORD,
      host: databaseContainer.getHost(),
      port: databaseContainer.getMappedPort(TEST_DATABASE_PORT),
      logging: true,
      // set synchronize to true to set migrations
      synchronize: true
    });

    databaseRepository = new DatabaseRepository<UserModel>(dbClient, UserModel);
    userRepository = new UserRepositoryImpl(databaseRepository);

    await dbClient.connect();
  }, TEST_TIMEOUT);

  afterAll(async () => {
    if (dbClient) {
      await dbClient.disconnect();
    }

    if (databaseContainer) {
      await stopDatabaseContainer(databaseContainer);
    }
  });

  it('should connect successfully to database', async () => {
    const results = await dbClient.manager().query('SELECT NOW()');
    expect(results).toBeDefined();
  });

  describe('create user', () => {
    const mockUser = createMockUser({});

    it('should be able to successfully create a new user record', async () => {
      await expect(userRepository.create(mockUser)).resolves.toEqual(mockUser);

      const actualUser = await dbClient
        .repository(UserModel)
        .createQueryBuilder('users')
        .leftJoinAndSelect("users.emails", "emails")
        .leftJoinAndSelect("users.devices", "devices")
        .leftJoinAndSelect("users.phones", "phones")
        .leftJoinAndSelect("users.preferences", "preferences")
        .where('users.uid=:uid', { uid: mockUser.id.toValue() })
        .getOne();

      expect(actualUser).not.toBeNull();
      expect(actualUser?.firstName).toEqual(mockUser.firstName);
      expect(actualUser?.middleName).toEqual(mockUser.middleName);
      expect(actualUser?.emails.length).toEqual(mockUser.emails.length);
      expect(actualUser?.phones.length).toEqual(mockUser.phoneNumbers?.length);
      expect(actualUser?.preferences).toBeNull();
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

        const uid = mockUser.id.toValue()
        
        const actualUser = await userRepository.findById(uid)
        
        expect(actualUser).toBeDefined()
        expect(actualUser?.uid).toEqual(mockUser.id.toValue())
        expect(actualUser?.firstName).toEqual(mockUser.firstName)
        expect(actualUser?.middleName).toEqual(mockUser.middleName)
        expect(actualUser?.lastName).toEqual(mockUser.lastName)
        expect(actualUser?.emails).toEqual(mockUser.emails)
        expect(actualUser?.devices.length).toEqual(mockUser.devices.length)
      });

      it('should return null if record does not exist', async () => {        
        await expect(userRepository.findById("123456")).resolves.toEqual(null)
      });
    })

    describe('by Email', () => {
      it('should be able to retrieve an existing user record', async () => {
        const primaryEmail = faker.internet.email()
        const mockUser = createMockUser({ primaryEmail });

        await expect(userRepository.create(mockUser)).resolves.toEqual(mockUser);

        const actualUser = await userRepository.findByEmail(primaryEmail)
        
        expect(actualUser).toBeDefined()
        expect(actualUser?.uid).toEqual(mockUser.id.toValue())
        expect(actualUser?.firstName).toEqual(mockUser.firstName)
        expect(actualUser?.middleName).toEqual(mockUser.middleName)
        expect(actualUser?.lastName).toEqual(mockUser.lastName)
        expect(actualUser?.emails.flatMap((e) => e.value)).toContain(primaryEmail)
        expect(actualUser?.devices.length).toEqual(mockUser.devices.length)
      });

      it('should return null if record does not exist', async () => {        
        await expect(userRepository.findByEmail("nonexistent@example.com")).resolves.toEqual(null)
      });
    })

    describe('by Phone', () => {

    })

    describe('check if exists', () => {

    })
  })
});

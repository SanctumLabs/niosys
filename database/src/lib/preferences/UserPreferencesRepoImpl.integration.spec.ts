import { StartedTestContainer } from 'testcontainers';
import {
    TEST_MONGO_DATABASE_NAME,
    TEST_MONGO_DATABASE_PASSWORD,
    TEST_MONGO_DATABASE_PORT,
    TEST_MONGO_DATABASE_USER,
    TEST_TIMEOUT,
    createMockUserPrefs,
    startMongoDatabaseContainer,
    stopMongoDatabaseContainer
} from '@testUtils';
import { faker } from '@faker-js/faker';
import DatabaseRepository from '../DatabaseRepository';
import UserPrefsRepositoryImpl from './UserPreferencesRepoImpl';
import UserPreferenceModel from './UserPreference.model';
import MongoDbClient from '@mongoDbClient';

describe('UserPreferencesRepository Integration Test', () => {
    let databaseContainer: StartedTestContainer;
    let mongoDbClient: MongoDbClient;
    let databaseRepository: DatabaseRepository<UserPreferenceModel>;
    let userPrefsRepository: UserPrefsRepositoryImpl;
  
    beforeAll(async () => {
      databaseContainer = await startMongoDatabaseContainer();
  
      mongoDbClient = new MongoDbClient({
        database: TEST_MONGO_DATABASE_NAME,
        user: TEST_MONGO_DATABASE_USER,
        password: TEST_MONGO_DATABASE_PASSWORD,
        host: databaseContainer.getHost(),
        port: databaseContainer.getMappedPort(TEST_MONGO_DATABASE_PORT),
        logging: true,
        synchronize: true,
      });
  
      databaseRepository = new DatabaseRepository<UserPreferenceModel>(mongoDbClient, UserPreferenceModel);
      userPrefsRepository = new UserPrefsRepositoryImpl(databaseRepository);
  
      await mongoDbClient.connect();
    }, TEST_TIMEOUT + 60000);
  
    afterAll(async () => {
      if (mongoDbClient) {
        await mongoDbClient.disconnect();
      }
  
      if (databaseContainer) {
        await stopMongoDatabaseContainer(databaseContainer);
      }
    });

    describe('create user preferences', () => {
      const uid = faker.datatype.uuid()
      const mockUserPrefs = createMockUserPrefs({ userId: uid });
  
      it('should be able to successfully create a new user preference record', async () => {
        await expect(userPrefsRepository.create(mockUserPrefs)).resolves.toEqual(mockUserPrefs);
  
        const actualUser = await mongoDbClient
          .repository(UserPreferenceModel)
          .findOneBy({
            uid
          })
  
        expect(actualUser).not.toBeNull();
        expect(actualUser?.identifier).toEqual(mockUserPrefs.id);
        expect(actualUser?.emailPrefs).toEqual(mockUserPrefs.emailPreferences);
        expect(actualUser?.pushPrefs.length).toEqual(mockUserPrefs.pushPreferences);
        expect(actualUser?.smsPrefs.length).toEqual(mockUserPrefs.smsPreferences);
      });
  
      it('should not be able to create a duplicate user record', async () => {
        await expect(userPrefsRepository.create(mockUserPrefs)).rejects.toThrowError();
      });
    });
});
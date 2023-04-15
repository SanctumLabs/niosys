import { StartedMongoDBContainer } from 'testcontainers';
import {
  TEST_MONGO_DATABASE_NAME,
  TEST_MONGO_DATABASE_PASSWORD,
  TEST_MONGO_DATABASE_PORT,
  TEST_MONGO_DATABASE_USER,
  TEST_TIMEOUT,
  createMockUserPrefs,
  startMongoDatabaseContainer,
  stopMongoDatabaseContainer,
} from '@testUtils';
import { faker } from '@faker-js/faker';
import UserPrefsRepositoryImpl from './UserPreferencesRepoImpl';
import UserPreferenceModel from './UserPreference.model';
import MongoDbClient from '@mongoDbClient';

describe('UserPreferencesRepository Integration Test', () => {
  const repositoryName = 'user_preferences_test';
  let databaseContainer: StartedMongoDBContainer;
  let mongoDbClient: MongoDbClient;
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
    });

    userPrefsRepository = new UserPrefsRepositoryImpl(mongoDbClient, repositoryName);

    await mongoDbClient.connect();
  }, TEST_TIMEOUT + 30000);

  afterAll(async () => {
    if (mongoDbClient) {
      await mongoDbClient.disconnect();
    }

    if (databaseContainer) {
      await stopMongoDatabaseContainer(databaseContainer);
    }
  });

  describe('create user preferences', () => {
    const uid = faker.datatype.uuid();
    const mockUserPrefs = createMockUserPrefs({ userId: uid });

    it('should be able to successfully create a new user preference record', async () => {
      await expect(userPrefsRepository.create(mockUserPrefs)).resolves.toEqual(mockUserPrefs);

      const actualUser = await mongoDbClient.repository<UserPreferenceModel>(repositoryName).findOne({
        uid,
      });

      expect(actualUser).not.toBeNull();
      expect(actualUser?.identifier).toEqual(mockUserPrefs.id);
      expect(actualUser?.emailPreferences).toEqual(mockUserPrefs.emailPreferences);
      expect(actualUser?.pushPreferences.length).toEqual(mockUserPrefs.pushPreferences);
      expect(actualUser?.smsPreferences.length).toEqual(mockUserPrefs.smsPreferences);
    });

    it('should not be able to create a duplicate user record', async () => {
      await expect(userPrefsRepository.create(mockUserPrefs)).rejects.toThrowError();
    });
  });
});

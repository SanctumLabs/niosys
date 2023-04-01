import DatabaseClient from '@dbClient';
import { StartedPostgreSqlContainer } from 'testcontainers';
import DatabaseRepository from '../DatabaseRepository';
import UserModel from './User.model';
import UserRepositoryImpl from './UserRepositoryImpl';
import { TEST_DATABASE_NAME, TEST_DATABASE_PASSWORD, TEST_DATABASE_PORT, TEST_DATABASE_USER, TEST_TIMEOUT, startDatabaseContainer, stopDatabaseContainer } from '@testUtils';

describe('UserRepository Integration Test', () => {
  let databaseContainer: StartedPostgreSqlContainer;
  let dbClient: DatabaseClient;
  let databaseRepository: DatabaseRepository<UserModel>;
  let userRepository: UserRepositoryImpl;

  beforeAll(async () => {
    databaseContainer = await startDatabaseContainer()

    dbClient = new DatabaseClient({
      database: TEST_DATABASE_NAME,
      user: TEST_DATABASE_USER,
      password: TEST_DATABASE_PASSWORD,
      host: databaseContainer.getHost(),
      port: databaseContainer.getMappedPort(TEST_DATABASE_PORT),
      logging: true,
    });

    databaseRepository = new DatabaseRepository<UserModel>(dbClient, UserModel);
    userRepository = new UserRepositoryImpl(databaseRepository);

    await dbClient.connect()
  }, TEST_TIMEOUT);

  afterAll(async () => {
    if (dbClient) {
      await dbClient.disconnect();
    }

    if (databaseContainer) {
      await stopDatabaseContainer(databaseContainer);
    }
  });

  it('should setup database', async () => {

  });
});

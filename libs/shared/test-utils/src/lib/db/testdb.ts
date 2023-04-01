import {
  PostgreSqlContainer,
  StartedPostgreSqlContainer,
  StoppedTestContainer,
} from 'testcontainers';
import {
  TEST_DATABASE_NAME,
  TEST_DATABASE_PASSWORD,
  TEST_DATABASE_PORT,
  TEST_DATABASE_USER,
  TEST_DATABASE_VERSION,
} from './constants';

export const startDatabaseContainer = async (): Promise<StartedPostgreSqlContainer> => {
  const databaseContainer = await new PostgreSqlContainer(TEST_DATABASE_VERSION)
    .withDatabase(TEST_DATABASE_NAME)
    .withUsername(TEST_DATABASE_USER)
    .withExposedPorts(TEST_DATABASE_PORT)
    .withPassword(TEST_DATABASE_PASSWORD)
    // .withEnvironment({ POSTGRES_USER: TEST_DATABASE_USER })
    // .withEnvironment({ POSTGRES_PASSWORD: TEST_DATABASE_PASSWORD })
    // .withEnvironment({ POSTGRES_DB: TEST_DATABASE_NAME })
    .start();

  console.log(`DATABASECONTAINER: ${JSON.stringify(databaseContainer)}`);

  return databaseContainer;
};

export const stopDatabaseContainer = async (
  databaseContainer: StartedPostgreSqlContainer,
): Promise<StoppedTestContainer> => {
  return await databaseContainer.stop();
};

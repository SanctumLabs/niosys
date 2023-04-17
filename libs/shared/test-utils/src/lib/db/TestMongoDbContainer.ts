import {
  StoppedTestContainer,
  StartedMongoDBContainer,
  GenericContainer,
  StartedTestContainer,
} from 'testcontainers';
import {
  TEST_MONGO_DATABASE_CONTAINER_NAME,
  TEST_MONGO_DATABASE_NAME,
  TEST_MONGO_DATABASE_PASSWORD,
  TEST_MONGO_DATABASE_PORT,
  TEST_MONGO_DATABASE_USER,
  TEST_MONGO_DATABASE_VERSION,
} from './constants';

export const startMongoDatabaseContainer = async (): Promise<StartedTestContainer> => {
  const mongoDbContainer = await new GenericContainer(TEST_MONGO_DATABASE_VERSION)
    .withName(TEST_MONGO_DATABASE_CONTAINER_NAME)
    .withExposedPorts(TEST_MONGO_DATABASE_PORT)
    .withEnvironment({ MONGO_INITDB_DATABASE: TEST_MONGO_DATABASE_NAME })
    .withEnvironment({ MONGO_INITDB_ROOT_USERNAME: TEST_MONGO_DATABASE_USER })
    .withEnvironment({ MONGO_INITDB_ROOT_PASSWORD: TEST_MONGO_DATABASE_PASSWORD })
    .start();

  return mongoDbContainer;
};

export const stopMongoDatabaseContainer = async (
  databaseContainer: StartedMongoDBContainer | StartedTestContainer,
): Promise<StoppedTestContainer> => {
  return await databaseContainer.stop();
};

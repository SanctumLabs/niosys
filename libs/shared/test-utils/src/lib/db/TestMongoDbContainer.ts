import { MongoDBContainer, StartedMongoDBContainer, StoppedTestContainer } from 'testcontainers';
import {
  TEST_MONGO_DATABASE_CONTAINER_NAME,
  TEST_MONGO_DATABASE_NAME,
  TEST_MONGO_DATABASE_PASSWORD,
  TEST_MONGO_DATABASE_PORT,
  TEST_MONGO_DATABASE_USER,
  TEST_MONGO_DATABASE_VERSION,
} from './constants';

export const startMongoDatabaseContainer = async (): Promise<StartedMongoDBContainer> => {
  const databaseContainer = await new MongoDBContainer(TEST_MONGO_DATABASE_VERSION)
    .withName(TEST_MONGO_DATABASE_CONTAINER_NAME)
    .withExposedPorts(TEST_MONGO_DATABASE_PORT)
    .withEnvironment({ MONGO_INITDB_DATABASE: TEST_MONGO_DATABASE_NAME })
    .withEnvironment({ MONGO_INITDB_USER: TEST_MONGO_DATABASE_USER })
    .withEnvironment({ MONGO_INITDB_PASSWORD: TEST_MONGO_DATABASE_PASSWORD })
    .start();

  return databaseContainer;
};

export const stopMongoDatabaseContainer = async (
  databaseContainer: StartedMongoDBContainer,
): Promise<StoppedTestContainer> => {
  return await databaseContainer.stop();
};

import { injectable, unmanaged } from 'inversify';
import { AuthMechanism, Collection, Document, MongoClient, MongoClientOptions, Db } from 'mongodb';
import envConfig from '@envConfig';
import logger from '@logger';

const {
  mongodb: {
    url,
    host,
    port,
    name,
    username,
    password,
    logging,
    // directConnection,
    // writeConcern,
    // readPreference,
    // authMechanism,
  },
} = envConfig;

type MongoDbClientConfig = {
  url?: string;
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  logging: boolean;
  authMechanism?: AuthMechanism;
};

@injectable()
export default class MongoDbClient {
  private client: MongoClient;
  private db: Db;

  constructor(
    @unmanaged() config: MongoDbClientConfig = {
      url: url,
      host,
      port: port as number,
      database: name,
      user: username,
      password,
      logging: logging as boolean,
    },
  ) {
    const { url, host, port, database, user, password } = config;
    const uri = url || `mongodb://${user}:${password}@${host}:${port}/${database}`;

    // TODO: add options
    const options: MongoClientOptions = {
      // authMechanism,
      // writeConcern,
      // directConnection,
      // readPreference,
    };

    this.client = new MongoClient(uri, options);
    this.db = this.client.db(database);
  }

  async connect(): Promise<void> {
    logger.debug(`MongoDbClient> connecting to MongoDB...`);
    try {
      await this.client.connect();
      logger.debug(`MongoDbClient> Successfully connected to MongoDB`);
    } catch (error) {
      logger.error(`MongoDbClient> Failed to connect to MongoDB`, error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    logger.debug(`MongoDbClient> disconnecting from MongoDB...`);
    try {
      await this.client.close();
      logger.debug(`MongoDbClient> Successfully disconnected from MongoDB`);
    } catch (error) {
      logger.error(`Failed disconnect from MongoDB`, error);
      throw error;
    }
  }

  repository<T extends Document>(name: string): Collection<T> {
    return this.db.collection<T>(name);
  }
}

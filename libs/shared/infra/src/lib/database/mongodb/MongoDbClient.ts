import { injectable } from 'inversify';
import { AuthMechanism, Collection, Document, MongoClient, MongoClientOptions, Db } from 'mongodb';
import envConfig from '@envConfig';
import logger from '@logger';

const {
  mongodb: {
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
    config: MongoDbClientConfig = {
      host,
      port: port as number,
      database: name,
      user: username,
      password,
      logging: logging as boolean,
    },
  ) {
    const { host, port, database, user, password } = config;
    const uri = `mongodb+srv://${user}:${password}@${host}:${port}/${database}`;

    // TODO :add options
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
    try {
      await this.client.connect();
    } catch (error) {
      logger.error(`Failed to connect to MongoDB`, error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    try {
      await this.client.close();
    } catch (error) {
      logger.error(`Failed disconnect from MongoDB`, error);
      throw error;
    }
  }

  repository<T extends Document>(name: string): Collection<T> {
    return this.db.collection<T>(name);
  }
}

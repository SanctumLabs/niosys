import { injectable } from 'inversify';
import { Db, MongoClient, Collection, Document } from 'mongodb';
import config from '@envConfig';
import logger from '@logger';

const {
  docdb: {
    host,
    port,
    username,
    password,
    name,
    directConnection,
    writeConcern,
    readPreference,
    authMechanism,
  },
} = config;

@injectable()
export default class DocumentDbClient {
  private mongoClient: MongoClient;
  private db: Db;

  constructor() {
    const url = `mongodb://${username}:${password}@${host}:${port}/?authMechanism=${authMechanism}&writeConcern=${writeConcern}&directConnection=${directConnection}&readPreference=${readPreference}`;
    this.mongoClient = new MongoClient(url, {
      retryWrites: true,
    });

    this.db = this.mongoClient.db(name);
  }

  async connect() {
    try {
      await this.mongoClient.connect();
      logger.debug(`Connected to DocDb on ${host}:${port}`);
    } catch (error) {
      logger.error(`Failed to connect to DocDb on ${host}:${port}`, error);
      throw error;
    }
  }

  async disconnect() {
    try {
      await this.mongoClient.close();
    } catch (error) {
      logger.error(`Failed to disconnect from DocDb on ${host}:${port}`, error);
      throw error;
    }
  }

  repository<T extends Document>(name: string): Collection<T> {
    return this.db.collection<T>(name);
  }
}

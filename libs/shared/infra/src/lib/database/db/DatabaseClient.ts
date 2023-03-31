import { injectable } from 'inversify';
import { DataSource, EntityManager, EntityTarget, ObjectLiteral, Repository } from 'typeorm';
import logger from '@logger';
import { UserModel, DeviceModel } from '@database';
import env from '@envConfig';

const {
  db: { type, host, port, user, password, name, logging },
} = env;

type DatabaseClientConfig = {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  logging: boolean;
};

@injectable()
export default class DatabaseClient {
  private datasource: DataSource;

  constructor(
    config: DatabaseClientConfig = {
      host,
      port: port as number,
      database: name,
      user,
      password,
      logging: logging as boolean,
    },
    datasource?: DataSource,
  ) {
    this.datasource =
      datasource ||
      new DataSource({
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        type: type || 'postgres',
        ...config,
        entities: [UserModel, DeviceModel],
        migrations: [],
        subscribers: [],
      });
  }

  repository<T extends ObjectLiteral>(entity: EntityTarget<T>): Repository<T> {
    return this.datasource.getRepository(entity);
  }

  manager(): EntityManager {
    return this.datasource.manager;
  }

  async connect() {
    try {
      this.datasource = await this.datasource.initialize();
      logger.debug(`DatabaseClient connected to DB`);
    } catch (error) {
      logger.error(`DatabaseClient failed to connect.`, error);
      throw new Error('Failed to connect to db');
    }
  }

  async disconnect() {
    logger.debug('DatabaseClient Failed to connect, disconnecting');
    try {
      await this.datasource.destroy();
    } catch (error) {
      logger.error(`Failed to close connection to database ${error}`);
      throw new Error('Failed to disconnect from db');
    }
  }

  isConnected(): boolean {
    return this.datasource.isInitialized;
  }
}

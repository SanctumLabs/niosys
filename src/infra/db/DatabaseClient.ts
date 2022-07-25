import { injectable } from 'inversify';
import { DataSource, EntityManager, EntityTarget, Repository } from 'typeorm';
import logger from '@logger';
import dbConfig from '@dbConfig';
import env from '@envConfig';
import { UserModel } from '@database/users/User.model';
import { DeviceModel } from '@database/devices/Device.model';
import { CountryModel } from '@database/countries/Country.model';

const { type, host, port, user, password, name } = dbConfig;
const { environment } = env;

@injectable()
export default class DatabaseClient {
  private datasource: DataSource;

  constructor() {
    this.datasource = new DataSource({
      // @ts-ignore
      type,
      host,
      port: port as number,
      username: user,
      password,
      database: name,
      synchronize: true,
      logging: environment === 'development',
      entities: [UserModel, DeviceModel, CountryModel],
      // entities: ['build/**/*.model.{js,ts}'],
      migrations: [],
      subscribers: [],
    });

  }

  repository<T>(entity: EntityTarget<T>): Repository<T> {
    logger.debug(`HasMetadata: ${this.datasource.hasMetadata(entity)}`)
    return this.datasource.getRepository(entity)
  }

  manager(): EntityManager {
    return this.datasource.manager
  }

  async connect() {
    try {
      this.datasource = await this.datasource.initialize();
      logger.debug('DatabaseClient connected');
    } catch (error) {
      logger.error(`DatabaseClient failed to connect. Err: ${error}`);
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
    return this.datasource.isInitialized
  }
}

import { injectable } from 'inversify';
import { DataSource, EntityManager, EntityTarget, ObjectLiteral, Repository } from 'typeorm';
import logger from '@logger';
import PrimaryDataSource from './DataSource';

@injectable()
export default class DatabaseClient {
  private datasource: DataSource;

  constructor() {
    this.datasource = PrimaryDataSource;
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

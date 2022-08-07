import { injectable } from 'inversify';
import { DataSource, EntityManager, EntityTarget, Repository } from 'typeorm';
import logger from '@logger';
import PrimaryDataSource from './DataSource';

@injectable()
export default class DatabaseClient {
  private datasource: DataSource;

  constructor() {
    this.datasource = PrimaryDataSource;
  }

  repository<T>(entity: EntityTarget<T>): Repository<T> {
    return this.datasource.getRepository(entity);
  }

  manager(): EntityManager {
    return this.datasource.manager;
  }

  async connect() {
    try {
      this.datasource = await this.datasource.initialize();
      logger.debug(`DatabaseClient connected to`);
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
    return this.datasource.isInitialized;
  }
}

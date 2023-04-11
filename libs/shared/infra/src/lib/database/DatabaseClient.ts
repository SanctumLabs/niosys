import { injectable } from 'inversify';
import { DataSource, EntityManager, EntityTarget, ObjectLiteral, Repository } from 'typeorm';
import logger from '@logger';

@injectable()
export default abstract class DatabaseClient {
  datasource!: DataSource;
  private readonly clientName: string;

  constructor() {
    const clazz = Reflect.getPrototypeOf(this);
    this.clientName = clazz ? clazz.constructor.name : 'DatabaseClient';
  }

  repository<T extends ObjectLiteral>(entity: EntityTarget<T>): Repository<T> {
    return this.datasource.getRepository(entity);
  }

  manager(): EntityManager {
    return this.datasource.manager;
  }

  async connect() {
    logger.debug(`${this.clientName}> connecting to DB ${this.datasource.options.database}...`);

    try {
      await this.datasource.initialize();
      logger.debug(`${this.clientName}> connected to DB`);
    } catch (error) {
      logger.error(`${this.clientName}> failed to connect to DB.`, error);
      throw new Error('Failed to connect to db');
    }
  }

  async disconnect() {
    if (this.isConnected()) {
      try {
        await this.datasource.destroy();
      } catch (error) {
        logger.error(`${this.clientName}> Failed to close connection to database ${error}`);
        throw new Error('Failed to disconnect from db');
      }
    } else {
      logger.warn(
        `${this.clientName}> Attempt to disconnect from database, but connection not yet established`,
      );
    }
  }

  isConnected(): boolean {
    return this.datasource.isInitialized;
  }
}

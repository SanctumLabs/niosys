import { injectable } from 'inversify';
import { createClient, RedisClientType } from 'redis';
import config from '@envConfig';
import logger from '@logger';
import { CacheConnectionException, CacheException } from './exceptions';

const {
  cache: { host, port, user, password, db },
} = config;

@injectable()
export default class CacheClient {
  private client: RedisClientType;

  constructor() {
    this.client = createClient({
      username: user,
      password,
      database: db as number,
      socket: {
        host,
        port: port as number,
      },
    });

    this.client
      .connect()
      .then(() => {
        logger.debug(`CacheClient connected to ${host}:${port}`);
      })
      .catch((error) => {
        const errMessage = `Failed to connect to cache server ${host}:${port}`;
        logger.error(errMessage, error);
        throw new CacheConnectionException(errMessage);
      });
  }

  async connect() {
    try {
      const { isOpen } = this.client;
      if (!isOpen) {
        await this.client.connect();
        logger.debug(`CacheClient connected to ${host}:${port}`);
      }
    } catch (error) {
      const errMessage = `Failed to connect to cache server ${host}:${port}`;
      logger.error(errMessage, error);
      throw new CacheConnectionException(errMessage);
    }
  }

  async disconnect() {
    try {
      await this.client.quit();
    } catch (error) {
      const errMessage = `Failed to disconnect from cache server ${host}:${port}`;
      logger.error(errMessage, error);
      throw new CacheConnectionException(errMessage);
    }
  }

  async set(key: string | Buffer, value: string | Buffer) {
    try {
      await this.client.set(key, value);
    } catch (error) {
      const errMessage = `Failed to set key ${key} for value ${value} in cache`;
      logger.error(errMessage, error);
      throw new CacheException(errMessage);
    }
  }

  async get(key: string | Buffer): Promise<string | Buffer | null> {
    try {
      return await this.client.get(key);
    } catch (error) {
      const errMessage = `Failed to get value for key ${key}.`;
      logger.error(errMessage, error);
      throw new CacheException(errMessage);
    }
  }
}

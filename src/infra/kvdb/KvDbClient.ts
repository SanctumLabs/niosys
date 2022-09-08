import { injectable } from 'inversify';
import config from '@config';
import logger from '@logger';
import { KvDbConnectionException } from './exceptions';

const {
  kvdb: { host, port, user, password, db },
} = config;

/**
 * A Key-Value Database Client that provides an interface to interact with a Key-Value Database
 * abstracting away underlying Key-Value database to provider functionality essential to the overall
 * application without lock in to the database. Essentially, this knows how to 'talk' to a KV database
 */
@injectable()
export default class KvDbClient {
  async connect() {
    try {
      //   if (!isOpen) {
      // await this.client.connect();
      logger.debug(`KvDbClient connected to ${host}:${port}`);
    } catch (error) {
      const errMessage = `Failed to connect to cache server ${host}:${port}`;
      logger.error(errMessage, error);
      throw new KvDbConnectionException(errMessage);
    }
  }

  async disconnect() {
    try {
      //   await this.client.quit();
    } catch (error) {
      const errMessage = `Failed to disconnect from kvdb server ${host}:${port}`;
      logger.error(errMessage, error);
      throw new KvDbConnectionException(errMessage);
    }
  }
}

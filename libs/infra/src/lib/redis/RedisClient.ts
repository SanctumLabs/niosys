import { injectable } from 'inversify';
import { createClient, RedisClientType, createCluster, RedisClusterType } from 'redis';
import config from '@envConfig';
import logger from '@logger';
import { RedisConnectionException, RedisException } from './exceptions';

const {
  redis: { host, port, user, password, db, useCluster, nodes },
} = config;

@injectable()
export default class RedisClient {
  private client: RedisClientType;
  private cluster: RedisClusterType;

  constructor() {
    const rootNodes = nodes.map((node) => ({
      url: `redis://${node.host}:${node.port}`
    }))

    this.cluster = createCluster({
      rootNodes,
      defaults:{
        username: user,
        password,
      }
    })
    
    // FIXME: username and password pair not working
    this.client = createClient({
      // username: user,
      // password,
      database: db as number,
      socket: {
        host,
        port: port as number,
      },
    });

    this.connect();
  }

  async connect() {
    try {
      if (useCluster) {
        const { isOpen } = this.cluster;
        if (!isOpen) {
          await this.cluster.connect()
          logger.debug(`RedisClient connected to cluster`);
        }
      } else {
        const { isOpen } = this.client;
        if (!isOpen) {
          await  this.client.connect()
          logger.debug(`RedisClient connected to ${host}:${port}`);
        }
      }
    } catch (error) {
      const errMessage = `Failed to connect to redis ${useCluster ? 'cluster': `${host}:${port}`}`;
      logger.error(errMessage, error);
      throw new RedisConnectionException(errMessage);
    }
  }

  async disconnect() {
    try {
      if (useCluster) {
        await this.cluster.quit();
      } else {
        await this.client.quit()
      }
    } catch (error) {
      const errMessage = `Failed to disconnect from redis ${useCluster ? 'cluster' : `server ${host}:${port}`}`;
      logger.error(errMessage, error);
      throw new RedisConnectionException(errMessage);
    }
  }

  async set(key: string | Buffer, value: string | Buffer) {
    try {
      if (useCluster) {
        await this.cluster.set(key, value);
      } else {
        await this.client.set(key, value)
      }
    } catch (error) {
      const errMessage = `Failed to set key ${key} for value ${value} in redis`;
      logger.error(errMessage, error);
      throw new RedisException(errMessage);
    }
  }

  async get(key: string | Buffer): Promise<string | Buffer | null> {
    try {
      if (useCluster) {
        return await this.cluster.get(key);
      } else {
        return await this.client.get(key)
      }
    } catch (error) {
      const errMessage = `Failed to get value for key ${key}.`;
      logger.error(errMessage, error);
      throw new RedisException(errMessage);
    }
  }
}

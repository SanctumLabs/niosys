import { injectable } from 'inversify';
import envConfig from '@envConfig';
import {
  EmailPreferenceModel,
  PushPreferenceModel,
  SmsPreferenceModel,
  UserPreferenceModel,
} from '@database';
import { ObjectLiteral, EntityTarget, MongoEntityManager, MongoRepository } from 'typeorm';
import configureDataSource from '../Datasource';
import DatabaseClient from '../DatabaseClient';

const {
  docdb: {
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
  synchronize?: boolean;
};

@injectable()
export default class MongoDbClient extends DatabaseClient {
  constructor(
    config: MongoDbClientConfig = {
      host,
      port: port as number,
      database: name,
      user: username,
      password,
      logging: logging as boolean,
      synchronize: false,
    },
  ) {
    super();
    const { host, port, database, user, password, logging, synchronize } = config;
    this.datasource = configureDataSource({
      host,
      port,
      database,
      username: user,
      password,
      logging,
      synchronize,
      entities: [
        UserPreferenceModel,
        EmailPreferenceModel,
        SmsPreferenceModel,
        PushPreferenceModel,
      ],
      migrations: [],
      subscribers: [],
      type: 'mongodb',
    });
  }

  override repository<T extends ObjectLiteral>(entity: EntityTarget<T>): MongoRepository<T> {
    return this.datasource.getMongoRepository(entity);
  }

  override manager(): MongoEntityManager {
    return this.datasource.mongoManager;
  }
}

import { injectable, unmanaged } from 'inversify';
import { UserModel, PhoneModel, EmailModel, DeviceModel } from '@database';
import env from '@envConfig';
import configureDataSource from '../Datasource';
import DatabaseClient from '../DatabaseClient';

const {
  db: { host, port, user, password, name, logging },
} = env;

type PostgresDbClientConfig = {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  logging: boolean;
  synchronize?: boolean;
};

@injectable()
export default class PostgresDbClient extends DatabaseClient {
  constructor(
    @unmanaged() config: PostgresDbClientConfig = {
      host,
      port: port as number,
      database: name,
      user,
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
      entities: [UserModel, DeviceModel, PhoneModel, EmailModel],
      migrations: [],
      subscribers: [],
      type: 'postgres',
    });
  }
}

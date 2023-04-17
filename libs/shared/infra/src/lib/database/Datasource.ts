import { DataSource } from 'typeorm';
import { BaseDataSourceOptions } from 'typeorm/data-source/BaseDataSourceOptions';
import { MongoConnectionOptions } from 'typeorm/driver/mongodb/MongoConnectionOptions';

type DatasourceOptions = {
  host: string;
  port: number;
  database: string;
  username: string;
  password: string;
  logging: boolean;
  synchronize?: boolean;
} & BaseDataSourceOptions;

export default function configureDataSource(options: DatasourceOptions): DataSource {
  const { host, port, database, username, password, type, logging, synchronize, entities } =
    options;

  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  return new DataSource({
    ...options,
    host,
    port,
    database,
    username,
    password,
    logging,
    synchronize,
    type,
    entities,
  });
}

export function configureMongoDataSource(options: MongoConnectionOptions): DataSource {
  const { host, port, database, username, password, type, logging, synchronize, entities } =
    options;

  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  return new DataSource({
    ...options,
    host,
    port,
    database,
    username,
    password,
    logging,
    synchronize,
    type,
    entities,
  });
}

import { DataSource } from 'typeorm';
import dbConfig from '@dbConfig';
import { UserModel } from '@database/users/User.model';
import { DeviceModel } from '@database/devices/Device.model';
import { CountryModel } from '@database/countries/Country.model';

const { type, host, port, user, password, name, logging } = dbConfig;

export default new DataSource({
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  type,
  host,
  port: port as number,
  username: user,
  password,
  database: name,
  synchronize: true,
  logging: logging as boolean,
  entities: [UserModel, DeviceModel, CountryModel],
  migrations: [],
  subscribers: [],
});

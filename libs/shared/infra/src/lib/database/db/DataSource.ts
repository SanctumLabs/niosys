import { DataSource } from 'typeorm';
import env from '@envConfig';
import { UserModel } from 'database/src/lib/users/User.model';
import { DeviceModel } from 'database/src/lib/devices/Device.model';

const {
  db: { type, host, port, user, password, name, logging },
} = env;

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
  entities: [UserModel, DeviceModel],
  migrations: [],
  subscribers: [],
});

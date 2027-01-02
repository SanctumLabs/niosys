/**
 * TypeORM data source used by the migration commands (`yarn db:migrate`, `yarn db:migrate:revert`,
 * `yarn db:migrate:generate`). It reads the same DB_* environment variables and defaults as the API.
 */
// Load .env before the DB_* settings are read, as the API does
import 'dotenv/config';
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import db from '../../config/src/lib/env/db';
import UserModel from './lib/users/User.model';
import EmailModel from './lib/users/Email.model';
import PhoneModel from './lib/users/Phone.model';
import DeviceModel from './lib/devices/Device.model';

export default new DataSource({
  type: 'postgres',
  host: db.host,
  port: Number(db.port),
  database: db.name,
  username: db.user,
  password: db.password,
  entities: [UserModel, EmailModel, PhoneModel, DeviceModel],
  migrations: [`${__dirname}/migrations/*.{ts,js}`],
  synchronize: false,
});

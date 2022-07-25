import { DataSource } from 'typeorm';
import dbConfig from '@dbConfig';
import env from '@envConfig';
import { UserModel } from '@database/users/User.model';
import { DeviceModel } from '@database/devices/Device.model';
import { CountryModel } from '@database/countries/Country.model';

const { type, host, port, user, password, name } = dbConfig;
const { environment } = env;

export default new DataSource({
    // @ts-ignore
    type,
    host,
    port: port as number,
    username: user,
    password,
    database: name,
    synchronize: true,
    logging: environment === 'development',
    entities: [UserModel, DeviceModel, CountryModel],
    migrations: [],
    subscribers: [],
});

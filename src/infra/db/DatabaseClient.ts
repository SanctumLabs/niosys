import { injectable } from 'inversify';
import logger from '@logger';
import { DataSource, EntityTarget, Repository } from 'typeorm';
import dbConfig from '@dbConfig';
import env from '@envConfig';
import { UserModel } from '@database/users/User.model';
import { DeviceModel } from '@database/devices/Device.model';
import { CountryModel } from '@database/countries/Country.model';

const {
    type,
    host,
    port,
    user,
    password,
    name
} = dbConfig;
const {
    environment
} = env;

@injectable()
export default class DatabaseClient {
    private dbClient: DataSource;

    constructor() {
        this.dbClient = new DataSource({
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
    }

    repository<T>(entity: EntityTarget<T>): Repository<T> {
        return this.dbClient.getRepository(entity)
    }

    async connect() {
        try {
            await this.dbClient.initialize()
            logger.debug('DatabaseClient connected');
        } catch (error) {
            logger.error(`DatabaseClient failed to connect. Err: ${error}`);
            throw new Error(error);
        }
    }

    async disconnect() {
        logger.debug('DatabaseClient Failed to connect, disconnecting');
        try {
            await this.dbClient.destroy()
        } catch (error) {
            logger.error(`Failed to close connection to database ${error}`)
        }
    }
}

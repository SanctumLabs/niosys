import { DeleteResult, FindOneOptions, FindOptionsWhere, ObjectID, Repository, UpdateResult } from 'typeorm';
import { inject, injectable } from 'inversify';
import types from '@di/modules';
import DeviceModel from './Device.model';
import PostgresDbClient from '@postgresDbClient';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';

@injectable()
export default class DeviceDatabaseRepository {
  private dbClient: PostgresDbClient;
  private deviceRepo: Repository<DeviceModel>;

  constructor(@inject(types.PostgresDbClient) databaseClient: PostgresDbClient  ) {
    this.dbClient = databaseClient;
    this.deviceRepo = this.dbClient.repository(DeviceModel);
  }

  async save(device: DeviceModel): Promise<DeviceModel> {
    return await this.deviceRepo.save(device);
  }

  async findOne(options: FindOneOptions<DeviceModel>): Promise<DeviceModel | null> {
    return await this.deviceRepo.findOne(options);
  }

  async findOneBy(options: FindOptionsWhere<DeviceModel>): Promise<DeviceModel | null> {
    return await this.deviceRepo.findOneBy(options);
  }

  async findBy(options: FindOptionsWhere<DeviceModel>): Promise<DeviceModel[]> {
    return await this.deviceRepo.findBy(options);
  }

  async update(
    criteria:
      | string
      | number
      | FindOptionsWhere<DeviceModel>
      | Date
      | ObjectID
      | string[]
      | number[]
      | Date[]
      | ObjectID[],
    partialEntity: QueryDeepPartialEntity<DeviceModel>,
  ): Promise<UpdateResult> {
    return await this.deviceRepo.update(criteria, partialEntity);
  }

  async delete(
    criteria:
      | string
      | number
      | FindOptionsWhere<DeviceModel>
      | Date
      | ObjectID
      | string[]
      | number[]
      | Date[]
      | ObjectID[]
  ): Promise<DeleteResult> {
    return await this.deviceRepo.delete(criteria)
  }
}

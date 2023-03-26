import { FindOneOptions, FindOptionsWhere, Repository } from 'typeorm';
import { inject, injectable } from 'inversify';
import types from '@di/modules';
import { DeviceModel } from './Device.model';
import DatabaseClient from '@dbClient';

@injectable()
export default class DeviceDatabaseRepository {
  private dbClient: DatabaseClient;
  private deviceRepo: Repository<DeviceModel>;

  constructor(@inject(types.DatabaseClient) databaseClient: DatabaseClient) {
    this.dbClient = databaseClient;
    this.deviceRepo = this.dbClient.repository(DeviceModel);
  }

  async save(device: DeviceModel): Promise<DeviceModel> {
    return await this.deviceRepo.save(device)
  }

  async findOne(options: FindOneOptions<DeviceModel>): Promise<DeviceModel | null> {
    return await this.deviceRepo.findOne(options);    
  }

  async findOneBy(options: FindOptionsWhere<DeviceModel>): Promise<DeviceModel | null> {
    return await this.deviceRepo.findOneBy(options);    
  }

  async findBy(options: FindOptionsWhere<DeviceModel>): Promise<DeviceModel[]> {
    return await this.deviceRepo.findBy(options)
  }  
}

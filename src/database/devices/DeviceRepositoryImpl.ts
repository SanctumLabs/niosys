import { Repository } from "typeorm";
import { inject, injectable } from "inversify";
import DeviceRepository from "@core/domain/devices/DeviceRepository";
import DatabaseClient from "@infra/db";
import types from '@di/modules';
import { DeviceModel } from "./Device.model";
import { UserDevice } from "@core/domain/devices/entities";

@injectable()
export default class DeviceRepositoryImpl implements DeviceRepository {
  private dbClient: DatabaseClient;
  private repo: Repository<DeviceModel>;

  constructor(@inject(types.DatabaseClient) databaseClient: DatabaseClient) {
    this.dbClient = databaseClient;
    this.repo = this.dbClient.repository(DeviceModel);
  }

  findById(id: string): Promise<UserDevice> {
        throw new Error("Method not implemented.");
    }
    
    findAllByType(type: string): Promise<UserDevice[]> {
        throw new Error("Method not implemented.");
    }
    
    findByToken(token: string): Promise<UserDevice> {
        throw new Error("Method not implemented.");
    }
    
    create(user: UserDevice): Promise<UserDevice> {
        throw new Error("Method not implemented.");
    }
    
    updateInfo(user: UserDevice): Promise<UserDevice> {
        throw new Error("Method not implemented.");
    }
    
    remove(user: UserDevice): Promise<void> {
        throw new Error("Method not implemented.");
    }
    
    exists(t: UserDevice): Promise<boolean> {
        throw new Error("Method not implemented.");
    }
    
    delete(t: UserDevice): Promise<any> {
        throw new Error("Method not implemented.");
    }
    
    getById(id: string | number): Promise<UserDevice> {
        throw new Error("Method not implemented.");
    }
    
    save(t: UserDevice): Promise<any> {
        throw new Error("Method not implemented.");
    }
    
    update(t: UserDevice): Promise<UserDevice> {
        throw new Error("Method not implemented.");
    }
}

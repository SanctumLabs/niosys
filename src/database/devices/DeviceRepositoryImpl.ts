import { Repository } from 'typeorm';
import { inject, injectable } from 'inversify';
import DeviceRepository from '@core/domain/devices/DeviceRepository';
import DatabaseClient from '@infra/db';
import types from '@di/modules';
import { UserDevice } from '@core/domain/devices/entities';
import logger from '@logger';
import { DeviceModel } from './Device.model';
import DeviceMapper from './Mapper';
import { UserModel } from '@database/users/User.model';

@injectable()
export default class DeviceRepositoryImpl implements DeviceRepository {
  private dbClient: DatabaseClient;
  private repo: Repository<DeviceModel>;
  private userRepo: Repository<UserModel>;

  constructor(@inject(types.DatabaseClient) databaseClient: DatabaseClient) {
    this.dbClient = databaseClient;
    this.repo = this.dbClient.repository(DeviceModel);
    this.userRepo = this.dbClient.repository(UserModel);
  }

  async findById(id: string): Promise<UserDevice | null> {
    try {
      const device = await this.repo.findOne({
        where: {
          deviceId: id,
        },
        relations: {
          user: true,
        },
      });

      if (device) {
        return DeviceMapper.toDomain(device);
      }
      return null;
    } catch (error) {
      logger.error(`Failed to get device by id ${id}`, error);
      throw new Error(`Failed to find device by id ${id}`);
    }
  }

  findAllByType(type: string): Promise<UserDevice[]> {
    throw new Error('Method not implemented.');
  }

  findByToken(token: string): Promise<UserDevice> {
    throw new Error('Method not implemented.');
  }

  async create(device: UserDevice): Promise<UserDevice | null> {
    try {
      const { id, userId, token, type, lastLoggedInAt } = device;

      const userEntity = await this.userRepo.findOne({
        where: {
          uid: userId,
        },
        relations: {
          devices: true,
        },
      });

      if (userEntity) {
        const deviceEntity = new DeviceModel();
        deviceEntity.deviceId = id;
        deviceEntity.token = token;
        deviceEntity.type = type;
        deviceEntity.lastLoggedInAt = lastLoggedInAt;
        deviceEntity.user = userEntity;

        const savedDevice = await this.repo.save(deviceEntity);
        return DeviceMapper.toDomain(savedDevice);
      }
      return null;
    } catch (error) {
      logger.error(`Failed to create user device ${device}`, error);
      throw new Error(`Failed to create user device ${device}`);
    }
  }

  updateInfo(user: UserDevice): Promise<UserDevice> {
    throw new Error('Method not implemented.');
  }

  remove(user: UserDevice): Promise<void> {
    throw new Error('Method not implemented.');
  }

  async exists(userDevice: UserDevice): Promise<boolean> {
    try {
      const device = await this.repo.findOneBy({
        token: userDevice.token,
      });
      return device !== null;
    } catch (error) {
      logger.error(
        `Failed to check existence of device ${JSON.stringify(userDevice)}. Error: ${error}`,
      );
      throw new Error(`Failed to check existence of device ${userDevice.token}`);
    }
  }

  delete(t: UserDevice): Promise<any> {
    throw new Error('Method not implemented.');
  }

  getById(id: string | number): Promise<UserDevice> {
    throw new Error('Method not implemented.');
  }

  save(t: UserDevice): Promise<any> {
    throw new Error('Method not implemented.');
  }

  update(t: UserDevice): Promise<UserDevice> {
    throw new Error('Method not implemented.');
  }
}

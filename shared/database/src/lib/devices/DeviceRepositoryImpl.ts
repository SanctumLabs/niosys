import { inject, injectable } from 'inversify';
import types from '@di/modules';
import logger from '@logger';
import DeviceModel from './Device.model';
import { mapDeviceModelToUserDevice } from './Mapper';
import { UserDevice, DeviceRepository } from '@domain';
import DatabaseRepository from '../DatabaseRepository';
import UserModel from '../users/User.model';

@injectable()
export default class DeviceRepositoryImpl implements DeviceRepository {
  private deviceRepo: DatabaseRepository<DeviceModel>;
  private userRepo: DatabaseRepository<UserModel>;

  constructor(
    @inject(types.UserDatabaseRepository) userDatabaseRepo: DatabaseRepository<UserModel>,
    @inject(types.DeviceDatabaseRepository) deviceDatabaseRepo: DatabaseRepository<DeviceModel>,
  ) {
    this.deviceRepo = deviceDatabaseRepo;
    this.userRepo = userDatabaseRepo;
    this.deviceRepo.setDbRepo(DeviceModel)
    this.userRepo.setDbRepo(UserModel);
  }

  async create(device: UserDevice): Promise<UserDevice> {
    const { id, userId, token, type, lastLoggedInAt } = device;

    // The stored row is needed (not a model rebuilt from the domain user) so the device gets the
    // user's database id as its foreign key.
    const userEntity = await this.userRepo.findOneBy({ uid: userId });

    if (!userEntity) {
      throw new Error(`User ${userId} does not exist`);
    }

    try {

      const deviceEntity = new DeviceModel();
      deviceEntity.deviceId = id;
      deviceEntity.token = token;
      deviceEntity.type = type;
      deviceEntity.lastLoggedInAt = lastLoggedInAt;
      deviceEntity.user = userEntity;

      await this.deviceRepo.save(deviceEntity);
      return device;
    } catch (error) {
      logger.error(`Failed to create user device ${device.token}`, error);
      throw new Error(`Failed to create user device ${device.token}`);
    }
  }

  async findById(id: string): Promise<UserDevice | null> {
    try {
      const device = await this.deviceRepo.findOne({
        where: {
          deviceId: id,
        },
        relations: {
          user: true,
        },
      });

      if (device) {
        return mapDeviceModelToUserDevice(device);
      }
      return null;
    } catch (error) {
      logger.error(`Failed to get device by id ${id}`, error);
      throw new Error(`Failed to find device by id ${id}`);
    }
  }

  async findAllByType(type: string): Promise<UserDevice[]> {
    try {
      const devices = await this.deviceRepo.findBy({ type });

      return devices.map((device) => mapDeviceModelToUserDevice(device));
    } catch (error) {
      logger.error(`Failed to get devices by type ${type}`, error);
      throw new Error(`Failed to retrieve devices by type ${type}`);
    }
  }

  async findByToken(token: string): Promise<UserDevice | null> {
    try {
      const device = await this.deviceRepo.findOne({
        where: {
          token,
        },
        relations: {
          user: true,
        },
      });

      if (device) {
        return mapDeviceModelToUserDevice(device);
      }
      return null;
    } catch (error) {
      logger.error(`Failed to get device by token ${token}`, error);
      throw new Error(`Failed to retrieve device by token ${token}`);
    }
  }

  async updateInfo(userDevice: UserDevice): Promise<UserDevice> {
    const { id, lastLoggedInAt, token } = userDevice;

    const device = await this.deviceRepo.findOneBy({
      deviceId: id,
    });

    if (!device) {
      throw new Error(`Device ${id} does not exist`);
    }

    try {
      device.lastLoggedInAt = lastLoggedInAt;
      device.token = token;

      const updateResult = await this.deviceRepo.update(
        {
          deviceId: id,
        },
        device,
      );

      if (updateResult.affected === 0) {
        logger.warn(`No Device has been updated`, updateResult);
      }

      return userDevice;
    } catch (error) {
      logger.error(`Failed to update device ${id} info`, error);
      throw new Error(`Failed to update user device ${id}`);
    }
  }

  async remove(userDevice: UserDevice): Promise<void> {
    const { id } = userDevice;

    const device = await this.deviceRepo.findOneBy({
      deviceId: id,
    });

    if (!device) {
      throw new Error(`Device ${id} does not exist`);
    }

    try {
      const deleteResult = await this.deviceRepo.delete({ deviceId: id });

      if (deleteResult.affected === 0) {
        logger.warn(`No Device has been deleted`, deleteResult);
      }
    } catch (error) {
      logger.error(`Failed to remove device ${id} info`, error);
      throw new Error(`Failed to remove user device ${id}`);
    }
  }

  async exists(userDevice: UserDevice): Promise<boolean> {
    try {
      const device = await this.deviceRepo.findOneBy({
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

  async delete(t: UserDevice): Promise<any> {
    return await this.remove(t);
  }

  async save(t: UserDevice): Promise<UserDevice | null> {
    return await this.create(t);
  }

  async update(t: UserDevice): Promise<UserDevice> {
    return await this.updateInfo(t);
  }
}

import 'reflect-metadata';
import { inject, injectable } from 'inversify';
import { Repository } from 'typeorm';
import { User } from '@core/domain/users/entities';
import UserRepository from '@core/domain/users/UserRepository';
import DatabaseClient from '@infra/db';
import types from '@di/modules';
import { UserModel } from './User.model';
import logger from '@logger';
import { DeviceModel } from '@database/devices/Device.model';
import UserMapper from './Mapper';

@injectable()
export default class UserRepositoryImpl implements UserRepository {
  private dbClient: DatabaseClient;
  private repo!: Repository<UserModel>;
  private deviceRepo!: Repository<DeviceModel>;

  constructor(@inject(types.DatabaseClient) databaseClient: DatabaseClient) {
    this.dbClient = databaseClient;
    this.repo = this.dbClient.repository(UserModel);
    this.deviceRepo = this.dbClient.repository(DeviceModel);
  }

  async create(user: User): Promise<User> {
    try {
      const { id, firstName, middleName, lastName, email, phoneNumber, devices } = user;

      const userEntity = new UserModel();
      userEntity.uid = id.toValue();
      userEntity.firstname = firstName.value;
      userEntity.middlename = middleName ? middleName.value : undefined;
      userEntity.lastname = lastName.value;
      userEntity.email = email.value;
      userEntity.phoneNumber = phoneNumber ? phoneNumber.value : undefined;

      const deviceEntities = devices.map(({ id, token, type }) => {
        const deviceEntity = new DeviceModel();
        deviceEntity.deviceId = id;
        deviceEntity.token = token;
        deviceEntity.type = type;
        deviceEntity.user = userEntity;
        deviceEntity.lastLoggedInAt = new Date();
        return deviceEntity;
      });
      userEntity.devices = deviceEntities;

      const savedUser = await this.repo.save(userEntity);
      return UserMapper.toDomain(savedUser);
    } catch (error) {
      logger.error(`Failed to create user ${user}`, error);
      throw new Error(`Failed to create user ${user}`);
    }
  }

  async findById(id: string): Promise<User | null> {
    try {
      const user = await this.repo.findOne({
        where: {
          uid: id,
        },
        relations: {
          devices: true,
        },
      });

      if (user) {
        return UserMapper.toDomain(user);
      }
      return null;
    } catch (error) {
      logger.error(`Failed to get user by id ${id}`, error);
      throw new Error(`Failed to find user by id ${id}`);
    }
  }

  findByEmail(email: string): Promise<User> {
    throw new Error('Method not implemented.');
  }

  findByUsername(username: string): Promise<User> {
    throw new Error('Method not implemented.');
  }

  updateInfo(user: User): Promise<User> {
    throw new Error('Method not implemented.');
  }

  remove(user: User): Promise<void> {
    throw new Error('Method not implemented.');
  }

  async exists(u: User): Promise<boolean> {
    try {
      const user = await this.repo.findOneBy({
        email: u.email.value,
      });
      return user !== null;
    } catch (error) {
      logger.error(`Failed to check existence of user ${JSON.stringify(u)}. Error: ${error}`);
      throw new Error(`Failed to check existence of user ${u.email}`);
    }
  }

  delete(t: User): Promise<any> {
    throw new Error('Method not implemented.');
  }

  getById(id: string | number): Promise<User> {
    throw new Error('Method not implemented.');
  }

  save(t: User): Promise<any> {
    throw new Error('Method not implemented.');
  }

  update(t: User): Promise<User> {
    throw new Error('Method not implemented.');
  }
}

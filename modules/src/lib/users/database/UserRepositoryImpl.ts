import 'reflect-metadata';
import { inject, injectable } from 'inversify';
import { In, Repository } from 'typeorm';
import { User } from '@modules/users/domain/entities';
import types from '@di/modules';
import { UserModel } from './User.model';
import logger from '@logger';
import { DeviceModel } from '@modules/devices/database/Device.model';
import UserMapper from './Mapper';
import { PhoneModel } from '@modules/users/database/Phone.model';
import { EmailModel } from '@modules/users/database/Email.model';
import UserRepository from '../domain/UserRepository';
import DatabaseClient from '@infra/database/db';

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
      const { id, firstName, middleName, lastName, emails, phoneNumbers, devices } = user;

      const userEntity = new UserModel();
      userEntity.uid = id.toValue();
      userEntity.firstName = firstName.value;
      userEntity.middleName = middleName ? middleName.value : undefined;
      userEntity.lastName = lastName.value;

      userEntity.emails = emails.map(({ value, isPrimary }) => {
        const emailEntity = new EmailModel();
        emailEntity.address = value;
        emailEntity.isPrimary = isPrimary;
        emailEntity.user = userEntity;
        return emailEntity;
      });

      const phoneEntities = phoneNumbers
        ? phoneNumbers?.map(({ isPrimary, value }) => {
            const phoneEntity = new PhoneModel();
            phoneEntity.isPrimary = isPrimary;
            phoneEntity.number = value;
            phoneEntity.user = userEntity;
            return phoneEntity;
          })
        : [];
      userEntity.phones = phoneEntities;

      userEntity.devices = devices.map(({ id, token, type }) => {
        const deviceEntity = new DeviceModel();
        deviceEntity.deviceId = id;
        deviceEntity.token = token;
        deviceEntity.type = type;
        deviceEntity.user = userEntity;
        deviceEntity.lastLoggedInAt = new Date();
        return deviceEntity;
      });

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
          emails: true,
          phones: true,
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

  async findByEmail(email: string): Promise<User | null> {
    try {
      const user = await this.repo.findOneBy({
        emails: In([email]),
      });

      if (user) {
        return UserMapper.toDomain(user);
      }
      return null;
    } catch (error) {
      logger.error(`Failed to get user by email ${email}`, error);
      throw new Error(`Failed to find user by email ${email}`);
    }
  }

  async exists(user: User): Promise<boolean> {
    try {
      const existingUser = await this.repo.findOneBy({
        uid: user.uid,
      });
      return existingUser !== null;
    } catch (error) {
      logger.error(`Failed to check existence of user ${JSON.stringify(user)}. Error: ${error}`);
      throw new Error(`Failed to check existence of user ${user.id}`);
    }
  }

  async delete(user: User): Promise<void> {
    try {
      await this.repo.delete({ uid: user.uid });
    } catch (error) {
      logger.error(`Failed to delete user ${JSON.stringify(user)}. Error: ${error}`);
      throw new Error(`Failed to delete user ${user.uid}`);
    }
  }

  async save(user: User): Promise<User> {
    return await this.create(user);
  }

  async update(user: User): Promise<User> {
    try {
      const existingUser = await this.repo.findOne({
        where: {
          uid: user.uid,
        },
        relations: {
          devices: true,
          emails: true,
          phones: true,
        },
      });

      if (!existingUser) {
        throw new Error(`Failed to update user ${user.id}. User Not found`);
      }

      await this.repo.update(
        { uid: user.uid },
        {
          ...existingUser,
          firstName: user.firstName.value,
          middleName: user.middleName?.value,
          lastName: user.lastName.value,
          // TODO: perform updates on emails, phone numbers and devices where applicable
        },
      );

      return user;
    } catch (error) {
      logger.error(`Failed to update user ${JSON.stringify(user)}. Error: ${error}`);
      throw new Error(`Failed to update user ${user.uid}`);
    }
  }
}

import { inject, injectable } from 'inversify';
import { In } from 'typeorm';
import types from '@di/modules';
import UserModel from './User.model';
import logger from '@logger';
import { mapFromUserModelToUser, mapFromUserToUserModel } from './Mapper';
import { User, UserRepository } from '@domain';
import DatabaseRepository from '../DatabaseRepository';
import PhoneModel from './Phone.model';
import EmailModel from './Email.model';
import { DeviceModel } from '../devices';

@injectable()
export default class UserRepositoryImpl implements UserRepository {
  private userRepo: DatabaseRepository<UserModel>;

  constructor(@inject(types.UserDatabaseRepository) userRepo: DatabaseRepository<UserModel>) {
    this.userRepo = userRepo
  }

  async create(user: User): Promise<User> {
    try {
      const userEntity = mapFromUserToUserModel(user)

      await this.userRepo.save(userEntity);
      return user
    } catch (error) {
      logger.error(`Failed to create user ${user.id}`, error);
      throw new Error(`Failed to create user ${user.id}`);
    }
  }

  async findById(id: string): Promise<User | null> {
    try {
      const user = await this.userRepo.findOne({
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
        return mapFromUserModelToUser(user);
      }

      return null;
    } catch (error) {
      logger.error(`Failed to get user by id ${id}`, error);
      throw new Error(`Failed to find user by id ${id}.`);
    }
  }

  async findByEmail(email: string): Promise<User | null> {
    try {
      const user = await this.userRepo.findOne({
        where: {
          emails: {
            address: email,
          },
        },
        relations: {
          devices: true,
          emails: true,
          phones: true,
        }
      });

      if (user) {
        return mapFromUserModelToUser(user);
      }

      return null;
    } catch (error) {
      logger.error(`Failed to get user by email ${email}`, error);
      throw new Error(`Failed to find user by email ${email}`);
    }
  }

  async findByPhone(phone: string): Promise<User | null> {
    try {
      const user = await this.userRepo.findOne({
        where: {
          phones: {
            number: phone
          }
        },
        relations: {
          devices: true,
          emails: true,
          phones: true,
        }
      });

      if (user) {
        return mapFromUserModelToUser(user);
      }

      return null;
    } catch (error) {
      logger.error(`Failed to get user by phone ${phone}`, error);
      throw new Error(`Failed to find user by phone ${phone}`);
    }
  }

  async exists(user: User): Promise<boolean> {
    try {
      const existingUser = await this.userRepo.findOneBy({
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
      await this.userRepo.delete({ uid: user.uid });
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
      const existingUser = await this.userRepo.findOne({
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

      const { firstName, middleName, lastName, emails, phoneNumbers, devices } = user;

      existingUser.firstName = firstName
      existingUser.middleName = middleName
      existingUser.lastName = lastName

      existingUser.phones = phoneNumbers ? phoneNumbers.map(({ value, isPrimary }) => {
        const phoneModel = new PhoneModel()
        phoneModel.number = value;
        phoneModel.isPrimary = isPrimary
        return phoneModel;
      }) : existingUser.phones

      existingUser.emails = emails.map(({ value, isPrimary }) => {
        const email = new EmailModel()
        email.address = value
        email.isPrimary = isPrimary
        return email
      });

      const newDevices = devices.map(({ id, token, type, lastLoggedInAt }) => {
        const device = new DeviceModel()
        device.deviceId = id
        device.token = token;
        device.type = type;
        device.lastLoggedInAt = lastLoggedInAt
        return device;
      })

      existingUser.devices.push(...newDevices)

      await this.userRepo.queryBuilder()
        .update()
        .execute()

      await this.userRepo.update(
        { uid: user.id.toValue() },
        {
          ...existingUser,
        },
      );

      return user;
    } catch (error) {
      logger.error(`Failed to update user ${user.uid}. Error: ${error}`);
      throw new Error(`Failed to update user ${user.uid}`);
    }
  }
}

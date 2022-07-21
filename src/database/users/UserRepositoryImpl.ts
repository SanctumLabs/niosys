import { inject, injectable } from "inversify";
import { Repository } from "typeorm";
import { User } from "@core/domain/users/entities";
import UserRepository from "@core/domain/users/UserRepository";
import DatabaseClient from "@infra/db";
import types from '@di/modules';
import { UserModel } from "./User.model";
import logger from "@logger";
import UserMapper from "./Mapper";

@injectable()
export default class UserRepositoryImpl implements UserRepository {
  private dbClient: DatabaseClient;
  private repo: Repository<UserModel>;

  constructor(@inject(types.DatabaseClient) databaseClient: DatabaseClient) {
    this.dbClient = databaseClient;
    this.repo = this.dbClient.repository(UserModel)
  }

  async findById(id: string): Promise<User> {
    try {
      const user = await this.repo.findOneBy({
        uid: id
      })
      return UserMapper.toDomain(user)
    } catch (error) {
      logger.error(`Failed to get user by id ${id}`, error)
      return null
    }
  }

  findByEmail(email: string): Promise<User> {
    throw new Error("Method not implemented.");
  }

  findByUsername(username: string): Promise<User> {
    throw new Error("Method not implemented.");
  }

  create(user: User): Promise<User> {
    throw new Error("Method not implemented.");
  }

  updateInfo(user: User): Promise<User> {
    throw new Error("Method not implemented.");
  }

  remove(user: User): Promise<void> {
    throw new Error("Method not implemented.");
  }

  exists(t: User): Promise<boolean> {
    throw new Error("Method not implemented.");
  }

  delete(t: User): Promise<any> {
    throw new Error("Method not implemented.");
  }

  getById(id: string | number): Promise<User> {
    throw new Error("Method not implemented.");
  }

  save(t: User): Promise<any> {
    throw new Error("Method not implemented.");
  }

  update(t: User): Promise<User> {
    throw new Error("Method not implemented.");
  }
}
  
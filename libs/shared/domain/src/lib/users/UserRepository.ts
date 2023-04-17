/* eslint-disable no-unused-vars */
import { Repository } from '@core';
import { User } from '../entities';

export default interface UserRepository extends Repository<User> {
  findById(id: string): Promise<User | null>;

  findByEmail(email: string): Promise<User | null>;

  findByPhone(phone: string): Promise<User | null>;

  create(user: User): Promise<User>;
}

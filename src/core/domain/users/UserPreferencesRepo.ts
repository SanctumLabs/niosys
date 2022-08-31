/* eslint-disable no-unused-vars */
import Repository from '@core/adapters/Repository';
import { User } from './entities';

export default interface UserPreferencesRepo extends Repository<User> {
  findById(id: string): Promise<User | null>;

  findByEmail(email: string): Promise<User>;

  findByUsername(username: string): Promise<User>;

  create(user: User): Promise<User>;

  updateInfo(user: User): Promise<User>;

  remove(user: User): Promise<void>;
}

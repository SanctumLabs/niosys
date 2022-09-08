import types from '@di/modules';
import UserPreferences from '@core/domain/users/entities/UserPreferences';
import UserPreferencesRepo from '@core/domain/users/UserPreferencesRepo';
import { inject, injectable } from 'inversify';
import KvDbClient from '@infra/kvdb';

@injectable()
export default class UserPreferencesRepoImpl implements UserPreferencesRepo {
  private readonly dbClient: KvDbClient;

  constructor(@inject(types.KvDbClient) databaseClient: KvDbClient) {
    this.dbClient = databaseClient;
  }

  async findById(id: string): Promise<UserPreferences | null> {
    throw new Error('Method not implemented.');
  }

  async create(userPrefs: UserPreferences): Promise<UserPreferences> {
    throw new Error('Method not implemented.');
  }

  async updateInfo(userPrefs: UserPreferences): Promise<UserPreferences> {
    throw new Error('Method not implemented.');
  }

  async remove(userPrefs: UserPreferences): Promise<void> {
    throw new Error('Method not implemented.');
  }

  async exists(t: UserPreferences): Promise<boolean> {
    throw new Error('Method not implemented.');
  }

  async delete(t: UserPreferences): Promise<unknown> {
    throw new Error('Method not implemented.');
  }

  async save(t: UserPreferences): Promise<unknown> {
    throw new Error('Method not implemented.');
  }

  async update(t: UserPreferences): Promise<UserPreferences> {
    throw new Error('Method not implemented.');
  }
}

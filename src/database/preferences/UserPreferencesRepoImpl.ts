import types from '@di/modules';
import UserPreferences from '@core/domain/users/entities/UserPreferences';
import UserPreferencesRepo from '@core/domain/users/UserPreferencesRepo';
import { inject, injectable } from 'inversify';

@injectable()
export default class UserPreferencesRepoImpl implements UserPreferencesRepo {
  constructor(@inject(types.DatabaseClient) databaseClient: DatabaseClient) {
    this.dbClient = databaseClient;
  }

  findById(id: string): Promise<UserPreferences | null> {
    throw new Error('Method not implemented.');
  }
  create(userPrefs: UserPreferences): Promise<UserPreferences> {
    throw new Error('Method not implemented.');
  }
  updateInfo(userPrefs: UserPreferences): Promise<UserPreferences> {
    throw new Error('Method not implemented.');
  }
  remove(userPrefs: UserPreferences): Promise<void> {
    throw new Error('Method not implemented.');
  }
  exists(t: UserPreferences): Promise<boolean> {
    throw new Error('Method not implemented.');
  }
  delete(t: UserPreferences): Promise<unknown> {
    throw new Error('Method not implemented.');
  }
  save(t: UserPreferences): Promise<unknown> {
    throw new Error('Method not implemented.');
  }
  update(t: UserPreferences): Promise<UserPreferences> {
    throw new Error('Method not implemented.');
  }
}

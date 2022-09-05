/* eslint-disable no-unused-vars */
import Repository from '@core/adapters/Repository';
import UserPreferences from './entities/UserPreferences';

export default interface UserPreferencesRepo extends Repository<UserPreferences> {
  findById(id: string): Promise<UserPreferences | null>;

  create(userPrefs: UserPreferences): Promise<UserPreferences>;

  updateInfo(userPrefs: UserPreferences): Promise<UserPreferences>;

  remove(userPrefs: UserPreferences): Promise<void>;
}

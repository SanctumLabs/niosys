/* eslint-disable no-unused-vars */
import { Repository } from '@core';
import { UserPreferences } from '../entities';

export default interface UserPreferencesRepo extends Repository<UserPreferences> {
  /** Finds a user's preferences by the user's id; null when the user has none. One document per user. */
  findById(userId: string): Promise<UserPreferences | null>;

  create(userPrefs: UserPreferences): Promise<UserPreferences>;

  updateInfo(userPrefs: UserPreferences): Promise<UserPreferences>;

  remove(userPrefs: UserPreferences): Promise<void>;
}

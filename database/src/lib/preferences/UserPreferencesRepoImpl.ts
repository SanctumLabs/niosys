import { inject, injectable } from 'inversify';
import types from '@di/modules';
import { UserPreferences, UserPreferencesRepo } from '@domain';
import logger from '@logger';
import UserPreferenceModel from './UserPreference.model';
import DatabaseRepository from '../DatabaseRepository';
import { mapFromUserPrefsModelToUserPrefs, mapFromUserPrefsToUserPrefsModel } from './mapper';

@injectable()
export default class UserPreferencesRepoImpl implements UserPreferencesRepo {
  private repository: DatabaseRepository<UserPreferenceModel>;

  constructor(
    @inject(types.UserPrefsDatabaseRepository) prefsRepo: DatabaseRepository<UserPreferenceModel>,
  ) {
    this.repository = prefsRepo;
  }

  async create(userPrefs: UserPreferences): Promise<UserPreferences> {
    try {
      const preferencesModel = mapFromUserPrefsToUserPrefsModel(userPrefs);

      await this.repository.save(preferencesModel);
      return userPrefs;
    } catch (error) {
      logger.error(`Failed to create user preferences for user ${userPrefs.userId}`, error);
      throw new Error(`Failed to create user preferences for user ${userPrefs.userId}`);
    }
  }

  async findById(id: string): Promise<UserPreferences | null> {
    try {
      const userPrefs = await this.repository.findOneBy({
        identifier: id,
      });

      if (!userPrefs) {
        throw new Error(`UserPreferences ${id} does not exist`);
      }

      return mapFromUserPrefsModelToUserPrefs(userPrefs);
    } catch (error) {
      logger.error(`Failed to find user preference ${id}`, error);
      throw new Error(`Failed to find user preferences ${id}`);
    }
  }

  async updateInfo(userPrefs: UserPreferences): Promise<UserPreferences> {
    throw new Error('Method not implemented.');
  }

  async remove(userPrefs: UserPreferences): Promise<void> {
    throw new Error('Method not implemented.');
  }

  async exists(userPrefs: UserPreferences): Promise<boolean> {
    throw new Error('Method not implemented.');
  }

  async delete(userPrefs: UserPreferences): Promise<unknown> {
    throw new Error('Method not implemented.');
  }

  async save(userPrefs: UserPreferences): Promise<unknown> {
    throw new Error('Method not implemented.');
  }

  async update(userPrefs: UserPreferences): Promise<UserPreferences> {
    throw new Error('Method not implemented.');
  }
}

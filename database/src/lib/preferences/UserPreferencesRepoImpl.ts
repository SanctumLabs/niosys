import { inject, injectable } from 'inversify';
import types from '@di/modules';
import { UserPreferences, UserPreferencesRepo } from '@domain';
import logger from '@logger';
import UserPreferenceModel from './UserPreference.model';
import { mapFromUserPrefsModelToUserPrefs, mapFromUserPrefsToUserPrefsModel } from './mapper';
import MongoDbClient from '@mongoDbClient';
import { Collection } from 'mongodb';

@injectable()
export default class UserPreferencesRepoImpl implements UserPreferencesRepo {
  private repository: Collection<UserPreferenceModel>;

  constructor(@inject(types.MongoDbClient) mongoClient: MongoDbClient, repositoryName: string = 'user_preferences') {
    this.repository = mongoClient.repository<UserPreferenceModel>(repositoryName);
  }

  async create(userPrefs: UserPreferences): Promise<UserPreferences> {
    try {
      const preferencesModel = mapFromUserPrefsToUserPrefsModel(userPrefs);

      await this.repository.insertOne(preferencesModel);
      return userPrefs;
    } catch (error) {
      logger.error(`Failed to create user preferences for user ${userPrefs.userId}`, error);
      throw new Error(`Failed to create user preferences for user ${userPrefs.userId}`);
    }
  }

  async findById(id: string): Promise<UserPreferences | null> {
    try {
      const userPrefs = await this.repository.findOne({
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
    try {
      const userPreference = await this.repository.findOne({
        identifier: userPrefs.id
      })

      if (!userPreference) {
        throw new Error(`User Preference ${userPrefs} does not exist`);
      }

      // this.repository.updateOne()

      // userPreference.emailPrefs
      // userPreference.smsPrefs
      // userPreference.pushPrefs
      return userPrefs;
    } catch (error) {
      logger.error(`Failed to update user preferences ${userPrefs}`, error)
      throw new Error(`Failed to find update user ${userPrefs.userId} preference`);
    }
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

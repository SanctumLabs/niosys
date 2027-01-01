import { inject, injectable } from 'inversify';
import types from '@di/modules';
import { UserPreferences, UserPreferencesRepo } from '@domain';
import logger from '@logger';
import UserPreferenceModel from './UserPreference.model';
import { mapFromUserPrefsModelToUserPrefs, mapFromUserPrefsToUserPrefsModel } from './mapper';
import DocumentRepository from '../DocumentRepository';
import { convertArrayToMap } from '@utils';

/**
 * One preferences document per user: a unique index on uid, created once per process before the first
 * write (createIndex is a no-op when the index already exists). Creating it fails if duplicate uids exist.
 */
let uidIndex: Promise<string> | undefined;

@injectable()
export default class UserPreferencesRepoImpl implements UserPreferencesRepo {
  private repository: DocumentRepository<UserPreferenceModel>;

  constructor(@inject(types.UserPrefsDatabaseRepository) repository: DocumentRepository<UserPreferenceModel>) {
    this.repository = repository;
    this.repository.setCollection("user_preferences")
  }

  private ensureUidIndex(): Promise<string> {
    if (!uidIndex) {
      uidIndex = this.repository
        .createIndex({ uid: 1 }, { unique: true, name: 'uid_unique' })
        .catch((error) => {
          uidIndex = undefined;
          throw error;
        });
    }
    return uidIndex;
  }

  /**
   * Upserts on uid, so concurrent first-time writes for one user leave a single document (with the unique
   * index, MongoDB retries the upsert that loses the race instead of inserting a second document).
   */
  async create(userPrefs: UserPreferences): Promise<UserPreferences> {
    try {
      await this.ensureUidIndex();
      const { identifier, createdOn, ...fields } = mapFromUserPrefsToUserPrefsModel(userPrefs);

      await this.repository.update(
        { uid: userPrefs.userId },
        { $set: fields, $setOnInsert: { identifier, createdOn } },
        { upsert: true },
      );
      return userPrefs;
    } catch (error) {
      logger.error(`Failed to create user preferences for user ${userPrefs.userId}`, error);
      throw new Error(`Failed to create user preferences for user ${userPrefs.userId}`);
    }
  }

  /** Finds the preferences of the user with this id (the document's uid), or null if there are none */
  async findById(id: string): Promise<UserPreferences | null> {
    try {
      const userPrefs = await this.repository.findOne({
        uid: id,
      });

      if (!userPrefs) {
        return null;
      }

      return mapFromUserPrefsModelToUserPrefs(userPrefs);
    } catch (error) {
      logger.error(`Failed to find user preference ${id}`, error);
      throw new Error(`Failed to find user preferences ${id}`);
    }
  }

  async updateInfo(userPrefs: UserPreferences): Promise<UserPreferences> {
    try {
      const existingUserPreference = await this.repository.findOne({
        uid: userPrefs.userId,
      });

      if (!existingUserPreference) {
        throw new Error(`User Preference ${userPrefs} does not exist`);
      }

      const {
        emailPreferences: existingEmailPrefs,
        smsPreferences: existingSmsPrefs,
        pushPreferences: existingPushPrefs,
      } = existingUserPreference;

      const { emailPreferences, pushPreferences, smsPreferences } = userPrefs;

      const updatedEmailPrefs = emailPreferences.map(({ email, notificationType, enabled }) => {
        const existingEmailPref = existingEmailPrefs[email]

        if (existingEmailPref) {
          existingEmailPref.notificationType = notificationType,
          existingEmailPref.enabled = enabled;
          existingEmailPref.updatedOn = new Date();
          return existingEmailPref
        } else {
          return {
            email,
            enabled,
            notificationType,
            createdOn: new Date(),
            updatedOn: new Date()
          }
        }
      })

      const updatedSmsPrefs = smsPreferences?.map(({ phoneNumber, notificationType, enabled }) => {
        const existingSmsPref = existingSmsPrefs[phoneNumber]

        if (existingSmsPref) {
          existingSmsPref.notificationType = notificationType,
          existingSmsPref.enabled = enabled;
          existingSmsPref.updatedOn = new Date();
          return existingSmsPref
        } else {
          return {
            phoneNumber,
            enabled,
            notificationType,
            createdOn: new Date(),
            updatedOn: new Date()
          }
        }
      })

      const updatedPushPrefs = pushPreferences?.map(({ deviceToken, notificationType, enabled }) => {
        const existingPushPref = existingPushPrefs[deviceToken]

        if (existingPushPref) {
          existingPushPref.notificationType = notificationType,
          existingPushPref.enabled = enabled;
          existingPushPref.updatedOn = new Date();
          return existingPushPref
        } else {
          return {
            deviceToken,
            enabled,
            notificationType,
            createdOn: new Date(),
            updatedOn: new Date()
          }
        }
      })

      // $set only what changes: updateOne needs update operators, and _id is immutable
      const changes: Partial<UserPreferenceModel> = {
        emailPreferences: convertArrayToMap(updatedEmailPrefs, 'email'),
        smsPreferences: updatedSmsPrefs ? convertArrayToMap(updatedSmsPrefs, 'phoneNumber'): existingSmsPrefs,
        pushPreferences: updatedPushPrefs ? convertArrayToMap(updatedPushPrefs, 'deviceToken') : existingPushPrefs,
        updatedOn: new Date()
      }

      await this.repository.update({ uid: userPrefs.userId }, { $set: changes });

      return userPrefs;
    } catch (error) {
      logger.error(`Failed to update user preferences ${userPrefs}`, error);
      throw new Error(`Failed to find update user ${userPrefs.userId} preference`);
    }
  }

  async remove(userPrefs: UserPreferences): Promise<void> {
    try {
      const existingUserPreference = await this.repository.findOne({
        uid: userPrefs.userId,
      });

      if (!existingUserPreference) {
        throw new Error(`UserPreference ${userPrefs} does not exist`)
      }
      await this.repository.delete({ uid: existingUserPreference.uid });
    } catch (error) {
      logger.error(`Failed to remove user preferences ${userPrefs}`, error);
      throw new Error(`Failed to remove user preferences. ${error}`);
    }
  }

  async exists(userPrefs: UserPreferences): Promise<boolean> {
    try {
      const existingUserPreference = await this.repository.findOne({
        uid: userPrefs.userId,
      });
  
      if (!existingUserPreference) {
        return false
      }
      return true
    } catch (error) {
      logger.error(`Failed to check existence of user preferences ${userPrefs}`, error);
      throw new Error(`Failed to check existence of user preference ${userPrefs}`);
    }
  }

  async delete(userPrefs: UserPreferences): Promise<unknown> {
    return await this.remove(userPrefs);
  }

  async save(userPrefs: UserPreferences): Promise<unknown> {
    return await this.create(userPrefs);
  }

  async update(userPrefs: UserPreferences): Promise<UserPreferences> {
    return await this.updateInfo(userPrefs);
  }
}

import { inject, injectable } from 'inversify';
import types from '@di/modules';
import { UserPreferences, UserPreferencesRepo } from '@domain';
import logger from '@logger';
import UserPreferenceModel from './UserPreference.model';
import DatabaseRepository from '../DatabaseRepository';
import { mapFromUserPrefsToUserPrefsModel } from './mapper';

@injectable()
export default class UserPreferencesRepoImpl implements UserPreferencesRepo {
  private repository: DatabaseRepository<UserPreferenceModel>;

  constructor(@inject(types.UserPrefsDatabaseRepository) prefsRepo: DatabaseRepository<UserPreferenceModel>) {
    this.repository = prefsRepo;
  }
  
  async create(userPrefs: UserPreferences): Promise<UserPreferences> {
    try {
      const preferencesModel = mapFromUserPrefsToUserPrefsModel(userPrefs)

      await this.repository.save(preferencesModel);
      return userPrefs
    } catch (error) {
      logger.error(`Failed to create user preferences for user ${userPrefs.userId}`, error);
      throw new Error(`Failed to create user preferences for user ${userPrefs.userId}`);
    }    
  }

  async findById(id: string): Promise<UserPreferences | null> {
    const userPrefs = await this.repository.find({
      where: {
        // uid: id,
      },
    });

    // @ts-ignore
    const emailPreferences: EmailPreferences[] = [];
    // @ts-ignore
    const smsPreferences: SmsPreference[] = [];
    // @ts-ignore
    const pushPreferences: PushPreference[] = [];

    userPrefs.forEach((userPref) => {
      // const { enabled, email, phoneNumber, device, notificationType } = userPref;

      switch ("channel") {
        // case NotificationChannel.Email:
        //   if (enabled && email) {
        //     const emailPref = {
        //       email,
        //       enabled,
        //       notificationType,
        //     };
        //     emailPreferences.push(emailPref);
        //   }
        //   break;
        // case NotificationChannel.Sms:
        //   if (enabled && phoneNumber) {
        //     const smsPref = {
        //       phoneNumber,
        //       enabled,
        //       notificationType,
        //     };
        //     smsPreferences.push(smsPref);
        //   }
        //   break;
        // case NotificationChannel.Push:
        //   if (enabled && device) {
        //     const pushPref = {
        //       deviceToken: device,
        //       enabled,
        //       notificationType,
        //     };
        //     pushPreferences.push(pushPref);
        //   }
        //   break;
        default:
          break;
      }
    });

    const userPreferences = UserPreferences.create({
      userId: id,
      emailPreferences,
      smsPreferences,
      pushPreferences,
    });

    return userPreferences;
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

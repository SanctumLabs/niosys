import { inject, injectable } from 'inversify';
import { Repository } from 'typeorm';
import types from '@di/modules';
import UserPreferenceModel from './UserPreference.model';
import DatabaseClient from '@dbClient';
import { NotificationChannel, UserPreferences, UserPreferencesRepo } from '@domain';

@injectable()
export default class UserPreferencesRepoImpl implements UserPreferencesRepo {
  private readonly dbClient: DatabaseClient;
  private readonly repo: Repository<UserPreferenceModel>;

  constructor(@inject(types.DatabaseClient) databaseClient: DatabaseClient) {
    this.dbClient = databaseClient;
    this.repo = this.dbClient.repository(UserPreferenceModel);
  }

  async findById(id: string): Promise<UserPreferences | null> {
    const userPrefs = await this.repo.find({
      where: {
        uid: id,
      },
    });

    // @ts-ignore
    const emailPreferences: EmailPreferences[] = [];
    // @ts-ignore
    const smsPreferences: SmsPreference[] = [];
    // @ts-ignore
    const pushPreferences: PushPreference[] = [];

    userPrefs.forEach((userPref) => {
      const { channel, enabled, email, phoneNumber, device, notificationType } = userPref;

      switch (channel) {
        case NotificationChannel.Email:
          if (enabled && email) {
            const emailPref = {
              email,
              enabled,
              notificationType,
            };
            emailPreferences.push(emailPref);
          }
          break;
        case NotificationChannel.Sms:
          if (enabled && phoneNumber) {
            const smsPref = {
              phoneNumber,
              enabled,
              notificationType,
            };
            smsPreferences.push(smsPref);
          }
          break;
        case NotificationChannel.Push:
          if (enabled && device) {
            const pushPref = {
              deviceToken: device,
              enabled,
              notificationType,
            };
            pushPreferences.push(pushPref);
          }
          break;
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

    const userPrefValue = userPreferences.getValue();
    if (userPrefValue) {
      return userPrefValue;
    }
    throw Error('Failed to get user preference');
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

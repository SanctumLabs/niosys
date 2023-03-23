import { inject, injectable } from 'inversify';
import types from '@di/modules';
import UserPreferencesRepo from '../../UserPreferencesRepo';
import UserRepository from '../../UserRepository';
import { UserPreferences } from '../../../entities';
import UseCase from '../../../UseCase';
import { UserPreferencesProps } from '../../../entities/user/UserPreferences';
import UpdateUserPrefsRequest from './UpdateUserPrefs.request';

@injectable()
export default class UpdateUserPrefs implements UseCase<UpdateUserPrefsRequest, UserPreferences> {
  private readonly userPrefsRepo: UserPreferencesRepo;
  private readonly userRepo: UserRepository;

  constructor(
    @inject(types.UserPreferencesRepository) userPrefsRepo: UserPreferencesRepo,
    @inject(types.UserRepository) userRepo: UserRepository,
  ) {
    this.userPrefsRepo = userPrefsRepo;
    this.userRepo = userRepo;
  }

  async execute(request: UpdateUserPrefsRequest): Promise<UserPreferences> {
    const {
      userId,
      preferences: { email: emailPrefs, sms: smsPrefs, push: pushPref },
    } = request;

    try {
      const user = await this.userRepo.findById(userId);

      if (!user) {
        throw new Error(`User with id ${userId} does not exist`);
      }

      const emailPreferences = emailPrefs.map(({ email, notificationType, enabled }) => {
        const userEmail = user.emailMap[email];
        if (!userEmail) {
          throw new Error(`User ${userId} does not have email ${email}`);
        }

        return {
          email,
          notificationType,
          enabled,
        };
      });

      const smsPreferences = smsPrefs?.map(({ phoneNumber, enabled, notificationType }) => {
        const userPhone = user.phoneMap[phoneNumber];
        if (!userPhone) {
          throw new Error(`User ${userId} does not have phone number ${phoneNumber}`);
        }

        return {
          phoneNumber,
          enabled,
          notificationType,
        };
      });

      const pushPreferences = pushPref?.map(({ deviceToken, enabled, notificationType }) => {
        const userDevice = user.deviceMap[deviceToken];
        if (!userDevice) {
          throw new Error(`User ${userId} does not have device ${deviceToken}`);
        }

        return {
          deviceToken,
          enabled,
          notificationType,
        };
      });

      const userPrefsProps: UserPreferencesProps = {
        userId,
        emailPreferences,
        smsPreferences: smsPreferences || [],
        pushPreferences: pushPreferences || [],
      };

      const userPrefs = UserPreferences.create(userPrefsProps);
      const userPrefsValue = userPrefs.getValue();
      if (!userPrefsValue) {
        throw new Error(`Failed to update user prefs for ${userId}`);
      }

      const currentUserPrefs = await this.userPrefsRepo.findById(userId);
      if (currentUserPrefs) {
        return await this.userPrefsRepo.update(userPrefsValue);
      } else {
        return await this.userPrefsRepo.create(userPrefsValue);
      }
    } catch (error) {
      const err = error as Error;
      throw new Error(`Failed to update user prefs for ${userId}, ${err.message}`);
    }
  }
}

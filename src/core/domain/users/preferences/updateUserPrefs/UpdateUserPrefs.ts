import { inject, injectable } from 'inversify';
import types from '@di/modules';
import UseCase from '@core/usecase/UseCase';
import UserPreferences, { UserPreferencesProps } from '../../entities/UserPreferences';
import { UpdateUserPrefsCommand } from './UpdateUserPrefs.types';
import UserPreferencesRepo from '../../UserPreferencesRepo';

@injectable()
export default class UpdateUserPrefs implements UseCase<UpdateUserPrefsCommand, UserPreferences> {
  private readonly userPrefsRepo: UserPreferencesRepo;

  constructor(@inject(types.UserPreferencesRepository) userPrefsRepo: UserPreferencesRepo) {
    this.userPrefsRepo = userPrefsRepo;
  }

  async execute(request: UpdateUserPrefsCommand): Promise<UserPreferences> {
    const {
      userId,
      preferences: { email: emailPrefs, sms: smsPrefs, push: pushPref },
    } = request;
    const emailPreferences = emailPrefs.map(({ email, notificationType, enabled }) => ({
      email,
      notificationType,
      enabled,
    }));

    const smsPreferences = smsPrefs?.map(({ phoneNumber, enabled, notificationType }) => ({
      phoneNumber,
      enabled,
      notificationType,
    }));

    const pushPreferences = pushPref?.map(({ deviceToken, enabled, notificationType }) => ({
      deviceTokens: [deviceToken],
      enabled,
      notificationType,
    }));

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

    try {
      const currentUserPrefs = await this.userPrefsRepo.findById(userId);
      if (currentUserPrefs) {
        return await this.userPrefsRepo.update(userPrefsValue);
      } else {
        return await this.userPrefsRepo.create(userPrefsValue);
      }
    } catch (error) {
      throw new Error(`Failed to update user prefs for ${userId}`);
    }
  }
}

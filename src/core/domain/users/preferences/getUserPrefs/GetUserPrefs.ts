import { inject, injectable } from 'inversify';
import types from '@di/modules';
import UseCase from '@core/usecase/UseCase';
import UserPreferences from '../../entities/UserPreferences';
import { GetUserPrefsCommand } from './GetUserPrefs.types';
import UserPreferencesRepo from '../../UserPreferencesRepo';
import GetUserById from '../../getuserbyid';

@injectable()
export default class GetUserPrefs implements UseCase<GetUserPrefsCommand, UserPreferences> {
  private readonly userPrefsRepo: UserPreferencesRepo;
  private readonly getUserById: GetUserById;

  constructor(
    @inject(types.UserPreferencesRepository) userPrefsRepo: UserPreferencesRepo,
    @inject(types.GetUserById) getUserById: GetUserById,
  ) {
    this.userPrefsRepo = userPrefsRepo;
    this.getUserById = getUserById;
  }

  async execute(request: GetUserPrefsCommand): Promise<UserPreferences> {
    try {
      const user = await this.getUserById.execute(request);
      const userPrefs = await this.userPrefsRepo.findById(user.id.toString());
      if (!userPrefs) {
        throw new Error(`User preferences not found`);
      }
      return userPrefs;
    } catch (error) {
      const err = error as Error;
      throw new Error(`Failed to get preferences for user ${request} ${err.message}`);
    }
  }
}

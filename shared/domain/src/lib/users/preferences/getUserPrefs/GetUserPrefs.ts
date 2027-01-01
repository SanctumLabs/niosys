import { inject, injectable } from 'inversify';
import types from '@di/modules';
import UserPreferencesRepo from '../../UserPreferencesRepo';
import GetUserById from '../../getuserbyid';
import { UserPreferencesException } from '../../exceptions';
import UseCase from '../../../UseCase';
import { UserPreferences } from '../../../entities';

@injectable()
export default class GetUserPrefs implements UseCase<string, UserPreferences> {
  private readonly userPrefsRepo: UserPreferencesRepo;
  private readonly getUserById: GetUserById;

  constructor(
    @inject(types.UserPreferencesRepository) userPrefsRepo: UserPreferencesRepo,
    @inject(types.GetUserById) getUserById: GetUserById,
  ) {
    this.userPrefsRepo = userPrefsRepo;
    this.getUserById = getUserById;
  }

  async execute(request: string): Promise<UserPreferences> {
    try {
      const user = await this.getUserById.execute(request);
      const userPrefs = await this.userPrefsRepo.findById(user.id.toString());

      if (!userPrefs) {
        throw new UserPreferencesException({
          name: 'USER_PREFERENCES_NOT_FOUND',
          message: `User preferences not found`,
          cause: new Error(`User preferences not found`),
        });
      }

      return userPrefs;
    } catch (error) {
      // Keep "no preferences" distinguishable from failures
      if ((error as Error).name === 'USER_PREFERENCES_NOT_FOUND') {
        throw error;
      }
      throw new UserPreferencesException({
        name: 'UNKNOWN_EXCEPTION',
        message: `Failed to get preferences for user ${request}`,
        cause: error as Error,
      });
    }
  }
}

import { inject, injectable } from 'inversify';
import types from '@di/modules';
import UseCase from '@core/domain/UseCase';
import UserPreferences from '../../entities/UserPreferences';
import UserPreferencesRepo from '../../UserPreferencesRepo';
import GetUserById from '../../getuserbyid';
import { UserPreferencesException } from '../../exceptions';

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
        throw new UserPreferencesException({
          name: 'USER_PREFERENCES_NOT_FOUND',
          message: `User preferences not found`,
          cause: new Error(`User preferences not found`),
        });
      }

      return userPrefs;
    } catch (error) {
      throw new UserPreferencesException({
        name: 'UNKNOWN_EXCEPTION',
        message: `Failed to get preferences for user ${request}`,
        cause: error as Error,
      });
    }
  }
}

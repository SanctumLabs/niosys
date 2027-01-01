import { Response } from 'express';
import { inject } from 'inversify';
import {
  controller,
  httpGet,
  httpPost,
  httpPut,
  requestBody,
  requestParam,
  response,
} from 'inversify-express-utils';
import types from '@di/modules';
import logger from '@logger';
import UserMapper from './Mapper';
import BaseRestApi from '../BaseRestApi';
import { userPreferencesRequestSchema, userRegistrationRequestSchema } from './userapi.schema';
import { schemaValidator } from '../../utils/validator';
import {
  GetUserById,
  GetUserPrefs,
  RegisterUser,
  RegisterUserRequest,
  UpdateUserPrefs,
  UpdateUserPrefsRequest,
  UserPreferences,
} from '@domain';

const toPreferencesDto = (prefs: UserPreferences): UserPreferencesDto => ({
  email: prefs.emailPreferences.map(({ email, notificationType, enabled }) => ({
    email,
    notificationType,
    enabled,
  })),
  sms: (prefs.smsPreferences || []).map(({ phoneNumber, notificationType, enabled }) => ({
    phoneNumber,
    notificationType,
    enabled,
  })),
  push: (prefs.pushPreferences || []).map(({ deviceToken, notificationType, enabled }) => ({
    deviceToken,
    notificationType,
    enabled,
  })),
});

@controller(`/users`)
export default class UserRestApi extends BaseRestApi {
  private registerUserSvc: RegisterUser;
  private getUserByIdSvc: GetUserById;
  private getUserPrefsSvc: GetUserPrefs;
  private updateUserPrefsSvc: UpdateUserPrefs;

  constructor(
    @inject(types.RegisterUser) registerUser: RegisterUser,
    @inject(types.GetUserById) getUserById: GetUserById,
    @inject(types.GetUserPrefs) getUserPrefs: GetUserPrefs,
    @inject(types.UpdateUserPrefs) updateUserPrefs: UpdateUserPrefs,
  ) {
    super();
    this.registerUserSvc = registerUser;
    this.getUserByIdSvc = getUserById;
    this.getUserPrefsSvc = getUserPrefs;
    this.updateUserPrefsSvc = updateUserPrefs;
  }

  /**
   * Replaces all of a user's notification preferences (a channel left out is cleared). A notification is
   * only sent on channels with an enabled preference for its type.
   */
  @httpPut('/:id/preferences')
  async updatePreferences(
    @requestParam('id') uid: string,
    @requestBody() payload: UserPreferencesDto,
    @response() res: Response,
  ) {
    let request: UpdateUserPrefsRequest;
    try {
      schemaValidator(userPreferencesRequestSchema, payload);
      request = new UpdateUserPrefsRequest({ userId: uid, preferences: payload });
    } catch (error) {
      return res.status(400).json({ message: (error as Error).message });
    }

    try {
      const prefs = await this.updateUserPrefsSvc.execute(request);
      return res.status(200).json({ data: toPreferencesDto(prefs) });
    } catch (error) {
      logger.error(`Failed to update preferences of user ${uid}`, error);
      return res.status(400).json({ message: (error as Error).message });
    }
  }

  @httpGet('/:id/preferences')
  async getPreferences(@requestParam('id') uid: string, @response() res: Response) {
    try {
      const prefs = await this.getUserPrefsSvc.execute(uid);
      return res.status(200).json({ data: toPreferencesDto(prefs) });
    } catch (error) {
      if ((error as Error).name === 'USER_PREFERENCES_NOT_FOUND') {
        return res.status(404).json({ message: `No preferences found for user ${uid}` });
      }
      logger.error(`Failed to get preferences of user ${uid}`, error);
      return res.status(500).json({ message: `Failed to get preferences of user ${uid}` });
    }
  }

  @httpPost('/register')
  async registerUser(
    @requestBody() payload: UserRegistrationRequestDto,
    @response() res: Response,
  ) {
    try {
      schemaValidator(userRegistrationRequestSchema, payload);
    } catch (error) {
      return res.status(400).json({ message: (error as Error).message });
    }

    const { userId, firstName, middleName, lastName, email, phoneNumber, devices } = payload;
    const deviceTokens = devices ? devices.map(({ token, type }) => ({ token, type })) : [];

    try {
      const registerUserRequest = new RegisterUserRequest({
        userId,
        firstName,
        middleName,
        lastName,
        email,
        phoneNumber,
        deviceTokens,
      });

      const user = await this.registerUserSvc.execute(registerUserRequest);

      const response = UserMapper.toDto(user);
      return res.status(200).json({ message: 'Successfully registered user', data: response });
    } catch (error) {
      logger.error(`Failed to register new user.`, error);
      return res.status(500).json({ error });
    }
  }

  @httpGet('/:id')
  async getUserById(@requestParam('id') uid: string, @response() res: Response) {
    try {
      const user = await this.getUserByIdSvc.execute(uid);

      if (!user) {
        return res.status(400).json({ error: 'Failed to get user' });
      }

      const response = UserMapper.toDto(user);
      return res.status(200).json({ data: response });
    } catch (error) {
      logger.error(`Failed to get user.`, error);
      return res.status(500).json({ error });
    }
  }
}

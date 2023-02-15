import { Response } from 'express';
import { inject } from 'inversify';
import {
  controller,
  httpGet,
  httpPost,
  requestBody,
  requestParam,
  response,
} from 'inversify-express-utils';
import types from '@di/modules';
import RegisterUser from '@core/domain/users/registeruser';
import logger from '@logger';
import UserMapper from './Mapper';
import GetUserById from '@core/domain/users/getuserbyid/GetUserById';
import BaseRestApi from '@core/infra/BaseRestApi';
import { schemaValidator } from 'api/utils/validator';
import { userRegistrationRequestSchema } from './userapi.schema';

@controller(`/users`)
export default class UserRestApi extends BaseRestApi {
  private registerUserSvc: RegisterUser;
  private getUserByIdSvc: GetUserById;

  constructor(
    @inject(types.RegisterUser) registerUser: RegisterUser,
    @inject(types.GetUserById) getUserById: GetUserById,
  ) {
    super();
    this.registerUserSvc = registerUser;
    this.getUserByIdSvc = getUserById;
  }

  @httpPost('/register')
  async registerUser(
    @requestBody() payload: UserRegistrationRequestDto,
    @response() res: Response,
  ) {
    try {
      schemaValidator(userRegistrationRequestSchema, payload);
    } catch (error) {
      this.badRequest((error as Error).message);
    }

    const { userId, firstName, middleName, lastName, email, phoneNumber, devices } = payload;
    const deviceTokens = devices ? devices.map(({ token, type }) => ({ token, type })) : [];

    try {
      const user = await this.registerUserSvc.execute({
        userId,
        firstName,
        middleName,
        lastName,
        email,
        phoneNumber,
        deviceTokens,
      });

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

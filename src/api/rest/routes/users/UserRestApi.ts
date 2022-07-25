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
import config from '@config';
import RegisterUser from '@core/domain/users/registeruser';
import logger from '@logger';
import {
  UserRegistrationRequestDto,
  userRegistrationRequestSchema,
  UserResponseDto,
} from './User.dto';
import { schemaValidator } from '../../../utils/validator';
import BaseRestApi from '../../BaseRestApi';
import UserMapper from './Mapper';
import GetUserById from '@core/domain/users/getuserbyid/GetUserById';

const {
  app: { basePath },
} = config;

@controller(`${basePath}/users`)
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

    const { firstName, middleName, lastName, email, phoneNumber, devices } = payload;
    const deviceTokens = devices ? devices.map(({ token, type }) => ({ token, type })) : [];

    try {
      const registerUserResult = await this.registerUserSvc.execute({
        firstName,
        middleName,
        lastName,
        email,
        phoneNumber,
        deviceTokens,
      });

      const { value } = registerUserResult;

      if (registerUserResult.isLeft()) {
        const { error } = value;
        logger.error(`Registration Error:`, error);
        return res.status(400).json({ error });
      }

      const user = value.getValue();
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

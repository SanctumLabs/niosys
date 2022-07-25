import { Response } from 'express';
import { inject } from 'inversify';
import { controller, httpPost, requestBody, response } from 'inversify-express-utils';
import types from '@di/modules';
import config from '@config';
import RegisterUser from '@core/domain/users/registeruser';
import logger from '@logger';
import { UserRegistrationRequestDto, userRegistrationRequestSchema } from './User.dto';
import { schemaValidator } from '../../../utils/validator';
import BaseRestApi from '../../BaseRestApi';

const {
  app: { basePath },
} = config;

@controller(`${basePath}/users`)
export default class UserRestApi extends BaseRestApi {
  private registerUserSvc: RegisterUser;

  constructor(@inject(types.RegisterUser) registerUser: RegisterUser) {
    super();
    this.registerUserSvc = registerUser;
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
      
      const value = registerUserResult.value;

      if (registerUserResult.isLeft()) {
        const error = value.error;
        logger.error(`Registration Error:`, error);
        return res.status(400).json({ error })
      }

      const user = value.getValue();

      return res.status(200).json({ message: 'Successfully registered user', user });
    } catch (error) {
      logger.error(`Failed to register new user.`, error);
      return res.status(500).json({error});
    }
  }
}

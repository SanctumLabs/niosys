import { inject, injectable } from 'inversify';
import types from '@di/modules';
import { UniqueEntityId, Name } from '@entities';
import { UserDevice, User, UserEmail, UserPhone } from '@domain';
import logger from '@logger';
import UserRepository from '../UserRepository';
import UserException from '../exceptions';
import UseCase from '../../UseCase';
import RegisterUserRequest from './RegisterUserRequest';

@injectable()
export default class RegisterUser implements UseCase<RegisterUserRequest, Promise<User>> {
  private userRepo: UserRepository;

  constructor(@inject(types.UserRepository) userRepo: UserRepository) {
    this.userRepo = userRepo;
  }

  async execute(param: RegisterUserRequest): Promise<User> {
    try {
      const { userId, firstName, middleName, lastName, email, phoneNumber, deviceTokens } = param;

      const userIdentifier = new UniqueEntityId(userId);
      const firstNameValue = Name.create(firstName);
      const middleNameValue = middleName ? Name.create(middleName) : undefined;
      const lastNameValue = Name.create(lastName);
      // The email and phone given at registration are the user's only ones, so they are primary.
      const emailValue = UserEmail.create(email, true);
      const phoneValue = phoneNumber ? UserPhone.create(phoneNumber, true) : undefined;
      const devicesValue = deviceTokens
        ? deviceTokens.map(({ token, type }) =>
            UserDevice.create({
              token,
              type,
              lastLoggedInAt: new Date(),
              userId: userIdentifier.toValue(),
            }),
          )
        : [];

      const user = User.create(
        {
          name: {
            firstName: firstNameValue,
            middleName: middleNameValue,
            lastName: lastNameValue,
          },
          emails: [emailValue],
          phoneNumbers: phoneValue ? [phoneValue] : [],
          devices: devicesValue,
        },
        userIdentifier,
      );

      const userExists = await this.userRepo.exists(user);

      if (userExists) {
        logger.error(`Account already exists for email ${emailValue.value}`);
        throw new UserException({
          name: 'USER_ALREADY_EXISTS_EXCEPTION',
          message: `user with email ${emailValue.value} already exists`,
          cause: new Error(`user with email ${emailValue.value} already exists`),
        });
      }

      const createdUser = await this.userRepo.create(user);
      return createdUser;
    } catch (error) {
      logger.error(`Encountered errors in user registration user`, error);
      throw new UserException({
        name: 'USER_REGISTRATION_EXCEPTION',
        cause: error as Error,
        message: `Encountered errors in user registration user`,
      });
    }
  }
}

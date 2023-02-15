import { inject, injectable } from 'inversify';
import types from '@di/modules';
import { UserEmail, UserPhone } from '@core/domain/entities';
import UseCase from '@core/domain/UseCase';
import UniqueEntityId from '@core/domain/entities/UniqueEntityId';
import Name from '@core/domain/entities/Name';
import Result from '@core/utils/monad/Result';
import { UserDevice } from 'modules/devices/domain/entities';
import logger from '@logger';
import UserRepository from '../UserRepository';
import { User } from '../entities';
import UserException from '../exceptions';

@injectable()
export default class RegisterUser implements UseCase<RegisterUserRequest, Promise<User>> {
  private userRepo: UserRepository;

  constructor(@inject(types.UserRepository) userRepo: UserRepository) {
    this.userRepo = userRepo;
  }

  async execute(param: RegisterUserRequest): Promise<User> {
    const { userId, firstName, middleName, lastName, email, phoneNumber, deviceTokens } = param;

    const userIdentifier = new UniqueEntityId(userId);

    const firstNameOrError = Name.create(firstName);
    const middleNameOrError = middleName ? Name.create(middleName) : Result.ok(undefined);
    const lastNameOrError = Name.create(lastName);
    const emailOrError = UserEmail.create(email);
    const phoneOrError = phoneNumber ? UserPhone.create(phoneNumber) : Result.ok(undefined);
    const devicesOrError = deviceTokens
      ? deviceTokens.map(({ token, type }) =>
          UserDevice.create({
            token,
            type,
            lastLoggedInAt: new Date(),
            userId: userIdentifier.toValue(),
          }),
        )
      : [Result.ok(undefined)];

    const results = Result.combine([
      emailOrError,
      firstNameOrError,
      middleNameOrError,
      lastNameOrError,
      phoneOrError,
      ...devicesOrError,
    ]);

    if (results.isFailure) {
      logger.error(`Encountered errors in registering user ${results}`, results);
      throw new Error(`Encountered errors in registering user, ${results.error}`);
    }

    try {
      const firstNameValue = firstNameOrError.getValue();

      if (!firstNameValue) {
        logger.error(`Invalid first name value in registration ${firstNameValue}`);
        throw new Error(`Invalid first name value in registration ${firstNameValue}`);
      }

      const lastNameValue = lastNameOrError.getValue();
      if (!lastNameValue) {
        throw new Error(`Invalid last name value in registration ${lastNameValue}`);
      }

      const emailValue = emailOrError.getValue();
      if (!emailValue) {
        throw new Error(`Invalid email value in registration ${emailValue}`);
      }

      const middleNameValue = middleNameOrError.getValue();

      const phoneValue = phoneOrError.getValue();
      if (!phoneValue) {
        if (phoneNumber) {
          throw new Error(`Invalid phone value in registration ${phoneValue}`);
        }
      }

      const devicesValue = devicesOrError.map((device) => {
        const value = device.getValue();

        if (!value) {
          throw new Error(`Invalid device in registration ${value}`);
        }

        return value;
      });

      const userOrError = User.create(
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

      if (userOrError.isFailure) {
        logger.error(`Encountered error in creating user ${userOrError}`, userOrError);
        throw new Error(`Encountered error in creating user ${userOrError.error}`);
      }

      const user = userOrError.getValue();

      if (!user) {
        const err = userOrError.errorValue;
        logger.error(`Invalid user created ${user}`, err);
        throw Error(`Invalid user created ${user}`);
      }

      const userExists = await this.userRepo.exists(user);

      if (userExists) {
        logger.error(`Account already exists for email ${emailValue.value}`);
        throw new UserException({
          name: 'USER_ALREADY_EXISTS_EXCEPTION',
          message: `user with email ${emailValue.value} already exists`,
          cause: `user with email ${emailValue.value} already exists`,
        });
      }

      const createdUser = await this.userRepo.create(user);
      return createdUser;
    } catch (error) {
      logger.error(`Encountered errors in user registration user`, error);
      throw new UserException({
        name: 'USER_REGISTRATION_EXCEPTION',
        cause: error,
        message: `Encountered errors in user registration user`,
      });
    }
  }
}

import { inject, injectable } from 'inversify';
import types from '@di/modules';
import { UserEmail, UserPhone } from '@core/domain/entities';
import UseCase from '@core/usecase/UseCase';
import UniqueEntityId from '@core/entities/UniqueEntityId';
import Name from '@core/entities/Name';
import { left } from '@utils/monad/Left';
import Result from '@utils/monad/Result';
import { UserDevice } from '@core/domain/devices/entities';
import { right } from '@utils/monad/Right';
import logger from '@logger';
import { RegistrationErrors } from './RegistrationErrors.namespace';
import { RegisterUserRequest, RegistrationResponse } from './RegisterUser.types';
import UserRepository from '../UserRepository';
import { User } from '../entities';

@injectable()
export default class RegisterUser
  implements UseCase<RegisterUserRequest, Promise<RegistrationResponse>>
{
  private userRepo: UserRepository;

  constructor(@inject(types.UserRepository) userRepo: UserRepository) {
    this.userRepo = userRepo;
  }

  async execute(param: RegisterUserRequest): Promise<RegistrationResponse> {
    const { firstName, middleName, lastName, email, phoneNumber, deviceTokens, countryCode } =
      param;

    const userId = new UniqueEntityId();

    const firstNameOrError = Name.create(firstName);
    const middleNameOrError = middleName ? Name.create(middleName) : Result.ok(undefined);
    const lastNameOrError = Name.create(lastName);
    const emailOrError = UserEmail.create(email);
    const phoneOrError = phoneNumber ? UserPhone.create(phoneNumber) : Result.ok(undefined);
    const devicesOrError = deviceTokens
      ? deviceTokens.map(({ token, type }) =>
          UserDevice.create({ token, type, lastLoggedInAt: new Date(), userId: userId.toValue() }),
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
      return left(Result.fail<void>(results.error)) as RegistrationResponse;
    }

    try {
      const firstNameValue = firstNameOrError.getValue()!;
      const lastNameValue = lastNameOrError.getValue()!;
      const emailValue = emailOrError.getValue()!;
      const middleNameValue = middleNameOrError.getValue();
      const phoneValue = phoneOrError.getValue()!;
      const devicesValue = devicesOrError.map((device) => device.getValue()!);

      const userOrError = User.create(
        {
          name: {
            firstName: firstNameValue,
            middleName: middleNameValue,
            lastName: lastNameValue,
          },
          email: emailValue,
          phoneNumber: phoneValue,
          devices: devicesValue,
        },
        userId,
      );

      if (userOrError.isFailure) {
        logger.error(`Encountered error in creating user ${userOrError}`, userOrError);
        return left(Result.fail<void>(userOrError.error)) as RegistrationResponse;
      }

      const user = userOrError.getValue()!;

      const userExists = await this.userRepo.exists(user);

      if (userExists) {
        return left(
          Result.fail<void>(new RegistrationErrors.AccountAlreadyExists(user.email.value)),
        ) as RegistrationResponse;
      }

      const createdUser = await this.userRepo.create(user);
      return right(Result.ok<User>(createdUser)) as RegistrationResponse;
    } catch (error) {
      logger.error(`Encountered errors in user registration user`, error);
      return left(
        new RegistrationErrors.RegistrationException((error as Error).message),
      ) as RegistrationResponse;
    }
  }
}

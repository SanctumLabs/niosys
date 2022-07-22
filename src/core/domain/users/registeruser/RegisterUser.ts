import { inject, injectable } from 'inversify';
import types from '@di/modules';
import { UserEmail, UserPhone } from '@core/domain/entities';
import UseCase from '@core/usecase/UseCase';
import UniqueEntityId from '@core/entities/UniqueEntityId';
import Name from '@core/entities/Name';
import { RegistrationErrors } from './RegistrationErrors.namespace';
import { left } from '@utils/monad/Left';
import Result from '@utils/monad/Result';
import { RegisterUserRequest, RegistrationResponse } from './RegisterUser.types';
import UserRepository from '../UserRepository';
import { User } from '../entities';
import { UserDevice } from '@core/domain/devices/entities';
import { right } from '@utils/monad/Right';

@injectable()
export default class RegisterUser implements UseCase<RegisterUserRequest, Promise<RegistrationResponse>> {
  private userRepo: UserRepository;

  constructor(@inject(types.UserRepository) userRepo: UserRepository) {
    this.userRepo = userRepo;
  }

  async execute(param: RegisterUserRequest): Promise<RegistrationResponse> {
    const { firstName, middleName, lastName, email, phoneNumber, deviceTokens, countryCode } = param;

    const firstNameOrError = Name.create(firstName);
    const middleNameOrError = middleName ? Name.create(middleName): Result.ok();
    const lastNameOrError = Name.create(lastName);
    const emailOrError = UserEmail.create(email);
    const phoneOrError = phoneNumber ? UserPhone.create(phoneNumber) : Result.ok();
    const devicesOrError = deviceTokens ? deviceTokens.map(({ token, type }) => UserDevice.create({ token, type, lastLoggedInAt: new Date() })) : [Result.ok()]

    const results = Result.combine([emailOrError, firstNameOrError, middleNameOrError, lastNameOrError, phoneOrError, ...devicesOrError ]);

    if (results.isFailure) {
      return left(Result.fail<void>(results.error)) as RegistrationResponse;
    }

    try {
        const firstNameValue: Name = firstNameOrError.getValue();
        // @ts-ignore
        const middleNameValue: Name = middleName ? middleNameOrError.getValue() : null;
        const lastNameValue: Name = lastNameOrError.getValue();
        const emailValue: UserEmail = emailOrError.getValue();
        // @ts-ignore
        const phoneValue: UserPhone = phoneNumber ? phoneeOrError.getValue() : null;
        // @ts-ignore
        const devicesValue: UserDevice[] = deviceTokens ? devicesOrError.map((device) => device.errorValue()) : [];

      const userOrError = User.create({
        name: {
          firstName: firstNameValue,
          middleName: middleNameValue,
          lastName: lastNameValue,
        },
        email: emailValue,
        phoneNumber: phoneValue,
        devices: devicesValue,
      }, new UniqueEntityId())

      if (userOrError.isFailure) {
        return left(Result.fail<void>(userOrError.error)) as RegistrationResponse;
      }

      const user = userOrError.getValue();

      const userExists = await this.userRepo.exists(user);

      if (userExists) {
        return left(Result.fail<void>(new RegistrationErrors.AccountAlreadyExists(user.email.value))) as RegistrationResponse;
      }
  
      await this.userRepo.create(user);
      return right({}) as RegistrationResponse
    } catch (error) {
      return left(new RegistrationErrors.RegistrationException((error as Error).message)) as RegistrationResponse;
    }
  }
}

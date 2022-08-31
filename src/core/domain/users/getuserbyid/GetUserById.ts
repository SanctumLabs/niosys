import { inject, injectable } from 'inversify';
import types from '@di/modules';
import UseCase from '@core/usecase/UseCase';
import logger from '@logger';
import { AccountDoesNotExist, GetUserException } from './exceptions';
import UserRepository from '../UserRepository';
import { User } from '../entities';

@injectable()
export default class GetUserById implements UseCase<string, Promise<User>> {
  private userRepo: UserRepository;

  constructor(@inject(types.UserRepository) userRepo: UserRepository) {
    this.userRepo = userRepo;
  }

  async execute(id: string): Promise<User> {
    try {
      const user = await this.userRepo.findById(id);

      if (!user) {
        logger.error(`User ${id} does not exist`);
        throw new AccountDoesNotExist(id);
      }

      return user;
    } catch (error) {
      const err = error as Error | AccountDoesNotExist;
      logger.error(`Encountered errors in fetching user by id ${id}`, err);
      throw new GetUserException(err.message);
    }
  }
}

import { inject, injectable } from 'inversify';
import types from '@di/modules';
import UseCase from '@core/domain/UseCase';
import logger from '@logger';
import UserRepository from '../UserRepository';
import { User } from '../entities';
import UserException from '../exceptions';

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
        throw new UserException({
          name: 'ACCOUNT_DOES_NOT_EXIST',
          cause: new Error(`User ${id} does not exist`),
          message: `User ${id} does not exist`,
        });
      }

      return user;
    } catch (error) {
      logger.error(`Encountered errors in fetching user by id ${id}`, error);
      throw new UserException({
        name: 'UNKNOWN_EXCEPTION',
        message: '`Encountered errors in fetching user by id ${id}`',
        cause: error as Error,
      });
    }
  }
}

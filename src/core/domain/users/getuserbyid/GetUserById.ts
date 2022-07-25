import { inject, injectable } from 'inversify';
import types from '@di/modules';
import UseCase from '@core/usecase/UseCase';
import logger from '@logger';
import { GetUserByIdErrors } from './GetUserByIdErrors.namespace';
import UserRepository from '../UserRepository';
import { User } from '../entities';

@injectable()
export default class GetUserById implements UseCase<string, Promise<User | null>> {
  private userRepo: UserRepository;

  constructor(@inject(types.UserRepository) userRepo: UserRepository) {
    this.userRepo = userRepo;
  }

  async execute(id: string): Promise<User> {      
    try {
        const user = await this.userRepo.findById(id);
    
        if (!user) {
            throw new GetUserByIdErrors.AccountDoesNotExist(id)
        }

        return user;
    } catch (error) {
      logger.error(`Encountered errors in fetching user by id ${id}`, error)
        throw new GetUserByIdErrors.GetUserException((error as Error).message)
    }
  }
}

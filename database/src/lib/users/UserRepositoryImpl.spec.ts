import { faker } from '@faker-js/faker';
import { mock } from 'jest-mock-extended';
import { createMockDevice, createMockUser } from '@testUtils';
import logger from '@logger';
import UserRepositoryImpl from './UserRepositoryImpl';
import { createMockDeviceDatabaseEntity, createMockUserDatabaseEntity } from '../test/utils';
import DatabaseRepository from '../DatabaseRepository';
import UserModel from './User.model';

describe('UserRepository', () => {
  const mockDatabaseRepo = mock<DatabaseRepository<UserModel>>();
  const userRepository = new UserRepositoryImpl(mockDatabaseRepo);

  beforeEach(() => {
    jest.spyOn(logger, 'error').mockImplementation((): any => {});
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  describe('create a new user', () => {
    const mockUser = createMockUser({})
    const mockUserEntity = createMockUserDatabaseEntity({ ...mockUser })

    it("should throw error when there is a failure", async () => {
        mockDatabaseRepo.save.mockRejectedValue(new Error('Failed to persist user'))

        await expect(userRepository.create(mockUser)).rejects.toThrowError()

        expect(mockDatabaseRepo.save).toBeCalledTimes(1)
        mockDatabaseRepo.save.calledWith(mockUserEntity)
    })

    it("should successfully create user", async () => {
        mockDatabaseRepo.save.mockResolvedValue(mockUserEntity)

        await expect(userRepository.create(mockUser)).resolves.toEqual(mockUser)

        expect(mockDatabaseRepo.save).toBeCalledTimes(1)
        mockDatabaseRepo.save.calledWith(mockUserEntity)
    })
  })
});

import { faker } from '@faker-js/faker';
import { mock } from 'jest-mock-extended';
import { createMockDevice, createMockUser } from '@testUtils';
import logger from '@logger';
import UserRepositoryImpl from './UserRepositoryImpl';
import { createMockDeviceDatabaseEntity, createMockUserDatabaseEntity } from '../test/utils';
import DatabaseRepository from '../DatabaseRepository';
import UserModel from './User.model';
import { In } from 'typeorm';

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
    const mockUser = createMockUser({});
    const mockUserEntity = createMockUserDatabaseEntity({ ...mockUser });

    it('should throw error when there is a failure', async () => {
      mockDatabaseRepo.save.mockRejectedValue(new Error('Failed to persist user'));

      await expect(userRepository.create(mockUser)).rejects.toThrowError();

      expect(mockDatabaseRepo.save).toBeCalledTimes(1);
      mockDatabaseRepo.save.calledWith(mockUserEntity);
    });

    it('should successfully create user', async () => {
      mockDatabaseRepo.save.mockResolvedValue(mockUserEntity);

      await expect(userRepository.create(mockUser)).resolves.toEqual(mockUser);

      expect(mockDatabaseRepo.save).toBeCalledTimes(1);
      mockDatabaseRepo.save.calledWith(mockUserEntity);
    });
  });

  describe('find user', () => {
    const uid = faker.datatype.uuid();
    const email = faker.internet.email();
    const mockUser = createMockUser({ id: uid, emails: [email] });
    const emails = mockUser.emails.map((e) => e.value)
    const mockUserEntity = createMockUserDatabaseEntity({ ...mockUser, emails });

    describe('by Id', () => {
      it('should throw error if there is a failure retrieving user record', async () => {
        mockDatabaseRepo.findOne.mockRejectedValue(new Error('Failed to find user'));

        await expect(userRepository.findById(uid)).rejects.toThrowError();

        expect(mockDatabaseRepo.findOne).toBeCalledTimes(1);

        mockDatabaseRepo.findOne.calledWith({
          where: {
            uid,
          },
          relations: {
            devices: true,
            emails: true,
            phones: true,
          },
        });
      });

      it('should return null if user does not exist', async () => {
        mockDatabaseRepo.findOne.mockResolvedValue(null);

        await expect(userRepository.findById(uid)).resolves.toEqual(null);

        expect(mockDatabaseRepo.findOne).toBeCalledTimes(1);

        mockDatabaseRepo.findOne.calledWith({
          where: {
            uid,
          },
          relations: {
            devices: true,
            emails: true,
            phones: true,
          },
        });
      });

      it('should return user if record exists', async () => {
        mockDatabaseRepo.findOne.mockResolvedValue(mockUserEntity);

        await expect(userRepository.findById(uid)).resolves.toEqual(mockUser);

        expect(mockDatabaseRepo.findOne).toBeCalledTimes(1);

        mockDatabaseRepo.findOne.calledWith({
          where: {
            uid,
          },
          relations: {
            devices: true,
            emails: true,
            phones: true,
          },
        });
      });
    });

    describe('by email', () => {
      it('should throw error when there is a failure', async () => {
        mockDatabaseRepo.findOneBy.mockRejectedValue(new Error('Failed to find record'));

        await expect(userRepository.findByEmail(email)).rejects.toThrowError();

        expect(mockDatabaseRepo.findOneBy).toBeCalledTimes(1);

        mockDatabaseRepo.findOneBy.calledWith({
          emails: In([email]),
        });
      });

      it('should return null if record does not exist', async () => {
        mockDatabaseRepo.findOneBy.mockResolvedValue(null);

        await expect(userRepository.findByEmail(email)).resolves.toEqual(null);

        expect(mockDatabaseRepo.findOneBy).toBeCalledTimes(1);

        mockDatabaseRepo.findOneBy.calledWith({
          emails: In([email]),
        });
      });

      it('should return user if record exists', async () => {
        mockDatabaseRepo.findOneBy.mockResolvedValue(mockUserEntity);

        await expect(userRepository.findByEmail(email)).resolves.toEqual(mockUser);

        expect(mockDatabaseRepo.findOneBy).toBeCalledTimes(1);

        mockDatabaseRepo.findOneBy.calledWith({
          emails: In([email]),
        });
      });
    });
  });
});

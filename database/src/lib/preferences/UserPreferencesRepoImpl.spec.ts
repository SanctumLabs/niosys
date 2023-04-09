import { faker } from '@faker-js/faker';
import { mock } from 'jest-mock-extended';
import { createMockUserPrefs } from '@testUtils';
import logger from '@logger';
import UserPreferencesRepositoryImpl from './UserPreferencesRepoImpl';
import { createMockUserPrefsModel } from '../test/utils';
import DatabaseRepository from '../DatabaseRepository';
import UserPreferenceModel from './UserPreference.model';

describe('UserPrefsRepository', () => {
    const mockDatabaseRepo = mock<DatabaseRepository<UserPreferenceModel>>();
    const userPrefsRepository = new UserPreferencesRepositoryImpl(mockDatabaseRepo);
  
    beforeEach(() => {
      jest.spyOn(logger, 'error').mockImplementation((): any => {});
    });
  
    afterEach(() => {
      jest.resetAllMocks();
    });

    describe('create new user preferences', () => {
        const mockUserPrefs = createMockUserPrefs({});
        const mockUserPrefsEntity = createMockUserPrefsModel({ ...mockUserPrefs });
    
        it('should throw error when there is a failure', async () => {
          mockDatabaseRepo.save.mockRejectedValue(new Error('Failed to persist user preferences'));
    
          await expect(userPrefsRepository.create(mockUserPrefs)).rejects.toThrowError();
    
          expect(mockDatabaseRepo.save).toBeCalledTimes(1);
          mockDatabaseRepo.save.calledWith(mockUserPrefsEntity);
        });
    
        it('should successfully create user preferences', async () => {
          mockDatabaseRepo.save.mockResolvedValue(mockUserPrefsEntity);
    
          await expect(userPrefsRepository.create(mockUserPrefs)).resolves.toEqual(mockUserPrefs);
    
          expect(mockDatabaseRepo.save).toBeCalledTimes(1);
          mockDatabaseRepo.save.calledWith(mockUserPrefsEntity);
        });
      });
})

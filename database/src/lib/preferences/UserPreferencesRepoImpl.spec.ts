import { faker } from '@faker-js/faker';
import { mock } from 'jest-mock-extended';
import { createMockUserPrefs } from '@testUtils';
import logger from '@logger';
import UserPreferencesRepositoryImpl from './UserPreferencesRepoImpl';
import { createMockUserPrefsModel } from '../test/utils';
import { ObjectId } from 'mongodb';
import DocumentRepository from '../DocumentRepository';
import UserPreferenceModel from './UserPreference.model';

describe('UserPrefsRepository', () => {
  const mockDocumentRepository = mock<DocumentRepository<UserPreferenceModel>>();
  const userPrefsRepository = new UserPreferencesRepositoryImpl(mockDocumentRepository);

  beforeEach(() => {
    jest.spyOn(logger, 'error').mockImplementation((): any => {});
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  describe('create user preferences', () => {
    const mockUserPrefs = createMockUserPrefs({});
    const mockUserPrefsEntity = createMockUserPrefsModel({ ...mockUserPrefs });

    it('should throw error when there is a failure', async () => {
      mockDocumentRepository.save.mockRejectedValue(
        new Error('Failed to persist user preferences'),
      );

      await expect(userPrefsRepository.create(mockUserPrefs)).rejects.toThrowError();

      expect(mockDocumentRepository.save).toBeCalledTimes(1);
      mockDocumentRepository.save.calledWith(mockUserPrefsEntity);
    });

    it('should successfully create user preferences', async () => {
      mockDocumentRepository.save.mockResolvedValue({
        acknowledged: true,
        insertedId: new ObjectId(),
      });

      await expect(userPrefsRepository.create(mockUserPrefs)).resolves.toEqual(mockUserPrefs);

      expect(mockDocumentRepository.save).toBeCalledTimes(1);
      mockDocumentRepository.save.calledWith(mockUserPrefsEntity);
    });
  });

  describe('find existing user preferences', () => {
    const id = faker.datatype.uuid();
    const mockUserPrefs = createMockUserPrefs({ id });
    const { userId, emailPreferences, pushPreferences, smsPreferences, createdOn, updatedOn } =
      mockUserPrefs;

    const mockUserPrefsEntity = createMockUserPrefsModel({
      identifier: id,
      userId,
      emailPrefs: emailPreferences.map(
        ({ enabled, notificationType, email, createdOn, updatedOn }) => ({
          enabled,
          notificationType,
          email,
          createdOn,
          updatedOn,
        }),
      ),
      smsPrefs: smsPreferences?.map(
        ({ enabled, notificationType, phoneNumber, createdOn, updatedOn }) => ({
          enabled,
          notificationType,
          phoneNumber,
          createdOn,
          updatedOn,
        }),
      ),
      pushPrefs: pushPreferences?.map(
        ({ deviceToken, notificationType, enabled, createdOn, updatedOn }) => ({
          deviceToken,
          notificationType,
          enabled,
          createdOn,
          updatedOn,
        }),
      ),
      createdOn,
      updatedOn,
    });

    describe('by Id', () => {
      it('should throw error when there is a failure', async () => {
        mockDocumentRepository.findOne.mockRejectedValue(
          new Error('Failed to find user preferences'),
        );

        await expect(userPrefsRepository.findById(id)).rejects.toThrowError();

        expect(mockDocumentRepository.findOne).toBeCalledTimes(1);
        mockDocumentRepository.findOne.calledWith({
          identifier: id,
        });
      });

      it('should successfully find existing user preferences', async () => {
        mockDocumentRepository.findOne.mockResolvedValue(mockUserPrefsEntity);

        await expect(userPrefsRepository.findById(id)).resolves.toEqual(mockUserPrefs);

        expect(mockDocumentRepository.findOne).toBeCalledTimes(1);
        mockDocumentRepository.findOne.calledWith({
          identifier: id,
        });
      });
    });
  });

  describe('update user preferences', () => {
    const id = faker.datatype.uuid();
    const mockUserPrefs = createMockUserPrefs({ id });
    const { userId, emailPreferences, pushPreferences, smsPreferences, createdOn, updatedOn } =
      mockUserPrefs;

    const mockUserPrefsEntity = createMockUserPrefsModel({
      identifier: id,
      userId,
      emailPrefs: emailPreferences.map(
        ({ enabled, notificationType, email, createdOn, updatedOn }) => ({
          enabled,
          notificationType,
          email,
          createdOn,
          updatedOn,
        }),
      ),
      smsPrefs: smsPreferences?.map(
        ({ enabled, notificationType, phoneNumber, createdOn, updatedOn }) => ({
          enabled,
          notificationType,
          phoneNumber,
          createdOn,
          updatedOn,
        }),
      ),
      pushPrefs: pushPreferences?.map(
        ({ deviceToken, notificationType, enabled, createdOn, updatedOn }) => ({
          deviceToken,
          notificationType,
          enabled,
          createdOn,
          updatedOn,
        }),
      ),
      createdOn,
      updatedOn,
    });

    it('should throw error when the user preference does not exist', async () => {
      mockDocumentRepository.findOne.mockResolvedValue(null);

      await expect(userPrefsRepository.updateInfo(mockUserPrefs)).rejects.toThrowError();

      expect(mockDocumentRepository.findOne).toBeCalledTimes(1);
      mockDocumentRepository.findOne.calledWith({
        identifier: id,
      });
    });

    it('should throw error when there is a failure finding preference', async () => {
      mockDocumentRepository.findOne.mockRejectedValue(
        new Error('Failed to find user preferences'),
      );

      await expect(userPrefsRepository.updateInfo(mockUserPrefs)).rejects.toThrowError();

      expect(mockDocumentRepository.findOne).toBeCalledTimes(1);
      mockDocumentRepository.findOne.calledWith({
        identifier: id,
      });
    });

    it('should throw error when there is a failure updating existing user preferences', async () => {
      mockDocumentRepository.findOne.mockResolvedValue(mockUserPrefsEntity);
      mockDocumentRepository.update.mockRejectedValue(new Error('Failed to update user prefs'));

      await expect(userPrefsRepository.updateInfo(mockUserPrefs)).rejects.toThrowError();

      expect(mockDocumentRepository.findOne).toBeCalledTimes(1);
      mockDocumentRepository.findOne.calledWith({
        identifier: id,
      });

      mockDocumentRepository.update.calledWith({
        identifier: id,
      }, mockUserPrefs);
    });
  });
});

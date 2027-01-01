import { faker } from '@faker-js/faker';
import { mock } from 'jest-mock-extended';
import { createMockUserPrefs } from '@testUtils';
import logger from '@logger';
import UserPreferencesRepositoryImpl from './UserPreferencesRepoImpl';
import { createMockUserPrefsModel } from '../test/utils';
import DocumentRepository from '../DocumentRepository';
import UserPreferenceModel from './UserPreference.model';

describe('UserPrefsRepository', () => {
  const mockDocumentRepository = mock<DocumentRepository<UserPreferenceModel>>();
  const userPrefsRepository = new UserPreferencesRepositoryImpl(mockDocumentRepository);

  beforeEach(() => {
    // eslint-disable-next-line @typescript-eslint/no-empty-function, @typescript-eslint/no-explicit-any
    jest.spyOn(logger, 'error').mockImplementation((): any => {});
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  describe('create user preferences', () => {
    const mockUserPrefs = createMockUserPrefs({});

    beforeEach(() => {
      mockDocumentRepository.createIndex.mockResolvedValue('uid_unique');
    });

    it('ensures a unique uid index and upserts the document on uid', async () => {
      mockDocumentRepository.update.mockResolvedValue({} as never);

      await expect(userPrefsRepository.create(mockUserPrefs)).resolves.toEqual(mockUserPrefs);

      expect(mockDocumentRepository.createIndex).toBeCalledWith(
        { uid: 1 },
        { unique: true, name: 'uid_unique' },
      );
      expect(mockDocumentRepository.save).not.toBeCalled();
      const [filter, update, options] = mockDocumentRepository.update.mock.calls[0];
      expect(filter).toEqual({ uid: mockUserPrefs.userId });
      expect(options).toEqual({ upsert: true });
      expect(update).toHaveProperty(['$set', 'uid'], mockUserPrefs.userId);
      expect(update).toHaveProperty(['$setOnInsert', 'identifier'], mockUserPrefs.id);
      expect(update).not.toHaveProperty(['$set', 'identifier']);
    });

    it('should throw error when there is a failure', async () => {
      mockDocumentRepository.update.mockRejectedValue(
        new Error('Failed to persist user preferences'),
      );

      await expect(userPrefsRepository.create(mockUserPrefs)).rejects.toThrowError();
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

      it('looks preferences up by the user id (uid)', async () => {
        mockDocumentRepository.findOne.mockResolvedValue(mockUserPrefsEntity);

        await userPrefsRepository.findById(userId);

        expect(mockDocumentRepository.findOne).toBeCalledWith({ uid: userId });
      });

      it('returns null when the user has no preferences', async () => {
        mockDocumentRepository.findOne.mockResolvedValue(null);

        await expect(userPrefsRepository.findById(userId)).resolves.toBeNull();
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

    describe('should check if exists', () => {
      it('should throw error when there is a failure', async () => {
        mockDocumentRepository.findOne.mockRejectedValue(
          new Error('Failed to find user preferences'),
        );

        await expect(userPrefsRepository.exists(mockUserPrefs)).rejects.toThrowError();

        expect(mockDocumentRepository.findOne).toBeCalledTimes(1);
        mockDocumentRepository.findOne.calledWith({
          identifier: id,
        });
      });

      it('should successfully find existing user preferences', async () => {
        mockDocumentRepository.findOne.mockResolvedValue(mockUserPrefsEntity);

        await expect(userPrefsRepository.exists(mockUserPrefs)).resolves.toEqual(true);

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

      mockDocumentRepository.update.calledWith(
        {
          identifier: id,
        },
        mockUserPrefs,
      );
    });

    it("updates the user's document with $set and leaves _id alone", async () => {
      mockDocumentRepository.findOne.mockResolvedValue(mockUserPrefsEntity);
      mockDocumentRepository.update.mockResolvedValue({} as never);

      await userPrefsRepository.updateInfo(mockUserPrefs);

      expect(mockDocumentRepository.findOne).toBeCalledWith({ uid: userId });
      const [filter, update] = mockDocumentRepository.update.mock.calls[0];
      expect(filter).toEqual({ uid: userId });
      expect(Object.keys(update)).toEqual(['$set']);
      expect(update).not.toHaveProperty(['$set', '_id']);
      expect(update).toHaveProperty(['$set', 'emailPreferences']);
    });
  });

  describe('remove user preferences', () => {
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

    it('should throw error if preferences does not exist', async () => {
      mockDocumentRepository.findOne.mockResolvedValue(null);

      await expect(userPrefsRepository.remove(mockUserPrefs)).rejects.toThrowError();

      expect(mockDocumentRepository.findOne).toBeCalledTimes(1);
      mockDocumentRepository.findOne.calledWith({
        identifier: id,
      });

      expect(mockDocumentRepository.delete).toBeCalledTimes(0);
    });

    it('should throw error if there is a failure to remove preference', async () => {
      mockDocumentRepository.findOne.mockResolvedValue(mockUserPrefsEntity);
      mockDocumentRepository.delete.mockRejectedValue(new Error('failed to delete record'));

      await expect(userPrefsRepository.remove(mockUserPrefs)).rejects.toThrowError();

      expect(mockDocumentRepository.findOne).toBeCalledTimes(1);
      expect(mockDocumentRepository.delete).toBeCalledTimes(1);

      mockDocumentRepository.findOne.calledWith({
        identifier: id,
      });

      mockDocumentRepository.delete.calledWith({
        identifier: id,
      });
    });

    it('should remove preferences successfully', async () => {
      mockDocumentRepository.findOne.mockResolvedValue(mockUserPrefsEntity);
      mockDocumentRepository.delete.mockResolvedValue({
        acknowledged: true,
        deletedCount: 1,
      });

      await expect(userPrefsRepository.remove(mockUserPrefs)).resolves.toEqual(undefined);

      expect(mockDocumentRepository.findOne).toBeCalledTimes(1);
      expect(mockDocumentRepository.delete).toBeCalledTimes(1);

      mockDocumentRepository.findOne.calledWith({
        identifier: id,
      });

      mockDocumentRepository.delete.calledWith({
        identifier: id,
      });
    });
  });
});

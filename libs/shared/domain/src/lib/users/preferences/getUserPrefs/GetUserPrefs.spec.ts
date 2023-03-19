import { faker } from '@faker-js/faker';
import { createMockUserPrefs, createMockUser } from '@testUtils';
import { mock, MockProxy } from 'jest-mock-extended';
import logger from '@logger';
import GetUserById from '../../getuserbyid';
import UserPreferencesRepo from '../../UserPreferencesRepo';
import GetUserPrefs from './GetUserPrefs';

describe('GetUserPrefs', () => {
  let mockUserPrefsRepo: MockProxy<UserPreferencesRepo>;
  let mockGetUserById: MockProxy<GetUserById>;
  let getUserPrefs: GetUserPrefs;

  beforeAll(() => {
    mockUserPrefsRepo = mock<UserPreferencesRepo>();
    mockGetUserById = mock<GetUserById>();
    getUserPrefs = new GetUserPrefs(mockUserPrefsRepo, mockGetUserById);
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    // eslint-disable-next-line @typescript-eslint/no-empty-function
    jest.spyOn(logger, 'error').mockImplementation((): void => {});
  });

  beforeEach(() => {
    mockGetUserById.execute.mockClear();
    mockUserPrefsRepo.findById.mockClear();
  });

  it('should throw error if there is a failure to get user', async () => {
    const userId = faker.datatype.uuid();
    const error = new Error('Failed to fetch user');
    mockGetUserById.execute.mockRejectedValue(error);

    await expect(getUserPrefs.execute(userId)).rejects.toThrowError();

    mockGetUserById.execute.calledWith(userId);
    expect(mockGetUserById.execute).toBeCalledTimes(1);
    expect(mockUserPrefsRepo.findById).toBeCalledTimes(0);
  });

  it('should throw error if user preferences do not exist', async () => {
    const userId = faker.datatype.uuid();
    const mockUser = createMockUser({ id: userId });

    mockGetUserById.execute.mockResolvedValue(mockUser);
    mockUserPrefsRepo.findById.mockResolvedValue(null);

    await expect(getUserPrefs.execute(userId)).rejects.toThrowError();

    mockGetUserById.execute.calledWith(userId);
    mockUserPrefsRepo.findById.calledWith(userId);

    expect(mockGetUserById.execute).toBeCalledTimes(1);
    expect(mockUserPrefsRepo.findById).toBeCalledTimes(1);
  });

  it('should throw error if there is a failure to get user preferences', async () => {
    const userId = faker.datatype.uuid();
    const mockUser = createMockUser({ id: userId });
    mockGetUserById.execute.mockResolvedValue(mockUser);

    const error = new Error('Failed to fetch user preferences');
    mockUserPrefsRepo.findById.mockRejectedValue(error);

    await expect(getUserPrefs.execute(userId)).rejects.toThrowError();

    mockGetUserById.execute.calledWith(userId);
    mockUserPrefsRepo.findById.calledWith(userId);

    expect(mockGetUserById.execute).toBeCalledTimes(1);
    expect(mockUserPrefsRepo.findById).toBeCalledTimes(1);
  });

  it('should return user preferences for user from repository', async () => {
    const userId = faker.datatype.uuid();
    const mockUser = createMockUser({ id: userId });
    const userPrefs = createMockUserPrefs({ id: userId });

    mockGetUserById.execute.mockResolvedValue(mockUser);
    mockUserPrefsRepo.findById.mockResolvedValue(userPrefs);

    const actual = await getUserPrefs.execute(userId);
    await expect(actual).toEqual(userPrefs);

    mockGetUserById.execute.calledWith(userId);
    mockUserPrefsRepo.findById.calledWith(userId);

    expect(mockGetUserById.execute).toBeCalledTimes(1);
    expect(mockUserPrefsRepo.findById).toBeCalledTimes(1);
  });
});

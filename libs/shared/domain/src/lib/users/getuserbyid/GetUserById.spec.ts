import { faker } from '@faker-js/faker';
import { mock, MockProxy } from 'jest-mock-extended';
import { createMockUser } from '@testUtils';
import logger from '@logger';
import UserRepository from '../UserRepository';
import GetUserById from './GetUserById';

describe('GetUserById', () => {
  let getUserById: GetUserById;
  let mockUserRepo: MockProxy<UserRepository>;

  beforeAll(() => {
    mockUserRepo = mock<UserRepository>();
    getUserById = new GetUserById(mockUserRepo);
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    // eslint-disable-next-line @typescript-eslint/no-empty-function
    jest.spyOn(logger, 'error').mockImplementation((): void => {});
  });

  it('should throw GetUserException if there is a failure to fetch user by id from repository', async () => {
    const id = faker.datatype.uuid();
    const expectedError = new Error('Failed to find user');

    mockUserRepo.findById.mockRejectedValue(expectedError);

    await expect(getUserById.execute(id)).rejects.toThrowError();
  });

  it('should throw AccountDoesNotExist Exception if user can not be found by given id', async () => {
    const id = faker.datatype.uuid();

    mockUserRepo.findById.mockResolvedValue(null);

    await expect(getUserById.execute(id)).rejects.toThrowError();
  });

  it('should return existing user if user repo successfully finds user by id', async () => {
    const id = faker.datatype.uuid();
    const mockUser = createMockUser({ id });

    mockUserRepo.findById.mockResolvedValue(mockUser);

    await expect(getUserById.execute(id)).resolves.toEqual(mockUser);
  });
});

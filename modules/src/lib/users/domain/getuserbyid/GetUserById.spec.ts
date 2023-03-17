import { faker } from '@faker-js/faker';
import { mock, MockProxy } from 'jest-mock-extended';
import { createMockUser } from '@testUtils/data/mockUser';
import UserRepository from '../UserRepository';
import GetUserById from './GetUserById';
import UserException from '../exceptions';

describe('GetUserById', () => {
  let getUserById: GetUserById;
  let mockUserRepo: MockProxy<UserRepository>;

  beforeAll(() => {
    mockUserRepo = mock<UserRepository>();
    getUserById = new GetUserById(mockUserRepo);
  });

  it('should throw GetUserException if there is a failure to fetch user by id from repository', async () => {
    const id = faker.datatype.uuid();
    const expectedError = new Error('Failed to find user');

    mockUserRepo.findById.mockRejectedValue(new Error('Failed to find user'));

    await expect(getUserById.execute(id)).rejects.toThrowError(expectedError);
  });

  it('should throw AccountDoesNotExist Exception if user can not be found by given id', async () => {
    const id = faker.datatype.uuid();

    mockUserRepo.findById.mockResolvedValue(null);

    const expectedError = new UserException({
      name: 'ACCOUNT_DOES_NOT_EXIST',
      cause: new Error(`User ${id} does not exist`),
      message: `User ${id} does not exist`,
    });

    await expect(getUserById.execute(id)).rejects.toThrowError(expectedError);
  });

  it('should return existing user if user repo successfully finds user by id', async () => {
    const id = faker.datatype.uuid();
    const mockUser = createMockUser({ id });

    mockUserRepo.findById.mockResolvedValue(mockUser);

    await expect(getUserById.execute(id)).resolves.toEqual(mockUser);
  });
});

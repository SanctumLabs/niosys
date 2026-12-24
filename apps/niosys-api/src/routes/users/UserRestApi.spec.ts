import { faker } from '@faker-js/faker';
import { mock } from 'jest-mock-extended';
import container from '@di/container';
import types from '@di/modules';
import { GetUserById, RegisterUser } from '@domain';
import { createMockUser } from '@testUtils';
import logger from '@logger';
import { agent } from '../../test/supertest.utils';

describe('UserRestApi', () => {
  const mockRegisterUser = mock<RegisterUser>();
  const mockGetUserById = mock<GetUserById>();

  beforeAll(() => {
    container.rebind<RegisterUser>(types.RegisterUser).toConstantValue(mockRegisterUser);
    container.rebind<GetUserById>(types.GetUserById).toConstantValue(mockGetUserById);
  });

  beforeEach(() => {
    // eslint-disable-next-line @typescript-eslint/no-empty-function, @typescript-eslint/no-explicit-any
    jest.spyOn(logger, 'error').mockImplementation((): any => {});
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  describe('POST /api/users/register', () => {
    const payload = {
      userId: faker.datatype.uuid(),
      firstName: faker.name.firstName(),
      lastName: faker.name.lastName(),
      email: faker.internet.email(),
    };

    it('returns 400 and does not register the user if email is missing', async () => {
      const withoutEmail = { ...payload, email: undefined };

      await agent.post('/api/users/register').send(withoutEmail).expect(400);

      expect(mockRegisterUser.execute).toBeCalledTimes(0);
    });

    it('returns 400 and does not register the user if userId is missing', async () => {
      const withoutUserId = { ...payload, userId: undefined };

      await agent.post('/api/users/register').send(withoutUserId).expect(400);

      expect(mockRegisterUser.execute).toBeCalledTimes(0);
    });

    it('returns 200 and registers the user for a valid payload', async () => {
      mockRegisterUser.execute.mockResolvedValue(createMockUser({ id: payload.userId }));

      await agent.post('/api/users/register').send(payload).expect(200);

      expect(mockRegisterUser.execute).toBeCalledTimes(1);
    });
  });
});

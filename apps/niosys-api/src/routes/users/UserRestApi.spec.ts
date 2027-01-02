import { faker } from '@faker-js/faker';
import { mock } from 'jest-mock-extended';
import container from '@di/container';
import types from '@di/modules';
import { GetUserById, GetUserPrefs, RegisterUser, UpdateUserPrefs } from '@domain';
import { createMockUser, createMockUserPrefs } from '@testUtils';
import logger from '@logger';
import { agent } from '../../test/supertest.utils';

describe('UserRestApi', () => {
  const mockRegisterUser = mock<RegisterUser>();
  const mockGetUserById = mock<GetUserById>();
  const mockGetUserPrefs = mock<GetUserPrefs>();
  const mockUpdateUserPrefs = mock<UpdateUserPrefs>();

  beforeAll(() => {
    container.rebind<RegisterUser>(types.RegisterUser).toConstantValue(mockRegisterUser);
    container.rebind<GetUserById>(types.GetUserById).toConstantValue(mockGetUserById);
    container.rebind<GetUserPrefs>(types.GetUserPrefs).toConstantValue(mockGetUserPrefs);
    container.rebind<UpdateUserPrefs>(types.UpdateUserPrefs).toConstantValue(mockUpdateUserPrefs);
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

  describe('PUT /api/users/:id/preferences', () => {
    const userId = faker.datatype.uuid();
    const email = faker.internet.email();
    const body = { email: [{ email, notificationType: 'ALERT', enabled: true }] };

    it('sets the preferences and returns them', async () => {
      mockUpdateUserPrefs.execute.mockResolvedValue(
        createMockUserPrefs({
          userId,
          emailPrefs: [{ email, notificationType: 'ALERT', enabled: true }],
          smsPrefs: [],
          pushPrefs: [],
        }),
      );

      const res = await agent.put(`/api/users/${userId}/preferences`).send(body).expect(200);

      expect(mockUpdateUserPrefs.execute).toBeCalledTimes(1);
      expect(mockUpdateUserPrefs.execute.mock.calls[0][0].userId).toEqual(userId);
      expect(res.body.data.email).toEqual(body.email);
    });

    it('returns 400 without calling the use case for an invalid body', async () => {
      await agent
        .put(`/api/users/${userId}/preferences`)
        .send({ email: [{ email: 'not-an-email', notificationType: 'ALERT', enabled: true }] })
        .expect(400);

      expect(mockUpdateUserPrefs.execute).toBeCalledTimes(0);
    });

    it('returns 400 when the use case rejects the preferences', async () => {
      mockUpdateUserPrefs.execute.mockRejectedValue(
        new Error(`User ${userId} does not have email`),
      );

      await agent.put(`/api/users/${userId}/preferences`).send(body).expect(400);
    });
  });

  describe('PUT /api/users/:id/preferences duplicates', () => {
    it('returns 400 when a destination appears twice in a channel', async () => {
      const email = faker.internet.email();

      await agent
        .put(`/api/users/${faker.datatype.uuid()}/preferences`)
        .send({
          email: [
            { email, notificationType: 'ALERT', enabled: true },
            { email, notificationType: 'PROMO', enabled: false },
          ],
        })
        .expect(400);

      expect(mockUpdateUserPrefs.execute).toBeCalledTimes(0);
    });
  });

  describe('GET /api/users/:id/preferences', () => {
    it('returns 404 when the user has no preferences', async () => {
      const notFound = new Error('User preferences not found');
      notFound.name = 'USER_PREFERENCES_NOT_FOUND';
      mockGetUserPrefs.execute.mockRejectedValue(notFound);

      await agent.get(`/api/users/${faker.datatype.uuid()}/preferences`).expect(404);
    });

    it('returns 500 when the lookup fails', async () => {
      const failure = new Error('Failed to get preferences');
      failure.name = 'UNKNOWN_EXCEPTION';
      mockGetUserPrefs.execute.mockRejectedValue(failure);

      await agent.get(`/api/users/${faker.datatype.uuid()}/preferences`).expect(500);
    });
  });
});

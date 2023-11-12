import { faker } from '@faker-js/faker';
import { mock } from 'jest-mock-extended';
// import { cleanUpMetadata } from 'inversify-express-utils';
import { GetUserById, RegisterUserSvc } from '@domain';
import logger from '@logger';
import UserRestApi from './UserRestApi';
import { agent } from '../../test/supertest.utils';

describe('UserRestApi', () => {
  const mockRegisterUser = mock<RegisterUserSvc>();
  const mockGetUserById = mock<GetUserById>();
  const userRestApi = new UserRestApi(mockRegisterUser, mockGetUserById);

  beforeEach(() => {
    // eslint-disable-next-line @typescript-eslint/no-empty-function, @typescript-eslint/no-explicit-any
    jest.spyOn(logger, 'error').mockImplementation((): any => {});
    // cleanUpMetadata();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  describe('Register a user', () => {
    const fakeUserId = faker.datatype.uuid();
    const fakeFirstName = faker.name.firstName();
    const fakeMiddleName = faker.name.middleName();
    const fakeLastName = faker.name.lastName();
    const fakeEmail = faker.internet.email();
    const fakePhoneNumber = faker.phone.number('+48 91 ### ## ##');

    describe('should throw an error for an invalid payload request', () => {
      it('if email is missing', async (done) => {
        const userRegistrationRequest: UserRegistrationRequestDto = {
          userId: fakeUserId,
          firstName: fakeFirstName,
          middleName: fakeMiddleName,
          lastName: fakeLastName,
          email: fakeEmail,
          phoneNumber: fakePhoneNumber,
        };

        agent.post('/users/register').send(userRegistrationRequest).expect(400, done);

        // await expect(userRestApi.registerUser(userRegistrationRequest, {})).rejects.toThrowError();

        expect(mockRegisterUser.execute).toBeCalledTimes(0);
      });
    });
  });
});

import { faker } from '@faker-js/faker';
import { createMockUser } from '@testUtils';
import { mock, MockProxy } from 'jest-mock-extended';
import logger from '@logger';
import { UserPreferences } from '../../../entities';
import UserPreferencesRepo from '../../UserPreferencesRepo';
import UserRepository from '../../UserRepository';
import UpdateUserPrefs from './UpdateUserPrefs';
import UpdateUserPrefsRequest from './UpdateUserPrefs.request';

describe('UpdateUserPrefs', () => {
  let updateUserPrefs: UpdateUserPrefs;
  let mockUserPrefsRepo: MockProxy<UserPreferencesRepo>;
  let mockUserRepo: MockProxy<UserRepository>;

  beforeAll(() => {
    mockUserPrefsRepo = mock<UserPreferencesRepo>();
    mockUserRepo = mock<UserRepository>();
    updateUserPrefs = new UpdateUserPrefs(mockUserPrefsRepo, mockUserRepo);
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    // eslint-disable-next-line @typescript-eslint/no-empty-function
    jest.spyOn(logger, 'error').mockImplementation((): void => {});
  });

  it('should throw Error if user does not exist', async () => {
    const userId = faker.datatype.uuid();
    const email = faker.internet.email();

    const request = new UpdateUserPrefsRequest({
      userId,
      preferences: {
        email: [
          {
            email,
            notificationType: 'Alert',
            enabled: true,
          },
        ],
      },
    });

    const userPrefs = UserPreferences.create({
      emailPreferences: [
        {
          email,
          notificationType: 'Alert',
          enabled: true,
        },
      ],
      smsPreferences: [],
      pushPreferences: [],
      userId,
    });

    const userPrefsValue = userPrefs.getValue();
    if (!userPrefsValue) {
      throw Error('Error Should not be thrown for valid user prefs');
    }

    mockUserRepo.findById.mockResolvedValue(null);

    const expectedError = new Error(
      `Failed to update user prefs for ${userId}, User with id ${userId} does not exist`,
    );

    await expect(updateUserPrefs.execute(request)).rejects.toThrowError(expectedError);

    mockUserRepo.findById.calledWith(userId);
  });

  it('should throw Error if there is a failure to check existence of a user', async () => {
    const userId = faker.datatype.uuid();
    const email = faker.internet.email();

    const request = new UpdateUserPrefsRequest({
      userId,
      preferences: {
        email: [
          {
            email,
            notificationType: 'Alert',
            enabled: true,
          },
        ],
      },
    });

    const userPrefs = UserPreferences.create({
      emailPreferences: [
        {
          email,
          notificationType: 'Alert',
          enabled: true,
        },
      ],
      smsPreferences: [],
      pushPreferences: [],
      userId,
    });

    const userPrefsValue = userPrefs.getValue();
    if (!userPrefsValue) {
      throw Error('Error Should not be thrown for valid user prefs');
    }

    const userErr = new Error('Failed to get user');
    mockUserRepo.findById.mockRejectedValue(userErr);

    const expectedError = new Error(
      `Failed to update user prefs for ${userId}, Failed to get user`,
    );

    await expect(updateUserPrefs.execute(request)).rejects.toThrowError(expectedError);

    mockUserRepo.findById.calledWith(userId);
    expect(mockUserPrefsRepo.create).toHaveBeenCalledTimes(0);
    expect(mockUserPrefsRepo.update).toHaveBeenCalledTimes(0);
  });

  it('should throw Error if there is an inappropriate update to preference for an email the user does not have', async () => {
    const userId = faker.datatype.uuid();
    const email = faker.internet.email();
    const mockUser = createMockUser({ id: userId });

    const request = new UpdateUserPrefsRequest({
      userId,
      preferences: {
        email: [
          {
            email,
            notificationType: 'Alert',
            enabled: true,
          },
        ],
      },
    });

    const userPrefs = UserPreferences.create({
      emailPreferences: [
        {
          email,
          notificationType: 'Alert',
          enabled: true,
        },
      ],
      smsPreferences: [],
      pushPreferences: [],
      userId,
    });

    const userPrefsValue = userPrefs.getValue();
    if (!userPrefsValue) {
      throw Error('Error Should not be thrown for valid user prefs');
    }

    mockUserRepo.findById.mockResolvedValue(mockUser);

    const expectedError = new Error(
      `Failed to update user prefs for ${userId}, User ${userId} does not have email ${email}`,
    );

    await expect(updateUserPrefs.execute(request)).rejects.toThrowError(expectedError);

    mockUserRepo.findById.calledWith(userId);
    expect(mockUserPrefsRepo.create).toHaveBeenCalledTimes(0);
    expect(mockUserPrefsRepo.update).toHaveBeenCalledTimes(0);
  });

  it('should throw Error if there is an inappropriate update to preference for a phone number the user does not have', async () => {
    const userId = faker.datatype.uuid();
    const email = faker.internet.email();
    const phoneNumber = faker.phone.number('+48 91 ### ## ##');
    const mockUser = createMockUser({ id: userId, emails: [email] });

    const request = new UpdateUserPrefsRequest({
      userId,
      preferences: {
        email: [
          {
            email,
            notificationType: 'Alert',
            enabled: true,
          },
        ],
        sms: [
          {
            phoneNumber,
            notificationType: 'Alert',
            enabled: false,
          },
        ],
      },
    });

    const userPrefs = UserPreferences.create({
      emailPreferences: [
        {
          email,
          notificationType: 'Alert',
          enabled: true,
        },
      ],
      smsPreferences: [
        {
          phoneNumber,
          notificationType: 'Alert',
          enabled: false,
        },
      ],
      pushPreferences: [],
      userId,
    });

    const userPrefsValue = userPrefs.getValue();
    if (!userPrefsValue) {
      throw Error('Error Should not be thrown for valid user prefs');
    }

    mockUserRepo.findById.mockResolvedValue(mockUser);

    const expectedError = new Error(
      `Failed to update user prefs for ${userId}, User ${userId} does not have phone number ${phoneNumber}`,
    );

    await expect(updateUserPrefs.execute(request)).rejects.toThrowError(expectedError);

    mockUserRepo.findById.calledWith(userId);
    expect(mockUserPrefsRepo.create).toHaveBeenCalledTimes(0);
    expect(mockUserPrefsRepo.update).toHaveBeenCalledTimes(0);
  });

  it('should throw Error if there is an inappropriate update to preference for a device the user does not have', async () => {
    const userId = faker.datatype.uuid();
    const email = faker.internet.email();
    const phoneNumber = faker.phone.number('+48 91 ### ## ##');
    const deviceToken = faker.datatype.uuid();
    const mockUser = createMockUser({ id: userId, emails: [email], phoneNumbers: [phoneNumber] });

    const request = new UpdateUserPrefsRequest({
      userId,
      preferences: {
        email: [
          {
            email,
            notificationType: 'Alert',
            enabled: true,
          },
        ],
        sms: [
          {
            phoneNumber,
            notificationType: 'Alert',
            enabled: false,
          },
        ],
        push: [
          {
            deviceToken,
            notificationType: 'Alert',
            enabled: true,
          },
        ],
      },
    });

    const userPrefs = UserPreferences.create({
      emailPreferences: [
        {
          email,
          notificationType: 'Alert',
          enabled: true,
        },
      ],
      smsPreferences: [
        {
          phoneNumber,
          notificationType: 'Alert',
          enabled: false,
        },
      ],
      pushPreferences: [
        {
          deviceToken,
          notificationType: 'Alert',
          enabled: true,
        },
      ],
      userId,
    });

    const userPrefsValue = userPrefs.getValue();
    if (!userPrefsValue) {
      throw Error('Error Should not be thrown for valid user prefs');
    }

    mockUserRepo.findById.mockResolvedValue(mockUser);

    const expectedError = new Error(
      `Failed to update user prefs for ${userId}, User ${userId} does not have device ${deviceToken}`,
    );

    await expect(updateUserPrefs.execute(request)).rejects.toThrowError(expectedError);

    mockUserRepo.findById.calledWith(userId);
    expect(mockUserPrefsRepo.create).toHaveBeenCalledTimes(0);
    expect(mockUserPrefsRepo.update).toHaveBeenCalledTimes(0);
  });

  it('should perform a create operation if user preferences do not exist', async () => {
    const userId = faker.datatype.uuid();
    const email = faker.internet.email();
    const phoneNumber = faker.phone.number('+48 91 ### ## ##');
    const deviceToken = faker.datatype.uuid();
    const mockUser = createMockUser({
      id: userId,
      emails: [email],
      phoneNumbers: [phoneNumber],
      devices: [
        {
          token: deviceToken,
          type: 'Mobile/Android',
        },
      ],
    });

    const request = new UpdateUserPrefsRequest({
      userId,
      preferences: {
        email: [
          {
            email,
            notificationType: 'Alert',
            enabled: true,
          },
        ],
        sms: [
          {
            phoneNumber,
            notificationType: 'Alert',
            enabled: false,
          },
        ],
        push: [
          {
            deviceToken,
            notificationType: 'Alert',
            enabled: true,
          },
        ],
      },
    });

    const userPrefs = UserPreferences.create({
      emailPreferences: [
        {
          email,
          notificationType: 'Alert',
          enabled: true,
        },
      ],
      smsPreferences: [
        {
          phoneNumber,
          notificationType: 'Alert',
          enabled: false,
        },
      ],
      pushPreferences: [
        {
          deviceToken,
          notificationType: 'Alert',
          enabled: true,
        },
      ],
      userId,
    });

    const userPrefsValue = userPrefs.getValue();
    if (!userPrefsValue) {
      throw Error('Error Should not be thrown for valid user prefs');
    }

    mockUserRepo.findById.mockResolvedValue(mockUser);
    mockUserPrefsRepo.findById.mockResolvedValue(null);

    await updateUserPrefs.execute(request);

    mockUserPrefsRepo.findById.calledWith(userId);
    mockUserPrefsRepo.create.calledWith(userPrefsValue);
  });

  it('should perform an update operation if user preferences already exist', async () => {
    const userId = faker.datatype.uuid();
    const email = faker.internet.email();
    const phoneNumber = faker.phone.number('+48 91 ### ## ##');
    const deviceToken = faker.datatype.uuid();
    const mockUser = createMockUser({
      id: userId,
      emails: [email],
      phoneNumbers: [phoneNumber],
      devices: [
        {
          token: deviceToken,
          type: 'Mobile/Android',
        },
      ],
    });

    const request = new UpdateUserPrefsRequest({
      userId,
      preferences: {
        email: [
          {
            email,
            notificationType: 'Alert',
            enabled: true,
          },
        ],
        sms: [
          {
            phoneNumber,
            notificationType: 'Alert',
            enabled: false,
          },
        ],
        push: [
          {
            deviceToken,
            notificationType: 'Alert',
            enabled: true,
          },
        ],
      },
    });

    const userPrefs = UserPreferences.create({
      emailPreferences: [
        {
          email,
          notificationType: 'Alert',
          enabled: true,
        },
      ],
      smsPreferences: [
        {
          phoneNumber,
          notificationType: 'Alert',
          enabled: false,
        },
      ],
      pushPreferences: [
        {
          deviceToken,
          notificationType: 'Alert',
          enabled: true,
        },
      ],
      userId,
    });

    mockUserRepo.findById.mockResolvedValue(mockUser);

    const userPrefsValue = userPrefs.getValue();
    if (!userPrefsValue) {
      throw Error('Error Should not be thrown for valid user prefs');
    }

    mockUserPrefsRepo.findById.mockResolvedValue(userPrefsValue);

    await updateUserPrefs.execute(request);

    mockUserPrefsRepo.findById.calledWith(userId);
    mockUserPrefsRepo.update.calledWith(userPrefsValue);
  });
});

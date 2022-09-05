import { faker } from '@faker-js/faker';
import { mock, MockProxy } from 'jest-mock-extended';
import UserPreferences from '../../entities/UserPreferences';
import UserPreferencesRepo from '../../UserPreferencesRepo';
import UpdateUserPrefs from './UpdateUserPrefs';
import { UpdateUserPrefsCommand } from './UpdateUserPrefs.types';

describe('UpdateUserPrefs', () => {
  let updateUserPrefs: UpdateUserPrefs;
  let mockUserPrefsRepo: MockProxy<UserPreferencesRepo>;

  beforeAll(() => {
    mockUserPrefsRepo = mock<UserPreferencesRepo>();
    updateUserPrefs = new UpdateUserPrefs(mockUserPrefsRepo);
  });

  it('should perform a create operation if user preferences do not exist', async () => {
    const userId = faker.datatype.uuid();
    const email = faker.internet.email();

    const request: UpdateUserPrefsCommand = {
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
    };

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

    mockUserPrefsRepo.findById.mockResolvedValue(null);

    await updateUserPrefs.execute(request);

    mockUserPrefsRepo.findById.calledWith(userId);
    mockUserPrefsRepo.create.calledWith(userPrefsValue);
  });

  it('should perform an update operation if user preferences already exist', async () => {
    const userId = faker.datatype.uuid();
    const email = faker.internet.email();

    const request: UpdateUserPrefsCommand = {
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
    };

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

    mockUserPrefsRepo.findById.mockResolvedValue(userPrefsValue);

    await updateUserPrefs.execute(request);

    mockUserPrefsRepo.findById.calledWith(userId);
    mockUserPrefsRepo.update.calledWith(userPrefsValue);
  });
});

import { faker } from '@faker-js/faker';
import UserPreferences, { UserPreferencesProps } from './UserPreferences';

describe('UserPreferences', () => {
  it('should return error for invalid email in EmailPreference', () => {
    const userId = faker.datatype.uuid();
    const email = '';
    const phone = '';
    const deviceToken = faker.datatype.uuid();

    const props: UserPreferencesProps = {
      userId,
      emailPreferences: [
        {
          email,
          notificationType: 'Alert',
          enabled: true,
        },
      ],
      smsPreferences: [
        {
          phoneNumber: phone,
          notificationType: 'Alert',
          enabled: true,
        },
      ],
      pushPreferences: [
        {
          notificationType: 'Alert',
          enabled: true,
          deviceToken,
        },
      ],
    };
    const expectedError = new Error(`EmailPreference contains invalid email ${email}`);
    expect(() => {
      UserPreferences.create(props);
    }).toThrowError(expectedError);
  });

  it('should return error for invalid phone number in SmsPreference', () => {
    const userId = faker.datatype.uuid();
    const email = faker.internet.email();
    const phone = '';
    const deviceToken = faker.datatype.uuid();

    const props: UserPreferencesProps = {
      userId,
      emailPreferences: [
        {
          email,
          notificationType: 'Alert',
          enabled: true,
        },
      ],
      smsPreferences: [
        {
          phoneNumber: phone,
          notificationType: 'Alert',
          enabled: true,
        },
      ],
      pushPreferences: [
        {
          notificationType: 'Alert',
          enabled: true,
          deviceToken,
        },
      ],
    };

    const expectedError = new Error(`SmsPreference contains invalid phone number ${phone}`);
    expect(() => {
      UserPreferences.create(props);
    }).toThrowError(expectedError);
  });

  it('should return error for invalid device tokens in PushPreference', () => {
    const userId = faker.datatype.uuid();
    const email = faker.internet.email();
    const phone = faker.phone.number('+48 91 ### ## ##');
    const deviceToken = faker.datatype.uuid();
    const invalidDeviceToken = '';

    const props: UserPreferencesProps = {
      userId,
      emailPreferences: [
        {
          email,
          notificationType: 'Alert',
          enabled: true,
        },
      ],
      smsPreferences: [
        {
          phoneNumber: phone,
          notificationType: 'Alert',
          enabled: true,
        },
      ],
      pushPreferences: [
        {
          notificationType: 'Alert',
          enabled: true,
          deviceToken,
        },
        {
          notificationType: 'Alert',
          enabled: true,
          deviceToken: invalidDeviceToken,
        },
      ],
    };

    const expectedError = new Error(`PushPreference contains invalid device tokens`);
    expect(() => {
      UserPreferences.create(props);
    }).toThrowError(expectedError);
  });

  it('should not throw error for valid preferences', () => {
    const userId = faker.datatype.uuid();
    const email = faker.internet.email();
    const phone = faker.phone.number('+48 91 ### ## ##');
    const deviceToken = faker.datatype.uuid();

    const props: UserPreferencesProps = {
      userId,
      emailPreferences: [
        {
          email,
          notificationType: 'Alert',
          enabled: true,
        },
      ],
      smsPreferences: [
        {
          phoneNumber: phone,
          notificationType: 'Alert',
          enabled: true,
        },
      ],
      pushPreferences: [
        {
          notificationType: 'Alert',
          enabled: true,
          deviceToken,
        },
      ],
    };

    expect(() => {
      UserPreferences.create(props);
    }).not.toThrowError();

    const userPrefs = UserPreferences.create(props);

    expect(userPrefs.errorValue()).toBeUndefined();
    expect(userPrefs.isFailure).toBeFalsy();
    expect(userPrefs.isSuccess).toBeTruthy();

    const userPreferences = userPrefs.getValue();

    expect(userPreferences).toBeDefined();

    if (userPreferences) {
      expect(userPreferences.id).toBeDefined();
      expect(userPreferences.userId).toEqual(userId);
      expect(userPreferences.emailPreferences).toBeDefined();
      expect(userPreferences.emailPreferences[0].email).toEqual(email);
      expect(userPreferences.emailPreferences[0].enabled).toEqual(true);
      expect(userPreferences.emailPreferences[0].notificationType).toEqual('Alert');

      const { smsPreferences, pushPreferences } = userPreferences;

      expect(smsPreferences).toBeDefined();

      if (smsPreferences) {
        expect(smsPreferences[0].phoneNumber).toEqual(phone);
        expect(smsPreferences[0].enabled).toEqual(true);
        expect(smsPreferences[0].notificationType).toEqual('Alert');
      }

      expect(pushPreferences).toBeDefined();
      if (pushPreferences) {
        expect(pushPreferences[0].deviceToken).toEqual(deviceToken);
        expect(pushPreferences[0].enabled).toEqual(true);
        expect(pushPreferences[0].notificationType).toEqual('Alert');
      }
    }
  });
});

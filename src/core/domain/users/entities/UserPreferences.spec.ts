import { faker } from '@faker-js/faker';
import UserPreferences from './UserPreferences';

describe('UserPreferences', () => {
  it('should return error for invalid email in EmailPreference', () => {
    const userId = faker.datatype.uuid();
    const email = '';
    const phone = '';
    const deviceTokens = [faker.datatype.uuid()];

    const props = {
      userId,
      emailPreferences: {
        email,
        notificationType: 'Alert',
        enabled: true,
      },
      smsPreferences: {
        phoneNumber: phone,
        notificationType: 'Alert',
        enabled: true,
      },
      pushPreferences: {
        notificationType: 'Alert',
        enabled: true,
        deviceTokens,
      },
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
    const deviceTokens = [faker.datatype.uuid()];

    const props = {
      userId,
      emailPreferences: {
        email,
        notificationType: 'Alert',
        enabled: true,
      },
      smsPreferences: {
        phoneNumber: phone,
        notificationType: 'Alert',
        enabled: true,
      },
      pushPreferences: {
        notificationType: 'Alert',
        enabled: true,
        deviceTokens,
      },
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
    const deviceTokens = [faker.datatype.uuid(), ''];

    const props = {
      userId,
      emailPreferences: {
        email,
        notificationType: 'Alert',
        enabled: true,
      },
      smsPreferences: {
        phoneNumber: phone,
        notificationType: 'Alert',
        enabled: true,
      },
      pushPreferences: {
        notificationType: 'Alert',
        enabled: true,
        deviceTokens,
      },
    };

    const expectedError = new Error(
      `PushPreference contains invalid device tokens ${deviceTokens}`,
    );
    expect(() => {
      UserPreferences.create(props);
    }).toThrowError(expectedError);
  });

  it('should not throw error for valid preferences', () => {
    const userId = faker.datatype.uuid();
    const email = faker.internet.email();
    const phone = faker.phone.number('+48 91 ### ## ##');
    const deviceTokens = [faker.datatype.uuid()];

    const props = {
      userId,
      emailPreferences: {
        email,
        notificationType: 'Alert',
        enabled: true,
      },
      smsPreferences: {
        phoneNumber: phone,
        notificationType: 'Alert',
        enabled: true,
      },
      pushPreferences: {
        notificationType: 'Alert',
        enabled: true,
        deviceTokens,
      },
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
      expect(userPreferences.emailPreferences.email).toEqual(email);
      expect(userPreferences.emailPreferences.enabled).toEqual(true);
      expect(userPreferences.emailPreferences.notificationType).toEqual('Alert');

      expect(userPreferences.smsPreferences).toBeDefined();
      expect(userPreferences.smsPreferences?.phoneNumber).toEqual(phone);
      expect(userPreferences.smsPreferences?.enabled).toEqual(true);
      expect(userPreferences.smsPreferences?.notificationType).toEqual('Alert');

      expect(userPreferences.pushPreferences).toBeDefined();
      expect(userPreferences.pushPreferences?.deviceTokens).toEqual(deviceTokens);
      expect(userPreferences.pushPreferences?.enabled).toEqual(true);
      expect(userPreferences.pushPreferences?.notificationType).toEqual('Alert');
    }
  });
});

import { UserPreferences } from '@domain';
import { UniqueEntityId } from '@entities';
import { convertArrayToMap } from '@utils';
import UserPreferenceModel from './UserPreference.model';

export const mapFromUserPrefsToUserPrefsModel = (
  userPrefs: UserPreferences,
): UserPreferenceModel => {
  const { id, userId, emailPreferences, smsPreferences, pushPreferences, createdOn, updatedOn } =
    userPrefs;

  const userEmailPrefs = emailPreferences.map(({ email, enabled, notificationType }) => ({
    createdOn: createdOn || new Date(),
    updatedOn: updatedOn || new Date(),
    email,
    enabled,
    notificationType,
  }));

  const userPushPrefs = pushPreferences
    ? pushPreferences?.map(({ deviceToken, enabled, notificationType }) => ({
        createdOn: createdOn || new Date(),
        updatedOn: updatedOn || new Date(),
        deviceToken,
        enabled,
        notificationType,
      }))
    : [];

  const userSmsPrefs = smsPreferences
    ? smsPreferences.map(({ phoneNumber, enabled, notificationType }) => ({
        createdOn: createdOn || new Date(),
        updatedOn: updatedOn || new Date(),
        phoneNumber,
        enabled,
        notificationType,
      }))
    : [];

  return {
    createdOn: createdOn || new Date(),
    updatedOn: updatedOn || new Date(),
    uid: userId,
    identifier: id,
    emailPreferences: convertArrayToMap(userEmailPrefs, 'email'),
    pushPreferences: convertArrayToMap(userPushPrefs, 'deviceToken'),
    smsPreferences: convertArrayToMap(userSmsPrefs, 'phoneNumber'),
  };
};

export const mapFromUserPrefsModelToUserPrefs = (
  userPrefs: UserPreferenceModel,
): UserPreferences => {
  const {
    identifier,
    uid,
    emailPreferences: emailPrefs,
    smsPreferences: smsPrefs,
    pushPreferences: pushPrefs,
    createdOn,
    updatedOn,
  } = userPrefs;

  const emailPreferences = [];
  for (const email in emailPrefs) {
    if (Object.prototype.hasOwnProperty.call(emailPrefs, email)) {
      const emailPref = emailPrefs[email];
      const { notificationType, enabled, createdOn, updatedOn } = emailPref;

      emailPreferences.push({
        email,
        notificationType,
        enabled,
        createdOn,
        updatedOn,
      });
    }
  }

  const pushPreferences = []
  for (const deviceToken in pushPrefs) {
    if (Object.prototype.hasOwnProperty.call(pushPrefs, deviceToken)) {
      const pushPref = pushPrefs[deviceToken];
      const { notificationType, enabled, createdOn, updatedOn } = pushPref;

      pushPreferences.push({
        deviceToken,
        notificationType,
        enabled,
        createdOn,
        updatedOn,
      });
    }
  }

  const smsPreferences = []
  for (const phoneNumber in smsPrefs) {
    if (Object.prototype.hasOwnProperty.call(smsPrefs, phoneNumber)) {
      const smsPref = smsPrefs[phoneNumber];
      const { notificationType, enabled, createdOn, updatedOn } = smsPref;

      smsPreferences.push({
        phoneNumber,
        notificationType,
        enabled,
        createdOn,
        updatedOn,
      });
    }
  }

  const userPreferences = UserPreferences.create(
    {
      userId: uid,
      emailPreferences,
      smsPreferences,
      pushPreferences,
      createdOn,
      updatedOn,
    },
    new UniqueEntityId(identifier),
  );

  return userPreferences;
};

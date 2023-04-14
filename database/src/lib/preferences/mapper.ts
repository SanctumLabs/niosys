import { UserPreferences } from '@domain';
import UserPreferenceModel from './UserPreference.model';
import { UniqueEntityId } from '@entities';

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
    emailPreferences: userEmailPrefs,
    pushPreferences: userPushPrefs,
    smsPreferences: userSmsPrefs,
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

  const emailPreferences = emailPrefs.map(
    ({ email, enabled, notificationType, createdOn, updatedOn }) => ({
      email,
      notificationType,
      enabled,
      createdOn,
      updatedOn,
    }),
  );

  const pushPreferences = pushPrefs.map(
    ({ deviceToken, enabled, notificationType, createdOn, updatedOn }) => ({
      enabled,
      notificationType,
      deviceToken,
      createdOn,
      updatedOn,
    }),
  );

  const smsPreferences = smsPrefs.map(
    ({ phoneNumber, enabled, notificationType, createdOn, updatedOn }) => ({
      phoneNumber,
      enabled,
      notificationType,
      createdOn,
      updatedOn,
    }),
  );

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

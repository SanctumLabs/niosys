import { UserPreferences } from '@domain';
import UserPreferenceModel from './UserPreference.model';
import EmailPreferenceModel from './EmailPreference.model';
import PushPreferenceModel from './PushPreference.model';
import SmsPreferenceModel from './SmsPreference.model';

export const mapFromUserPrefsToUserPrefsModel = (
  userPrefs: UserPreferences,
): UserPreferenceModel => {
  const { id, userId, emailPreferences, smsPreferences, pushPreferences } = userPrefs;
  const userPrefModel = new UserPreferenceModel();

  const userEmailPrefs = emailPreferences.map(({ email, enabled, notificationType }) => {
    const emailPref = new EmailPreferenceModel();
    emailPref.email = email;
    emailPref.enabled = enabled;
    emailPref.notificationType = notificationType;

    return emailPref;
  });

  const userPushPrefs = pushPreferences
    ? pushPreferences?.map(({ deviceToken, enabled, notificationType }) => {
        const pushPref = new PushPreferenceModel();
        pushPref.deviceToken = deviceToken;
        pushPref.enabled = enabled;
        pushPref.notificationType = notificationType;

        return pushPref;
      })
    : [];

  const userSmsPrefs = smsPreferences
    ? smsPreferences.map(({ phoneNumber, enabled, notificationType }) => {
        const smsPref = new SmsPreferenceModel();
        smsPref.phoneNumber = phoneNumber;
        smsPref.enabled = enabled;
        smsPref.notificationType = notificationType;

        return smsPref;
      })
    : [];

  userPrefModel.emailPrefs = userEmailPrefs;
  userPrefModel.pushPrefs = userPushPrefs;
  userPrefModel.smsPrefs = userSmsPrefs;

  return userPrefModel;
};

export const mapFromUserPrefsModelToUserPrefs = (
  userPrefs: UserPreferenceModel,
): UserPreferences => {
  const { id, identifier, uid, emailPrefs, smsPrefs, pushPrefs, createdOn, updatedOn } = userPrefs;

  const emailPreferences = emailPrefs.map(({ email, enabled, notificationType }) => ({
    email,
    notificationType,
    enabled,
  }));

  const pushPreferences = pushPrefs.map(({ deviceToken, enabled, notificationType }) => ({
    enabled,
    notificationType,
    deviceToken,
  }));

  const smsPreferences = smsPrefs.map(({ phoneNumber, enabled, notificationType }) => ({
    phoneNumber,
    enabled,
    notificationType,
  }));

  const userPreferences = UserPreferences.create({
    userId: uid,
    emailPreferences,
    smsPreferences,
    pushPreferences,
    createdOn,
    updatedOn,
  });

  return userPreferences;
};

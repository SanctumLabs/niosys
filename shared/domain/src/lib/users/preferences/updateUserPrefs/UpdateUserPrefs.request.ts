import { isEmailValid, isPhoneValid } from '@utils';

type Prefs = {
  notificationType: string;
  enabled: boolean;
};

type PushPrefs = Prefs & {
  deviceToken: string;
};

type SmsPrefs = Prefs & {
  phoneNumber: string;
};

type EmailPrefs = Prefs & {
  email: string;
};

declare type UpdateUserPrefsCommand = {
  userId: string;
  preferences: {
    email: EmailPrefs[];
    sms?: SmsPrefs[];
    push?: PushPrefs[];
  };
};

export default class UpdateUserPrefsRequest {
  userId: string;
  preferences: {
    email: EmailPrefs[];
    sms?: SmsPrefs[];
    push?: PushPrefs[];
  };

  constructor(props: UpdateUserPrefsCommand) {
    const { userId, preferences: userPrefs } = props;

    if (!userId) {
      throw new Error(`UserId ${userId} is invalid`);
    }

    const { email, sms, push } = userPrefs;

    email.forEach(({ email, notificationType }) => {
      if (!isEmailValid(email)) {
        throw new Error(`Email ${email} is invalid`);
      }

      if (!notificationType) {
        throw new Error(`NotificationType ${notificationType} is invalid`);
      }
    });

    if (sms) {
      sms.forEach(({ phoneNumber, notificationType }) => {
        if (!isPhoneValid(phoneNumber)) {
          throw new Error(`Phone number ${sms} is invalid`);
        }

        if (!notificationType) {
          throw new Error(`NotificationType ${notificationType} is invalid`);
        }
      });
    }

    if (push) {
      push.forEach(({ deviceToken, notificationType }) => {
        if (!deviceToken) {
          throw new Error(`Device Token ${deviceToken} is invalid`);
        }

        if (!notificationType) {
          throw new Error(`NotificationType ${notificationType} is invalid`);
        }
      });
    }

    this.userId = userId;
    this.preferences = userPrefs;
  }
}

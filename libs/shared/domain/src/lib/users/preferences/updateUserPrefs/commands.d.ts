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

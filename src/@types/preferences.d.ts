type Preferences = {
  notificationType: string;
  enabled: boolean;
};

type EmailPreference = Preferences & {
  email: string;
};

type SmsPreference = Preferences & {
  phoneNumber: string;
};

type PushPreference = Preferences & {
  deviceTokens: string[];
};

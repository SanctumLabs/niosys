export type SendAndroidNotificationCommand = {
  token: string;
  title: string;
  message: string;
};

export type SendAndroidNotificationResponse = {
  status: boolean;
  message: string;
};

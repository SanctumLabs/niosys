export type SendPushNotificationRequest = {
  token: string;
  title: string;
  message: string;
};

export type SendPushNotificationResponse = {
  status: boolean;
  message: string;
};

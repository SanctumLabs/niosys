export type SendNotificationRequest = {
  userId: string;
  notificationType: string;
  channels: {
    email: EmailRequest;
    sms?: SmsRequest;
    push?: PushRequest;
  };
};

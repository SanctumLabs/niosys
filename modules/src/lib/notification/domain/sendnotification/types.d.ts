type SendNotificationRequest = {
  userId: string;
  notificationType: NotificationType;
  channels: {
    email: EmailRequest;
    sms?: SmsRequest;
    push?: PushRequest;
  };
};

type SendNotificationResponse = {
  status: boolean;
  message: string;
};

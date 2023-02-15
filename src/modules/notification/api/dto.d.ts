declare type NotificationRequestDto = {
  userId: string;
  notificationType: string;
  channels: {
    email: EmailRequestDto;
    sms: SmsApiRequestDto;
    push: PushApiRequestDto;
  };
};

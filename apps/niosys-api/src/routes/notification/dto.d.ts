declare type NotificationRequestDto = {
  userId: string;
  notificationType: string;
  channels: {
    email: EmailApiRequestDto;
    sms: SmsApiRequestDto;
    push: PushApiRequestDto;
  };
};

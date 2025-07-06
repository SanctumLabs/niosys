enum NotificationChannel {
  EMAIL = 'email',
  SMS = 'sms',
  PUSH = 'push',
  UNKNOWN = 'unknown',
}

export const stringToNotificationChannel = (value: string): NotificationChannel => {
  const valueLower = value.toLowerCase();
  if (Object.values(NotificationChannel).includes(valueLower as NotificationChannel)) {
      return value as NotificationChannel;
  }
  return NotificationChannel.UNKNOWN;
}

export default NotificationChannel;

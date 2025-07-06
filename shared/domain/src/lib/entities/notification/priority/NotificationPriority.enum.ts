export enum NotificationPriority {
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low',
}

export const stringToNotificationPriority = (value: string): NotificationPriority | undefined => {
  const valueLower = value.toLowerCase();
  if (Object.values(NotificationPriority).includes(valueLower as NotificationPriority)) {
      return value as NotificationPriority;
  }
  return undefined;
}

export default NotificationPriority;

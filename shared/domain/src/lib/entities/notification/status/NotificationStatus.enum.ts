enum NotificationStatus {
  SUCCESS = 'success',
  DELIVERED = 'delivered',
  FAILED = 'failed',
  PENDING = 'pending',
  RECEIVED = 'received',
  UNKNOWN = 'unknown',
}

export default NotificationStatus;

export function stringToNotificationStatus(value: string): NotificationStatus {
  switch (value) {
    case 'success':
      return NotificationStatus.SUCCESS;
    case 'delivered':
      return NotificationStatus.DELIVERED;
    case 'failed':
      return NotificationStatus.FAILED;
    case 'pending':
      return NotificationStatus.PENDING;
    case 'received':
      return NotificationStatus.RECEIVED;
    default:
      return NotificationStatus.UNKNOWN;
  }
}

export function notificationStatusToString(status: NotificationStatus): string {
  switch (status) {
    case NotificationStatus.SUCCESS:
      return 'success';
    case NotificationStatus.DELIVERED:
      return 'delivered';
    case NotificationStatus.FAILED:
      return 'failed';
    case NotificationStatus.PENDING:
      return 'pending';
    case NotificationStatus.RECEIVED:
      return 'received';
    default:
      return 'unknown';
  }
}
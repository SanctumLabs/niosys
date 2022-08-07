import { inject, injectable } from 'inversify';
import types from '@di/modules';
import logger from '@logger';
import NotificationSvc, {
  NotificationRequest,
} from '@domain/notifications/sendnotification/NotificationSvc';
import QueueSvc from '@core/adapters/QueueSvc';

@injectable()
export default class NotificationServiceImpl implements NotificationSvc {
  private emailQueueSvc: QueueSvc;
  private smsQueueSvc: QueueSvc;
  private iosQueueSvc: QueueSvc;
  private androidQueueSvc: QueueSvc;

  constructor(
    @inject(types.EmailQueue) emailQueueSvc: QueueSvc,
    @inject(types.SmsQueue) smsQueueSvc: QueueSvc,
    @inject(types.IosPushQueue) iosQueueSvc: QueueSvc,
    @inject(types.AndroidPushQueue) androidQueueSvc: QueueSvc,
  ) {
    this.emailQueueSvc = emailQueueSvc;
    this.smsQueueSvc = smsQueueSvc;
    this.iosQueueSvc = iosQueueSvc;
    this.androidQueueSvc = androidQueueSvc;
  }

  async sendNotification(request: NotificationRequest): Promise<void> {
    const {
      id,
      user,
      channels: { email, sms, push },
      publishedAt,
    } = request;

    try {
      const emailNotification = {
        id,
        user,
        email,
        publishedAt,
      };

      const smsNotification = {
        id,
        user,
        sms,
        publishedAt,
      };

      const pushNotification = {
        id,
        user,
        push,
        publishedAt,
      };

      await this.emailQueueSvc.send(emailNotification);
      await this.smsQueueSvc.send(smsNotification);
      await this.androidQueueSvc.send(pushNotification);
      await this.iosQueueSvc.send(pushNotification);
      return;
    } catch (error) {
      logger.error(`Failed to send notification request: ${request}`, error);
      throw new Error(`Failed to send notification to ${request.user}`);
    }
  }
}

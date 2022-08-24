import { inject, injectable } from 'inversify';
import types from '@di/modules';
import logger from '@logger';
import NotificationSvc from '@domain/notifications/sendnotification/NotificationSvc';
import QueueSvc from '@core/adapters/QueueSvc';
import Notification from '@core/domain/notifications/entities';

@injectable()
export default class NotificationServiceImpl implements NotificationSvc {
  private emailQueueSvc: QueueSvc;
  private smsQueueSvc: QueueSvc;
  private pnQueueSvc: QueueSvc;

  constructor(
    @inject(types.EmailQueue) emailQueueSvc: QueueSvc,
    @inject(types.SmsQueue) smsQueueSvc: QueueSvc,
    @inject(types.PnQueue) pnQueueSvc: QueueSvc,
  ) {
    this.emailQueueSvc = emailQueueSvc;
    this.smsQueueSvc = smsQueueSvc;
    this.pnQueueSvc = pnQueueSvc;
  }

  async sendNotification(request: Notification): Promise<void> {
    const { id, user, email, sms, push, publishedAt } = request;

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

      if (email) {
        await this.emailQueueSvc.send(emailNotification);
      }

      if (sms) {
        await this.smsQueueSvc.send(smsNotification);
      }

      if (push) {
        await this.pnQueueSvc.send(pushNotification);
      }
      return;
    } catch (error) {
      logger.error(`Failed to send notification request: ${request}`, error);
      throw new Error(`Failed to send notification to ${request.user}`);
    }
  }
}

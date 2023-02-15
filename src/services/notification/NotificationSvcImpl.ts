import { inject, injectable } from 'inversify';
import types from '@di/modules';
import logger from '@logger';
import NotificationSvc from '@domain/notifications/sendnotification/NotificationSvc';
import QueueSvc from '@core/adapters/QueueSvc';
import Notification from 'modules/notification/domain/entities';
import NotificationRepository from '@core/domain/notifications/NotificationRepository';

@injectable()
export default class NotificationServiceImpl implements NotificationSvc {
  private emailQueueSvc: QueueSvc;
  private smsQueueSvc: QueueSvc;
  private pnQueueSvc: QueueSvc;
  private notificationRepo: NotificationRepository;

  constructor(
    @inject(types.EmailQueue) emailQueueSvc: QueueSvc,
    @inject(types.SmsQueue) smsQueueSvc: QueueSvc,
    @inject(types.PnQueue) pnQueueSvc: QueueSvc,
    @inject(types.NotificationRepository) notificationRepo: NotificationRepository,
  ) {
    this.emailQueueSvc = emailQueueSvc;
    this.smsQueueSvc = smsQueueSvc;
    this.pnQueueSvc = pnQueueSvc;
    this.notificationRepo = notificationRepo;
  }

  async sendNotification(request: Notification): Promise<void> {
    const { id, user, email, sms, push, publishedAt } = request;

    try {
      await this.notificationRepo.create(request);

      if (email) {
        const emailNotification = {
          id,
          user,
          email,
          publishedAt,
        };
        await this.emailQueueSvc.send(emailNotification);
      }

      if (sms) {
        const smsNotification = {
          id,
          user,
          sms,
          publishedAt,
        };

        await this.smsQueueSvc.send(smsNotification);
      }

      if (push) {
        const pushNotification = {
          id,
          user,
          push,
          publishedAt,
        };

        await this.pnQueueSvc.send(pushNotification);
      }
      return;
    } catch (error) {
      logger.error(`Failed to send notification request: ${request}`, error);
      throw new Error(`Failed to send notification to ${request.user}`);
    }
  }
}

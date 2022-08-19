import types from '@di/modules';
import { inject, injectable } from 'inversify';
import UniqueEntityId from '@core/entities/UniqueEntityId';
import logger from '@logger';
import UseCase from '../../../usecase/UseCase';
import { SendNotificationRequest, SendNotificationResponse } from './SendNotification.types';
import NotificationSvc, { NotificationRequest } from './NotificationSvc';
import UserRepository from '../../users/UserRepository';
import { SendNotificationError } from './exceptions';

@injectable()
export default class SendNotification
  implements UseCase<SendNotificationRequest, Promise<SendNotificationResponse>>
{
  private notificationSvc: NotificationSvc;
  private userRepo: UserRepository;

  constructor(
    @inject(types.NotificationSvc) notificationSvc: NotificationSvc,
    @inject(types.UserRepository) userRepo: UserRepository,
  ) {
    this.notificationSvc = notificationSvc;
    this.userRepo = userRepo;
  }

  async execute(request: SendNotificationRequest): Promise<SendNotificationResponse> {
    const { userId, channels } = request;

    try {
      const user = await this.userRepo.findById(userId);
      if (!user) {
        throw new Error(`User with id ${userId} not found`);
      }

      const { email, phoneNumber, devices } = user;

      const notificationId = new UniqueEntityId();
      const notificationPublishedAt = new Date();

      const notification: NotificationRequest = {
        id: notificationId.toValue(),
        user: {
          id: userId,
          email: email.value,
          phone: phoneNumber?.value,
          deviceTokens: devices.map((device) => device.token),
        },
        channels,
        publishedAt: notificationPublishedAt,
      };

      await this.notificationSvc.sendNotification(notification);
      return {
        status: true,
        message: `Successfully sent out notification to ${userId}`,
      };
    } catch (error) {
      logger.error(`Failed to send out notification to userId ${userId}`, error);
      const err = error as Error;
      const { message } = err;
      throw new SendNotificationError(message);
    }
  }
}

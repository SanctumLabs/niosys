import types from '@di/modules';
import { inject, injectable } from 'inversify';
import logger from '@logger';
import UseCase from '../../../usecase/UseCase';
import NotificationSvc from './NotificationSvc';
import UserRepository from '../../users/UserRepository';
import { SendNotificationError } from './exceptions';
import Notification from '../entities';
import SendSms from '../sendsms';
import SendEmail from '../sendemail';
import SendPushNotification from '../sendpushnotification/SendPushNotification';
import GetUserPrefs from '@core/domain/users/preferences/getUserPrefs';
import { createEmailFromEmailPref, createSmsFromSmsPref } from './utils';
import Sms from '../sendsms/entities/Sms.entity';

@injectable()
export default class SendNotification
  implements UseCase<SendNotificationRequest, Promise<SendNotificationResponse>>
{
  private notificationSvc: NotificationSvc;
  private userRepo: UserRepository;
  private sendSms: SendSms;
  private sendEmail: SendEmail;
  private sendPushNotification: SendPushNotification;
  private getUserPrefs: GetUserPrefs;

  constructor(
    @inject(types.NotificationSvc) notificationSvc: NotificationSvc,
    @inject(types.UserRepository) userRepo: UserRepository,
    @inject(types.SendSms) sendSms: SendSms,
    @inject(types.SendEmail) sendEmail: SendEmail,
    @inject(types.SendPushNotification) sendPushNotification: SendPushNotification,
    @inject(types.GetUserPrefs) getUserPrefs: GetUserPrefs,
  ) {
    this.notificationSvc = notificationSvc;
    this.userRepo = userRepo;
    this.sendEmail = sendEmail;
    this.sendSms = sendSms;
    this.sendPushNotification = sendPushNotification;
    this.getUserPrefs = getUserPrefs;
  }

  async execute(request: SendNotificationRequest): Promise<SendNotificationResponse> {
    const { userId, notificationType, channels } = request;

    try {
      const user = await this.userRepo.findById(userId);
      if (!user) {
        throw new SendNotificationError({
          name: 'USER_NOT_FOUND_ERROR',
          message: `User with id ${userId} not found`,
          cause: new Error(`User with id ${userId} not found`),
        });
      }
      const { email: emailChannel, sms: smsChannel, push: pushChannel } = channels;

      const userPrefs = await this.getUserPrefs.execute(userId);

      const { emailPreferences, smsPreferences, pushPreferences } = userPrefs;

      const smsNotifications: Sms[] = [];

      const emails = emailPreferences
        .map((emailPref) =>
          createEmailFromEmailPref(userId, emailPref, emailChannel, notificationType),
        )
        .filter((email) => email != null || email != undefined);

      if (smsPreferences && smsChannel) {
        const smses = smsPreferences
          .map((smsPref) => createSmsFromSmsPref(userId, smsPref, smsChannel, notificationType))
          .filter((sms) => sms != null || sms != undefined);

        smsNotifications.push(smses);
      }

      if (pushPreferences && push) {
        // match push preferences
      }

      // build notification request
      const notificationRequest = {
        user,
        channels,
        publishedAt: new Date(),
      };

      // create notification
      const notification = Notification.create(notificationRequest);

      // send notification
      await this.notificationSvc.sendNotification(notification);
      return {
        status: true,
        message: `Successfully sent out notification to ${userId}`,
      };
    } catch (error) {
      logger.error(`Failed to send out notification to userId ${userId}`, error);
      throw new SendNotificationError({
        name: 'SEND_NOTIFICATION_ERROR',
        message: `Failed to send out notification to userId ${userId}`,
        cause: error,
      });
    }
  }
}

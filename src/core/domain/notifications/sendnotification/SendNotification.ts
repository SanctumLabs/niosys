import types from '@di/modules';
import { inject, injectable } from 'inversify';
import logger from '@logger';
import UseCase from '../../../usecase/UseCase';
import { SendNotificationRequest, SendNotificationResponse } from './SendNotification.types';
import NotificationSvc from './NotificationSvc';
import UserRepository from '../../users/UserRepository';
import { SendNotificationError } from './exceptions';
import Notification from '../entities';
import SendSms from '../sendsms';
import SendEmail from '../sendemail';
import SendPushNotification from '../sendpushnotification/SendPushNotification';
import GetUserPrefs from '@core/domain/users/preferences/getUserPrefs';
import Email from '../sendemail/entities/Email.entity';
import { EmailParticipant } from '../sendemail/entities';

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
        throw new Error(`User with id ${userId} not found`);
      }
      const { email: emailChannel, sms, push } = channels;

      // match with user preferences
      const userPrefs = await this.getUserPrefs.execute(userId);

      const { emailPreferences, smsPreferences, pushPreferences } = userPrefs;

      emailPreferences.forEach((emailPref) => {
        const { email, enabled } = emailPref;
        if (enabled && emailPref.notificationType === notificationType) {
          Email.create({
            recipient: EmailParticipant.create({ email }),
          });

          // add to email notification
        }
      });

      if (smsPreferences && sms) {
        // match sms preferences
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
      const err = error as Error;
      const { message } = err;
      throw new SendNotificationError(message);
    }
  }
}

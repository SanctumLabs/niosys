import types from '@di/modules';
import { inject, injectable } from 'inversify';
import logger from '@logger';
import { SendNotificationError } from './exceptions';
import { Notification } from '../../entities';
import {
  createEmailFromEmailPref,
  createPushNotificationFromPref,
  createSmsFromSmsPref,
} from './utils';
import GetUserPrefs from '../../users/preferences/getUserPrefs';
import UseCase from '../../UseCase';
import UserRepository from '../../users/UserRepository';
import { SendNotificationResponse } from './SendNotification.response';
import { SendNotificationRequest } from './SendNotification.request';
import SendEmail from '../sendemail';
import SendSms from '../sendsms';
import { SendIosPushNotification, SendAndroidPushNotification } from '../sendpushnotification';

@injectable()
export default class SendNotification
  implements UseCase<SendNotificationRequest, Promise<SendNotificationResponse>>
{
  private sendEmail: SendEmail;
  private sendSms: SendSms;
  private sendIosPn: SendIosPushNotification;
  private sendAndroidPn: SendAndroidPushNotification;
  private userRepo: UserRepository;
  private getUserPrefs: GetUserPrefs;

  constructor(
    @inject(types.SendEmail) sendEmail: SendEmail,
    @inject(types.SendSms) sendSms: SendSms,
    @inject(types.SendAndroidPn) sendAndroidPn: SendAndroidPushNotification,
    @inject(types.SendIosPn) sendIosPn: SendIosPushNotification,
    @inject(types.UserRepository) userRepo: UserRepository,
    @inject(types.GetUserPrefs) getUserPrefs: GetUserPrefs,
  ) {
    this.sendEmail = sendEmail;
    this.sendSms = sendSms;
    this.sendAndroidPn = sendAndroidPn;
    this.sendIosPn = sendIosPn;
    this.userRepo = userRepo;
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

      const userPrefs = await this.getUserPrefs.execute(userId);

      const { emailPreferences, smsPreferences, pushPreferences } = userPrefs;

      const { email: emailChannel, sms: smsChannel, push: pushChannel } = channels;

      const notifications: Notification[] = [];

      emailPreferences
        .map((emailPref) => createEmailFromEmailPref(emailPref, emailChannel, notificationType))
        .filter((email) => email != null || email != undefined)
        .forEach((emailNotification) => {
          const notificationRequest = {
            user,
            channels: {
              email: {
                email: emailNotification,
                status: 'pending',
              },
            },
            publishedAt: new Date(),
          };

          // eslint-disable-next-line @typescript-eslint/ban-ts-comment
          // @ts-ignore
          const notification = Notification.create(notificationRequest);
          notifications.push(notification);
        });

      if (smsPreferences && smsChannel) {
        smsPreferences
          .map((smsPref) => createSmsFromSmsPref(smsPref, smsChannel, notificationType))
          .filter((sms) => sms != null || sms != undefined)
          .forEach((smsNotification) => {
            const notificationRequest = {
              user,
              channels: {
                sms: {
                  sms: smsNotification,
                  status: 'pending',
                },
              },
              publishedAt: new Date(),
            };

            // eslint-disable-next-line @typescript-eslint/ban-ts-comment
            // @ts-ignore
            const notification = Notification.create(notificationRequest);
            notifications.push(notification);
          });
      }

      if (pushPreferences && pushChannel) {
        pushPreferences
          .map((pushPref) =>
            createPushNotificationFromPref(pushPref, pushChannel, notificationType),
          )
          .filter((notification) => notification != null || notification != undefined)
          .forEach((pn) => {
            const notificationRequest = {
              user,
              channels: {
                push: {
                  push: pn,
                  status: 'pending',
                },
              },
              publishedAt: new Date(),
            };

            // eslint-disable-next-line @typescript-eslint/ban-ts-comment
            // @ts-ignore
            const notification = Notification.create(notificationRequest);
            notifications.push(notification);
          });
      }

      const notificationRequests = notifications.map((notification) => {
        this.notificationSvc.sendNotification(notification);
      });

      return await Promise.allSettled(notificationRequests).then(() => {
        return {
          status: true,
          message: `Successfully sent out notification to ${userId}`,
        };
      });
    } catch (error) {
      logger.error(`Failed to send out notification to userId ${userId}`, error);
      throw new SendNotificationError({
        name: 'SEND_NOTIFICATION_ERROR',
        message: `Failed to send out notification to userId ${userId}, ${error}`,
        cause: error as Error,
      });
    }
  }
}

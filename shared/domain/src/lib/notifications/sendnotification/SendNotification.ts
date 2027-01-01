import types from '@di/modules';
import { inject, injectable } from 'inversify';
import logger from '@logger';
import { SendNotificationError } from './exceptions';
import { UserPreferences } from '../../entities';
import GetUserPrefs from '../../users/preferences/getUserPrefs';
import UseCase from '../../UseCase';
import UserRepository from '../../users/UserRepository';
import { SendNotificationResponse } from './SendNotification.response';
import { SendNotificationRequest } from './SendNotification.request';
import SendEmail, { SendEmailRequest } from '../sendemail';
import SendSms from '../sendsms';
import { SendIosPushNotification, SendAndroidPushNotification } from '../sendpushnotification';
import SendSmsRequest from '../sendsms/SendSms.request';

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

    const user = await this.userRepo.findById(userId);

    if (!user) {
      throw new SendNotificationError({
        name: 'USER_NOT_FOUND_ERROR',
        message: `User with id ${userId} not found`,
        cause: new Error(`User with id ${userId} not found`),
      });
    }

    try {
      let userPrefs: UserPreferences;
      try {
        userPrefs = await this.getUserPrefs.execute(userId);
      } catch (error) {
        if ((error as Error).name === 'USER_PREFERENCES_NOT_FOUND') {
          return {
            status: false,
            message: `User ${userId} has no notification preferences (set them with PUT /api/users/${userId}/preferences); nothing was sent`,
          };
        }
        throw error;
      }

      const { emailPreferences, smsPreferences, pushPreferences } = userPrefs;

      const { email: emailChannel, sms: smsChannel, push: pushChannel } = channels;

      const dispatches: Promise<unknown>[] = [];

      if (emailChannel) {
        const { subject, message, attachments } = emailChannel;
        const emailAddresses = new Set(
          emailPreferences
            .filter((pref) => pref.enabled && pref.notificationType === notificationType)
            .map((pref) => pref.email),
        );

        emailAddresses.forEach((email) => {
          const emailRequest = new SendEmailRequest({
            userId,
            email,
            subject,
            message,
            attachments: attachments
              ? attachments.map(({ filename, content, type }) => ({
                  filename,
                  content,
                  type,
                }))
              : [],
          });

          dispatches.push(this.sendEmail.execute(emailRequest));
        });
      }

      if (smsPreferences && smsChannel) {
        smsPreferences.forEach((smsPref) => {
          const { phoneNumber, enabled, notificationType: prefNotificationType } = smsPref;
          const { message } = smsChannel;

          if (enabled && prefNotificationType === notificationType) {
            const smsRequest = new SendSmsRequest({
              recipient: phoneNumber,
              message,
            });

            dispatches.push(this.sendSms.execute(smsRequest));
          }
        });
      }

      if (pushPreferences && pushChannel) {
        pushPreferences.forEach((pushPref) => {
          const { deviceToken, enabled, notificationType: prefNotificationType } = pushPref;
          const { title, message } = pushChannel;

          if (enabled && prefNotificationType === notificationType) {
            dispatches.push(
              this.sendAndroidPn.execute({
                token: deviceToken,
                title,
                message,
              }),
            );

            dispatches.push(
              this.sendIosPn.execute({
                token: deviceToken,
                title,
                message,
              }),
            );
          }
        });
      }

      if (dispatches.length === 0) {
        return {
          status: false,
          message: `No enabled preference of user ${userId} matches notification type ${notificationType}; nothing was sent`,
        };
      }

      await Promise.all(dispatches);

      return {
        status: true,
        message: 'Successfully sent out notification',
      };
    } catch (error) {
      logger.error(`Failed to send out notification to userId ${userId}`, error);
      throw new SendNotificationError({
        name: 'SEND_NOTIFICATION_ERROR',
        message: `Failed to send out notification to userId ${userId}`,
        cause: error as Error,
      });
    }
  }
}

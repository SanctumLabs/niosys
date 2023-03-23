import types from '@di/modules';
import { inject, injectable } from 'inversify';
import logger from '@logger';
import { SendNotificationError } from './exceptions';
// import { Notification } from '../../entities';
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
      const userPrefs = await this.getUserPrefs.execute(userId);

      const { emailPreferences, smsPreferences, pushPreferences } = userPrefs;

      const { email: emailChannel, sms: smsChannel, push: pushChannel } = channels;

      emailPreferences.forEach((emailPref) => {
        const { enabled } = emailPref;
        const { subject, message, attachments } = emailChannel;
        if (enabled && emailPref.notificationType === notificationType) {
          const emailRequest = new SendEmailRequest({
            userId,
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

          this.sendEmail.execute(emailRequest);
        }
      });

      if (smsPreferences && smsChannel) {
        smsPreferences.forEach((smsPref) => {
          const { phoneNumber, enabled, notificationType: prefNotificationType } = smsPref;
          const { message } = smsChannel;

          if (enabled && prefNotificationType === notificationType) {
            const smsRequest = new SendSmsRequest({
              sender: '',
              recipients: [phoneNumber],
              message,
            });

            this.sendSms.execute(smsRequest);
          }
        });
      }

      if (pushPreferences && pushChannel) {
        pushPreferences.forEach((pushPref) => {
          const { deviceToken, enabled, notificationType: prefNotificationType } = pushPref;
          const { title, message } = pushChannel;

          if (enabled && prefNotificationType === notificationType) {
            this.sendAndroidPn.execute({
              token: deviceToken,
              title,
              message,
            });

            this.sendIosPn.execute({
              token: deviceToken,
              title,
              message,
            });
          }
        });
      }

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

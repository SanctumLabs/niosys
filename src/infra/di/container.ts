import { makeLoggerMiddleware } from 'inversify-logger-middleware';
import { Container } from 'inversify';
import config from '@config';
import SendEmail from '@domain/sendemail';
import EmailSvc from '@domain/sendemail/EmailSvc';
import EmailService from '@emailSvc';
import SendSms from '@domain/sendsms';
import SmsService from '@domain/sendsms/SmsSvc';
import SmsServiceImpl from '@smsSvc';
import SendNotification from '@domain/sendnotification';
import NotificationSvc from '@domain/sendnotification/NotificationSvc';
import NotificationServiceImpl from '@notificationSvc';
import RestClient from '@restClient';
import DatabaseClient from '@dbClient';
import UserRepository from '@core/domain/users/UserRepository';
import UserRepositoryImpl from '@database/users/UserRepositoryImpl';
import DeviceRepository from '@core/domain/devices/DeviceRepository';
import DeviceRepositoryImpl from '@database/devices/DeviceRepositoryImpl';
import RegisterUser from '@core/domain/users/registeruser';
import GetUserById from '@core/domain/users/getuserbyid/GetUserById';
import RegisterDevice from '@core/domain/devices/registerdevice';
import { GetDeviceById } from '@core/domain/devices/getdevice';
import QueueClient from '@queueClient';
import QueueSvc from '@core/adapters/QueueSvc';
import PushNotificationClient from '@infra/pnClient/PnClient';
import {
  EmailQueueSvcImpl,
  SmsQueueSvcImpl,
  AndroidPnQueueSvcImpl,
  IOSPnQueueSvcImpl,
} from '@services';
import modules from './modules';
import '@restapi/email';
import '@restapi/sms';
import '@restapi/notification';
import '@restapi/users';
import '@restapi/devices';

const container = new Container();

if (config.env.environment === 'development') {
  const logger = makeLoggerMiddleware();
  container.applyMiddleware(logger);
}

container.bind<SendEmail>(modules.SendEmail).to(SendEmail);
container.bind<EmailSvc>(modules.EmailSvc).to(EmailService);
container.bind<SendSms>(modules.SendSms).to(SendSms);
container.bind<SmsService>(modules.SmsSvc).to(SmsServiceImpl);
container.bind<SendNotification>(modules.SendNotification).to(SendNotification);
container.bind<NotificationSvc>(modules.NotificationSvc).to(NotificationServiceImpl);
container.bind<RestClient>(modules.RestClient).to(RestClient);
container.bind<DatabaseClient>(modules.DatabaseClient).to(DatabaseClient);
container.bind<UserRepository>(modules.UserRepository).to(UserRepositoryImpl);
container.bind<DeviceRepository>(modules.DeviceRepository).to(DeviceRepositoryImpl);
container.bind<RegisterUser>(modules.RegisterUser).to(RegisterUser);
container.bind<GetUserById>(modules.GetUserById).to(GetUserById);
container.bind<RegisterDevice>(modules.RegisterDevice).to(RegisterDevice);
container.bind<GetDeviceById>(modules.GetDeviceById).to(GetDeviceById);
container.bind<QueueClient>(modules.QueueClient).to(QueueClient);
container.bind<QueueSvc>(modules.EmailQueue).to(EmailQueueSvcImpl);
container.bind<QueueSvc>(modules.SmsQueue).to(SmsQueueSvcImpl);
container.bind<QueueSvc>(modules.AndroidPushQueue).to(AndroidPnQueueSvcImpl);
container.bind<QueueSvc>(modules.IosPushQueue).to(IOSPnQueueSvcImpl);
container.bind<PushNotificationClient>(modules.PushNotificationClient).to(PushNotificationClient);

export default container;

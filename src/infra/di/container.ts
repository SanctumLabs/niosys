import { makeLoggerMiddleware } from 'inversify-logger-middleware';
import { Container } from 'inversify';
import config from '@config';
import SendEmail from '@core/domain/notifications/sendemail';
import EmailSvc from '@core/domain/notifications/sendemail/EmailSvc';
import EmailService from '@emailSvc';
import SendSms from '@domain/notifications/sendsms';
import SmsService from '@domain/notifications/sendsms/SmsSvc';
import SmsServiceImpl from '@smsSvc';
import SendNotification from '@domain/notifications/sendnotification';
import NotificationSvc from '@domain/notifications/sendnotification/NotificationSvc';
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
import CacheClient from '@cacheClient';
import QueueSvc from '@core/adapters/QueueSvc';
import PushNotificationClient from '@infra/pnClient/PnClient';
import {
  EmailQueueSvcImpl,
  SmsQueueSvcImpl,
  AndroidPnQueueSvcImpl,
  IOSPnQueueSvcImpl,
} from '@services';
import Worker from '@core/adapters/Worker';
import { EmailDltWorker, EmailRetryWorker, EmailWorker } from '@workers/email';
import { SmsDltWorker, SmsRetryWorker, SmsWorker } from '@workers/sms';
import { IOSPnDltWorker, IOSPnRetryWorker, IOSPnWorker } from '@workers/ios';
import { AndroidPnDltWorker, AndroidPnRetryWorker, AndroidPnWorker } from '@workers/android';
import AndroidPnSvc from '@core/domain/notifications/sendandroidpn/AndroidPnSvc';
import IOSPnSvc from '@core/domain/notifications/sendiospn/IosPnSvc';
import AndroidPnService from '@androidPnSvc';
import IosPnService from '@iosPnSvc';
import DocDbClient from '@infra/docdb';
import NotificationRepository from '@core/domain/notifications/NotificationRepository';
import NotificationRepoLog from '@database/notifications';
import { ConsumerClient, ProducerClient } from '@infra/broker';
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
container.bind<DocDbClient>(modules.DocDbClient).to(DocDbClient);
container.bind<UserRepository>(modules.UserRepository).to(UserRepositoryImpl);
container.bind<DeviceRepository>(modules.DeviceRepository).to(DeviceRepositoryImpl);
container.bind<NotificationRepository>(modules.NotificationRepository).to(NotificationRepoLog);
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
container.bind<Worker>(modules.EmailWorker).to(EmailWorker);
container.bind<Worker>(modules.EmailRetryWorker).to(EmailRetryWorker);
container.bind<Worker>(modules.EmailDltWorker).to(EmailDltWorker);
container.bind<Worker>(modules.SmsWorker).to(SmsWorker);
container.bind<Worker>(modules.SmsDltWorker).to(SmsDltWorker);
container.bind<Worker>(modules.SmsRetryWorker).to(SmsRetryWorker);
container.bind<Worker>(modules.IOSWorker).to(IOSPnWorker);
container.bind<Worker>(modules.IOSDltWorker).to(IOSPnDltWorker);
container.bind<Worker>(modules.IOSRetryWorker).to(IOSPnRetryWorker);
container.bind<Worker>(modules.AndroidWorker).to(AndroidPnWorker);
container.bind<Worker>(modules.AndroidDltWorker).to(AndroidPnDltWorker);
container.bind<Worker>(modules.AndroidRetryWorker).to(AndroidPnRetryWorker);
container.bind<AndroidPnSvc>(modules.AndroidPnSvc).to(AndroidPnService);
container.bind<IOSPnSvc>(modules.IOSPnSvc).to(IosPnService);
container.bind<CacheClient>(modules.CacheClient).to(CacheClient);
container.bind<ProducerClient>(modules.ProducerClient).to(ProducerClient);
container.bind<ConsumerClient>(modules.ConsumerClient).to(ConsumerClient);

export default container;

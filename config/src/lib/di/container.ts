import { makeLoggerMiddleware } from 'inversify-logger-middleware';
import { Container } from 'inversify';
import config from '@envConfig';
import SendEmail from '@notification/domain/sendemail';
import EmailSvc from '@notification/domain/sendemail/EmailSvc';
import EmailService from '@emailSvc';
import SendSms from '@notification/domain/sendsms';
import SmsService from '@notification/domain/sendsms/SmsSvc';
import SmsServiceImpl from '@smsSvc';
import SendNotification from '@notification/domain/sendnotification';
import NotificationSvc from '@notification/domain/sendnotification/NotificationSvc';
import RestClient from '@restClient';
import DatabaseClient from '@dbClient';
import UserRepository from '@users/domain/UserRepository';
import UserRepositoryImpl from '@users/database/UserRepositoryImpl';
import UserPreferencesRepo from '@users/domain/UserPreferencesRepo';
import UserPreferencesRepoImpl from '@users/database/UserPreferencesRepoImpl';
import DeviceRepository from '@devices/domain/DeviceRepository';
import DeviceRepositoryImpl from '@devices/database/DeviceRepositoryImpl';
import RegisterUser from '@users/domain/registeruser';
import GetUserById from '@users/domain/getuserbyid/GetUserById';
import RegisterDevice from '@devices/domain/registerdevice';
import { GetDeviceById } from '@devices/domain/getdevice';
import UpdateUserPrefs from '@users/domain/preferences/updateUserPrefs';
import GetUserPrefs from '@users/domain/preferences/getUserPrefs';
import RabbitMqClient from '@rabbitMqClient';
import CacheClient from '@cacheClient';
import KvDbClient from '@kvDbClient';
import QueueSvc from '@core/adapters/QueueSvc';
import { ApnPushNotificationClient, FCMPushNotificationClient } from '@pnClient';
import { EmailQueueSvcImpl, SmsQueueSvcImpl, PnQueueSvcImpl } from '@services';
import Worker from '@core/adapters/Worker';
import { EmailDltWorker, EmailRetryWorker, EmailWorker } from '@workers/email';
import { SmsDltWorker, SmsRetryWorker, SmsWorker } from '@workers/sms';
import { PnDltWorker, PnRetryWorker, PnWorker } from '@workers/push';
import PushNotificationSvc from '@notification/domain/sendpushnotification/PushNotificationSvc';
import DocDbClient from '@docDbClient';
import NotificationRepository from '@notification/domain/NotificationRepository';
import NotificationRepoLog from '@modules/notification/database';
import SendPushNotification from '@notification/domain/sendpushnotification/SendPushNotification';
import { KafkaConsumerClient, KafkaProducerClient } from '@kafka';
import { ApnNotificationSvcImpl, FcmNotificationSvcImpl } from '@pushSvc';
import NotificationServiceImpl from '@modules/notification/services';
import modules from './modules';
import '@notification/api/email';
import '@notification/api/sms';
import '@notification/api/push';
import '@notification/api';
import '@users/api';
import '@devices/api';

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
container.bind<KvDbClient>(modules.KvDbClient).to(KvDbClient);
container.bind<UserRepository>(modules.UserRepository).to(UserRepositoryImpl);
container.bind<UserPreferencesRepo>(modules.UserPreferencesRepository).to(UserPreferencesRepoImpl);
container.bind<DeviceRepository>(modules.DeviceRepository).to(DeviceRepositoryImpl);
container.bind<NotificationRepository>(modules.NotificationRepository).to(NotificationRepoLog);
container.bind<RegisterUser>(modules.RegisterUser).to(RegisterUser);
container.bind<GetUserById>(modules.GetUserById).to(GetUserById);
container.bind<RegisterDevice>(modules.RegisterDevice).to(RegisterDevice);
container.bind<GetDeviceById>(modules.GetDeviceById).to(GetDeviceById);
container.bind<UpdateUserPrefs>(modules.UpdateUserPrefs).to(UpdateUserPrefs);
container.bind<GetUserPrefs>(modules.GetUserPrefs).to(GetUserPrefs);
container.bind<RabbitMqClient>(modules.RabbitMqClient).to(RabbitMqClient);
container.bind<QueueSvc>(modules.EmailQueue).to(EmailQueueSvcImpl);
container.bind<QueueSvc>(modules.SmsQueue).to(SmsQueueSvcImpl);
container.bind<QueueSvc>(modules.PnQueue).to(PnQueueSvcImpl);
container.bind<SendPushNotification>(modules.SendPushNotification).to(SendPushNotification);
container
  .bind<FCMPushNotificationClient>(modules.FCMPushNotificationClient)
  .to(FCMPushNotificationClient);
container
  .bind<ApnPushNotificationClient>(modules.ApnPushNotificationClient)
  .to(ApnPushNotificationClient);
container.bind<PushNotificationSvc>(modules.ApnNotificationSvc).to(ApnNotificationSvcImpl);
container.bind<PushNotificationSvc>(modules.FCMPushNotificationClient).to(FcmNotificationSvcImpl);
container.bind<Worker>(modules.EmailWorker).to(EmailWorker);
container.bind<Worker>(modules.EmailRetryWorker).to(EmailRetryWorker);
container.bind<Worker>(modules.EmailDltWorker).to(EmailDltWorker);
container.bind<Worker>(modules.SmsWorker).to(SmsWorker);
container.bind<Worker>(modules.SmsDltWorker).to(SmsDltWorker);
container.bind<Worker>(modules.SmsRetryWorker).to(SmsRetryWorker);
container.bind<Worker>(modules.PnWorker).to(PnWorker);
container.bind<Worker>(modules.PnDltWorker).to(PnDltWorker);
container.bind<Worker>(modules.PnRetryWorker).to(PnRetryWorker);
container.bind<CacheClient>(modules.CacheClient).to(CacheClient);
container.bind<KafkaProducerClient>(modules.kafkaProducerClient).to(KafkaProducerClient);
container.bind<KafkaConsumerClient>(modules.kafkaConsumerClient).to(KafkaConsumerClient);

export default container;

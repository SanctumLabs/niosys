import { makeLoggerMiddleware } from 'inversify-logger-middleware';
import { Container } from 'inversify';
import config from '@envConfig';
import {
  SendEmail,
  SendSms,
  RegisterUser,
  GetUserById,
  RegisterDevice,
  GetDeviceById,
  UpdateUserPrefs,
  GetUserPrefs,
  SendNotification,
  SendPushNotification,
  NotificationRepository,
  PushNotificationSvc,
  EmailSvc,
  SmsSvc,
  NotificationSvc,
} from '@domain';
import {
  EmailService,
  SmsService,
  EmailQueueSvcImpl,
  SmsQueueSvcImpl,
  PnQueueSvcImpl,
  NotificationServiceImpl,
  FcmNotificationSvcImpl,
  ApnNotificationSvcImpl,
} from '@services';
import { RestClient } from '@restClient';
import DatabaseClient from '@dbClient';
import { UserRepository, UserPreferencesRepo, DeviceRepository } from '@domain';
import {
  UserRepositoryImpl,
  UserPreferencesRepoImpl,
  DeviceRepositoryImpl,
  NotificationRepoImpl,
} from '@database';
import RabbitMqClient from '@rabbitMqClient';
import CacheClient from '@cacheClient';
import KvDbClient from '@kvDbClient';
import { QueueSvc } from '@core';
import { ApnPushNotificationClient, FCMPushNotificationClient } from '@pnClient';
import DocDbClient from '@docDbClient';
import { KafkaConsumerClient, KafkaProducerClient } from '@kafka';
import modules from './modules';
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
container.bind<SmsSvc>(modules.SmsSvc).to(SmsService);
container.bind<SendNotification>(modules.SendNotification).to(SendNotification);
container.bind<NotificationSvc>(modules.NotificationSvc).to(NotificationServiceImpl);
container.bind<RestClient>(modules.RestClient).to(RestClient);
container.bind<DatabaseClient>(modules.DatabaseClient).to(DatabaseClient);
container.bind<DocDbClient>(modules.DocDbClient).to(DocDbClient);
container.bind<KvDbClient>(modules.KvDbClient).to(KvDbClient);
container.bind<UserRepository>(modules.UserRepository).to(UserRepositoryImpl);
container.bind<UserPreferencesRepo>(modules.UserPreferencesRepository).to(UserPreferencesRepoImpl);
container.bind<DeviceRepository>(modules.DeviceRepository).to(DeviceRepositoryImpl);
container.bind<NotificationRepository>(modules.NotificationRepository).to(NotificationRepoImpl);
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
container.bind<CacheClient>(modules.CacheClient).to(CacheClient);
container.bind<KafkaProducerClient>(modules.kafkaProducerClient).to(KafkaProducerClient);
container.bind<KafkaConsumerClient>(modules.kafkaConsumerClient).to(KafkaConsumerClient);

export default container;

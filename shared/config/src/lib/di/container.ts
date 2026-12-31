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
  SendAndroidPushNotification,
  SendIosPushNotification,
  NotificationRepository,
} from '@domain';
import {
  EmailProducerSvcImpl,
  SmsProducerSvc,
  IosPnProducer,
  AndroidPnProducer,
  EmailService,
  SmsService,
  LogEmailSvc,
  LogSmsSvc,
  LogPushSvc,
  EmailQueueSvcImpl,
  SmsQueueSvcImpl,
  AndroidPnQueueSvc,
  IosPnQueueSvcImpl,
  FcmNotificationSvcImpl,
  ApnNotificationSvcImpl,
} from '@services';
import RestClient from '@restClient';
import PostgresDbClient from '@postgresDbClient';
import MongoDbClient from '@mongoDbClient';
import { UserRepository, UserPreferencesRepo, DeviceRepository } from '@domain';
import {
  UserRepositoryImpl,
  UserPreferencesRepoImpl,
  DeviceRepositoryImpl,
  NotificationRepoImpl,
  DatabaseRepository,
  DocumentRepository,
  UserModel,
  UserPreferenceModel,
  NotificationModel,
  DeviceModel,
} from '@database';
import RabbitMqClient from '@rabbitMqClient';
import RedisClient from '@redisClient';
import KvDbClient from '@kvDbClient';
import { QueueSvc, EmailSvc, PushNotificationSvc, SmsSvc, ProducerSvc } from '@core';
import { ApnPushNotificationClient, FCMPushNotificationClient } from '@pnClient';
import { KafkaConsumerClient, KafkaProducerClient } from '@kafka';
import modules from './modules';
import DatabaseClient from '@dbClient';

const container = new Container();

if (config.env.environment === 'development') {
  const logger = makeLoggerMiddleware();
  container.applyMiddleware(logger);
}

container.bind<SendEmail>(modules.SendEmail).to(SendEmail);
// Channel delivery: real providers only when configured (see shared/config/src/lib/env/delivery.ts)
const { delivery } = config;
container.bind<EmailSvc>(modules.EmailSvc).to(delivery.email === 'provider' ? EmailService : LogEmailSvc);
container.bind<SendSms>(modules.SendSms).to(SendSms);
container.bind<SmsSvc>(modules.SmsSvc).to(delivery.sms === 'provider' ? SmsService : LogSmsSvc);
container.bind<SendNotification>(modules.SendNotification).to(SendNotification);
container.bind<RestClient>(modules.RestClient).to(RestClient);
container.bind<DatabaseClient>(modules.PostgresDbClient).to(PostgresDbClient).inSingletonScope();
container.bind<MongoDbClient>(modules.MongoDbClient).to(MongoDbClient).inSingletonScope();
container.bind<KvDbClient>(modules.KvDbClient).to(KvDbClient).inSingletonScope();
container.bind<DatabaseRepository<UserModel>>(modules.UserDatabaseRepository).to(DatabaseRepository);
container.bind<DocumentRepository<UserPreferenceModel>>(modules.UserPrefsDatabaseRepository).to(DocumentRepository);
container.bind<DocumentRepository<NotificationModel>>(modules.NotificationDatabaseRepository).to(DocumentRepository);
container.bind<UserRepository>(modules.UserRepository).to(UserRepositoryImpl);
container.bind<UserPreferencesRepo>(modules.UserPreferencesRepository).to(UserPreferencesRepoImpl);
container.bind<DeviceRepository>(modules.DeviceRepository).to(DeviceRepositoryImpl);
container.bind<DatabaseRepository<DeviceModel>>(modules.DeviceDatabaseRepository).to(DatabaseRepository);
container.bind<NotificationRepository>(modules.NotificationRepository).to(NotificationRepoImpl);
container.bind<RegisterUser>(modules.RegisterUser).to(RegisterUser);
container.bind<GetUserById>(modules.GetUserById).to(GetUserById);
container.bind<RegisterDevice>(modules.RegisterDevice).to(RegisterDevice);
container.bind<GetDeviceById>(modules.GetDeviceById).to(GetDeviceById);
container.bind<UpdateUserPrefs>(modules.UpdateUserPrefs).to(UpdateUserPrefs);
container.bind<GetUserPrefs>(modules.GetUserPrefs).to(GetUserPrefs);
container.bind<RabbitMqClient>(modules.RabbitMqClient).to(RabbitMqClient).inSingletonScope();
container.bind<ProducerSvc>(modules.AndroidPnProducer).to(AndroidPnProducer);
container.bind<ProducerSvc>(modules.IosPnProducer).to(IosPnProducer);
container.bind<ProducerSvc>(modules.EmailProducer).to(EmailProducerSvcImpl);
container.bind<ProducerSvc>(modules.SmsProducer).to(SmsProducerSvc);
container.bind<QueueSvc>(modules.EmailQueue).to(EmailQueueSvcImpl);
container.bind<QueueSvc>(modules.SmsQueue).to(SmsQueueSvcImpl);
container.bind<QueueSvc>(modules.AndroidPnQueue).to(AndroidPnQueueSvc);
container.bind<QueueSvc>(modules.IosPnQueue).to(IosPnQueueSvcImpl);
container.bind<SendAndroidPushNotification>(modules.SendAndroidPn).to(SendAndroidPushNotification);
container.bind<SendIosPushNotification>(modules.SendIosPn).to(SendIosPushNotification);
container
  .bind<FCMPushNotificationClient>(modules.FCMPushNotificationClient)
  .to(FCMPushNotificationClient);
container
  .bind<ApnPushNotificationClient>(modules.ApnPushNotificationClient)
  .to(ApnPushNotificationClient);
container
  .bind<PushNotificationSvc>(modules.ApnNotificationSvc)
  .to(delivery.push === 'provider' ? ApnNotificationSvcImpl : LogPushSvc);
container
  .bind<PushNotificationSvc>(modules.FcmNotificationSvc)
  .to(delivery.push === 'provider' ? FcmNotificationSvcImpl : LogPushSvc);
container.bind<RedisClient>(modules.RedisClient).to(RedisClient).inSingletonScope();
container.bind<KafkaProducerClient>(modules.KafkaProducerClient).to(KafkaProducerClient).inSingletonScope();
container.bind<KafkaConsumerClient>(modules.KafkaConsumerClient).to(KafkaConsumerClient).inSingletonScope();

export default container;

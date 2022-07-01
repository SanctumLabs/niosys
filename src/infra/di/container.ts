import { makeLoggerMiddleware } from 'inversify-logger-middleware';
import { Container } from 'inversify';
import config from '@config';
import SendEmail from '@core/domain/sendemail';
import EmailSvc from '@emailSvc';
import SendSms from '@core/domain/sendsms';
import SmsSvc from '@smsSvc';
import SendPushNotification from '@core/domain/sendnotification';
import PushNotificationSvc from '@pushSvc';
import modules from './modules';
import '@restapi/email';
import '@restapi/sms';
import '@restapi/push';

const container = new Container();

if (config.env.environment === 'development') {
  const logger = makeLoggerMiddleware();
  container.applyMiddleware(logger);
}

container.bind<SendEmail>(modules.SendEmail).to(SendEmail);
container.bind<EmailSvc>(modules.EmailSvc).to(EmailSvc);
container.bind<SendSms>(modules.SendSms).to(SendSms);
container.bind<SmsSvc>(modules.SmsSvc).to(SmsSvc);
container.bind<SendPushNotification>(modules.SendPushNotification).to(SendPushNotification);
container.bind<PushNotificationSvc>(modules.PushNotificationSvc).to(PushNotificationSvc);

export default container;

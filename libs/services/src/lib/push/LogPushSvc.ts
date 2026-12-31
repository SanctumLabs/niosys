import { injectable } from 'inversify';
import logger from '@logger';
import { PushNotificationSvc } from '@core';
import { PushRequestParam } from './PushSvc.dto';

/** Default push delivery (PUSH_DELIVERY=log): logs the notification instead of calling Firebase */
@injectable()
export default class LogPushSvc implements PushNotificationSvc {
  async pushNotification({ token, title }: PushRequestParam): Promise<void> {
    logger.info(`[delivery:log] push to device token ${token} title "${title}"`);
  }
}

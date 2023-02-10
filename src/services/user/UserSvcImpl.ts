import { SendSmsRequest } from '@core/domain/notifications/sendsms/SendSms.types';
import SmsSvc from '@domain/notifications/sendsms/SmsSvc';
import { injectable } from 'inversify';

@injectable()
export default class UserServiceImpl implements UserSvc {
  sendSms(request: SendSmsRequest): Promise<void> {
    throw new Error('Method not implemented.');
  }
}

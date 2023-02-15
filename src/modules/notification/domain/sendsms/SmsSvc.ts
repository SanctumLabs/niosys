import { SendSmsRequest } from './SendSms.types';

export default interface SmsSvc {
  sendSms(e: SendSmsRequest): Promise<void>;
}

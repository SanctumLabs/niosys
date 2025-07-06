export default interface SmsService {
  sendSms(e: unknown): Promise<void>;
}

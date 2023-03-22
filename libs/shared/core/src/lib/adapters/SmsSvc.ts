export default interface SmsSvc {
  sendSms(e: unknown): Promise<void>;
}

export default interface SmsSvc {
  sendSms(e: SendSmsCommandRequest): Promise<void>;
}

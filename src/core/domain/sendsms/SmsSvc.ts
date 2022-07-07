export default interface SmsSvc {
    sendSms(phoneNumber: string, message: string): Promise<void>;
}

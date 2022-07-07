import SmsSvc from "@domain/sendsms/SmsSvc";

export default class SmsService implements SmsSvc {
    sendSms(phoneNumber: string, message: string): Promise<void> {
        throw new Error("Method not implemented.");
    }

}

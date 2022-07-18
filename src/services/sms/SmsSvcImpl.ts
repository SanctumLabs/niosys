import SmsSvc from "@domain/sendsms/SmsSvc";
import { injectable } from "inversify";

@injectable()
export default class SmsService implements SmsSvc {
    sendSms(phoneNumber: string, message: string): Promise<void> {
        throw new Error("Method not implemented.");
    }

}

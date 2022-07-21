import { SendSmsRequest } from "@core/domain/sendsms/SendSms.types";
import SmsSvc from "@domain/sendsms/SmsSvc";
import { injectable } from "inversify";

@injectable()
export default class SmsService implements SmsSvc {
    sendSms(request: SendSmsRequest): Promise<void> {
        throw new Error("Method not implemented.");
    }
}

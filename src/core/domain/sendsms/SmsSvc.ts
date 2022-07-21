import { SendSmsRequest } from "./SendSms.types";

export default interface SmsSvc {
    sendSms(request: SendSmsRequest): Promise<void>;
}

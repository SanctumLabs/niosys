import { SendEmailRequest } from "./SendEmail.types";

export default interface EmailSvc {
    sendEmail(request: SendEmailRequest): Promise<void>
}

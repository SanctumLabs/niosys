import { inject, injectable } from 'inversify'
import EmailSvc from "@domain/sendemail/EmailSvc";
import { SendEmailRequest } from '@core/domain/sendemail/SendEmail.types';

@injectable()
export default class EmailService implements EmailSvc {
    sendEmail(request: SendEmailRequest): Promise<void> {
        throw new Error("Method not implemented.");
    }
}

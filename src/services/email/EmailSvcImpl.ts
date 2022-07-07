import { inject, injectable } from 'inversify'
import EmailSvc from "@domain/sendemail/EmailSvc";

@injectable()
export default class EmailService implements EmailSvc {
    sendEmail(toEmail: string, fromEmail: string, subject: string, message: string): Promise<void> {
        throw new Error("Method not implemented.");
    }
}

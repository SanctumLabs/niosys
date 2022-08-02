import { SendEmailRequest } from './SendEmail.types';

export default interface EmailSvc {
  sendEmail(e: SendEmailRequest): Promise<void>;
}

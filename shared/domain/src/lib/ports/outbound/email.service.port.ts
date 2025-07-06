import { Email } from '../../entities';

export default interface EmailService {
  sendEmail(e: Email): Promise<void>;
}

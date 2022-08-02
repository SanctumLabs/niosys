import Result from '@utils/monad/Result';
import { EmailParticipant } from './entities';

export const validateEmailParticipant = ({
  email,
  name,
}: {
  email: string;
  name?: string;
}): Result<EmailParticipant> => EmailParticipant.create({ email, name });

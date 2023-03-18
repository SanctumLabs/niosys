import { Result } from '@utils';
import { ValueObject, Name } from '@entities';
import UserEmail from '../user/UserEmail';

type EmailParticipantProps = {
  email: string;
  name?: string;
};

export default class EmailParticipant extends ValueObject<EmailParticipantProps> {
  private constructor(props: EmailParticipantProps) {
    super(props);
  }

  public static create({ email, name }: EmailParticipantProps): Result<EmailParticipant> {
    const userEmailOrError = UserEmail.create(email);

    if (userEmailOrError.isFailure) {
      return Result.fail<EmailParticipant>(`Email address ${email} is not valid`);
    }

    if (name) {
      const nameOrError = Name.create(name);

      if (!nameOrError) {
        return Result.fail<EmailParticipant>(`Name ${name} is not valid`);
      }
    }

    return Result.ok<EmailParticipant>(new EmailParticipant({ email, name }));
  }

  get email(): string {
    return this.props.email;
  }

  get name(): string | undefined {
    return this.props.name;
  }
}

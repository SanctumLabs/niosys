import Result from '@core/utils/monad/Result';
import ValueObject from '@core/domain/entities/ValueObject';
import Name from '@core/domain/entities/Name';
import { UserEmail } from '@users/domain/entities';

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

      if (nameOrError.isFailure) {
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

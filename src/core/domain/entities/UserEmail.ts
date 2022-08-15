import Result from '@utils/monad/Result';
import ValueObject from '@core/entities/ValueObject';
import { isEmailValid } from '@utils/utils';

interface UserEmailProps {
  value: string;
}

export default class UserEmail extends ValueObject<UserEmailProps> {
  private constructor(props: UserEmailProps) {
    super(props);
  }

  public static create(email: string): Result<UserEmail> {
    if (!isEmailValid(email)) {
      return Result.fail<UserEmail>(`Email ${email} not valid`);
    } else {
      return Result.ok<UserEmail>(new UserEmail({ value: this.format(email) }));
    }
  }

  private static format(email: string): string {
    return email.trim();
  }

  get value(): string {
    return this.props.value;
  }
}

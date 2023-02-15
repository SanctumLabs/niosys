import Result from '@core/utils/monad/Result';
import ValueObject from '@core/domain/entities/ValueObject';
import { isEmailValid } from '@utils/utils';

interface UserEmailProps {
  value: string;
  isPrimary: boolean;
}

export default class UserEmail extends ValueObject<UserEmailProps> {
  private constructor(props: UserEmailProps) {
    super(props);
  }

  public static create(email: string, isPrimary = false): Result<UserEmail> {
    if (!isEmailValid(email)) {
      return Result.fail<UserEmail>(`Email ${email} not valid`);
    } else {
      return Result.ok<UserEmail>(new UserEmail({ value: this.format(email), isPrimary }));
    }
  }

  private static format(email: string): string {
    return email.trim();
  }

  get value(): string {
    return this.props.value;
  }

  get isPrimary(): boolean {
    return this.props.isPrimary;
  }

  set isPrimary(value: boolean) {
    this.props.isPrimary = value;
  }
}

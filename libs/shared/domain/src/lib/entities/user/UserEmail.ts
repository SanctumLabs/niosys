import { isEmailValid } from '@utils';
import { ValueObject } from '@entities';

type UserEmailProps = {
  value: string;
  isPrimary: boolean;
};

export default class UserEmail extends ValueObject<UserEmailProps> {
  private constructor(props: UserEmailProps) {
    super(props);
  }

  public static create(email: string, isPrimary = false): UserEmail {
    if (!isEmailValid(email)) {
      throw new Error(`Email ${email} not valid`);
    } else {
      return new UserEmail({ value: this.format(email), isPrimary });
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

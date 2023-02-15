import Result from '@core/utils/monad/Result';
import ValueObject from '@core/domain/entities/ValueObject';
import { isPhoneValid } from '@utils/utils';

interface UserPhoneProps {
  value: string;
  isPrimary: boolean;
}

export default class UserPhone extends ValueObject<UserPhoneProps> {
  private constructor(props: UserPhoneProps) {
    super(props);
  }

  private static format(phone: string): string {
    return phone.trim();
  }

  public static create(phone: string, isPrimary = false): Result<UserPhone> {
    if (!isPhoneValid(phone)) {
      return Result.fail<UserPhone>(`Phone Number ${phone} is not valid`);
    } else {
      return Result.ok<UserPhone>(new UserPhone({ value: this.format(phone), isPrimary }));
    }
  }

  get value(): string {
    return this.props.value;
  }

  get isPrimary(): boolean {
    return this.props.isPrimary;
  }
}

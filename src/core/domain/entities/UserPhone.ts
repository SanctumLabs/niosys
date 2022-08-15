import Result from '@utils/monad/Result';
import ValueObject from '@core/entities/ValueObject';
import { isPhoneValid } from '@utils/utils';

interface UserPhoneProps {
  value: string;
}

export default class UserPhone extends ValueObject<UserPhoneProps> {
  private constructor(props: UserPhoneProps) {
    super(props);
  }

  public static create(phone: string): Result<UserPhone> {
    if (!isPhoneValid(phone)) {
      return Result.fail<UserPhone>(`Phone Number ${phone} is not valid`);
    } else {
      return Result.ok<UserPhone>(new UserPhone({ value: this.format(phone) }));
    }
  }

  get value(): string {
    return this.props.value;
  }

  private static format(phone: string): string {
    return phone.trim();
  }
}

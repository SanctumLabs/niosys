import { ValueObject } from '@entities';
import { isPhoneValid } from '@utils';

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

  public static create(phone: string, isPrimary = false): UserPhone {
    if (!isPhoneValid(phone)) {
      throw new Error(`Phone Number ${phone} is not valid`);
    } else {
      return new UserPhone({ value: this.format(phone), isPrimary });
    }
  }

  get value(): string {
    return this.props.value;
  }

  get isPrimary(): boolean {
    return this.props.isPrimary;
  }
}

import Result from "@utils/monad/Result";
import ValueObject from "@core/entities/ValueObject";
import { isEmailValid } from "@utils/utils";

interface UserEmailProps {
    value: string;
}

export default class UserEmail extends ValueObject<UserEmailProps> {
      
  get value () : string {
    return this.props.value;
  }

  private constructor (props: UserEmailProps) {
    super(props);
  }

  private static format (email: string): string {
    return email.trim().toLowerCase();
  }

  public static create (email: string): Result<UserEmail> {
    if (!isEmailValid(email)) {
      return Result.fail<UserEmail>(`Email ${email} not valid`);
    } else {
      return Result.ok<UserEmail>(
        new UserEmail({ value: this.format(email) })
      );
    }
  }
}

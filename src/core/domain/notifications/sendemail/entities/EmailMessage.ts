import Result from '@utils/monad/Result';
import ValueObject from '@core/entities/ValueObject';

type EmailMessageProps = {
  value: string;
};

export default class EmailMessage extends ValueObject<EmailMessageProps> {
  // Can't use the `new` keyword from outside the scope of the class.
  private constructor(props: EmailMessageProps) {
    super(props);
  }

  public static create(message: string): Result<EmailMessage> {
    if (!message || message.length <= 2) {
      return Result.fail<EmailMessage>(
        `Email message ${message} must be greater than 2 chars and less than 100.`,
      );
    }

    return Result.ok<EmailMessage>(new EmailMessage({ value: message }));
  }

  get value(): string {
    return this.props.value;
  }
}

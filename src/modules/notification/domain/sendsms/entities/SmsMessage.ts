import Result from '@core/utils/monad/Result';
import ValueObject from '@core/domain/entities/ValueObject';

interface SmsMessageProps {
  value: string;
}

export default class SmsMessage extends ValueObject<SmsMessageProps> {
  private constructor(props: SmsMessageProps) {
    super(props);
  }

  public static create(message: string): Result<SmsMessage> {
    if (!message || message.length <= 2 || message.length > 100) {
      return Result.fail<SmsMessage>(
        `SMS message ${message} must be greater than 2 chars and less than 100`,
      );
    }
    return Result.ok<SmsMessage>(new SmsMessage({ value: message }));
  }

  get value(): string {
    return this.props.value;
  }
}

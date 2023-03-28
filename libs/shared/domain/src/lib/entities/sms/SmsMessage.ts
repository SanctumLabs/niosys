import { ValueObject } from '@entities';

interface SmsMessageProps {
  value: string;
}

export default class SmsMessage extends ValueObject<SmsMessageProps> {
  private constructor(props: SmsMessageProps) {
    super(props);
  }

  public static create(message: string): SmsMessage {
    if (!message || message.length <= 2 || message.length > 100) {
      throw new Error(`SMS message ${message} must be greater than 2 chars and less than 100`);
    }
    return new SmsMessage({ value: message });
  }

  get value(): string {
    return this.props.value;
  }
}

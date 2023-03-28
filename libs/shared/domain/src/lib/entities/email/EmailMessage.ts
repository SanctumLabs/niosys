import { ValueObject } from '@entities';

type EmailMessageProps = {
  value: string;
};

export default class EmailMessage extends ValueObject<EmailMessageProps> {
  private constructor(props: EmailMessageProps) {
    super(props);
  }

  public static create(message: string): EmailMessage {
    if (!message || message.length <= 2) {
      throw new Error(`Email message ${message} must be greater than 2 chars.`);
    }

    return new EmailMessage({ value: message });
  }

  get value(): string {
    return this.props.value;
  }
}

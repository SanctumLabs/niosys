import { ValueObject } from '@entities';

interface EmailSubjectProps {
  value: string;
}

export default class EmailSubject extends ValueObject<EmailSubjectProps> {
  private constructor(props: EmailSubjectProps) {
    super(props);
  }

  public static create(subject: string): EmailSubject {
    if (!subject) {
      throw new Error(`Email subject ${subject} must be greater than 2 chars and less than 100.`);
    } else {
      return new EmailSubject({ value: subject });
    }
  }

  get value(): string {
    return this.props.value;
  }
}

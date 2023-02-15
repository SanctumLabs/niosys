import Result from '@core/utils/monad/Result';
import ValueObject from '@core/domain/entities/ValueObject';

interface EmailSubjectProps {
  value: string;
}

export default class EmailSubject extends ValueObject<EmailSubjectProps> {
  // Can't use the `new` keyword from outside the scope of the class.
  private constructor(props: EmailSubjectProps) {
    super(props);
  }

  public static create(subject: string): Result<EmailSubject> {
    if (!subject || subject.length <= 2 || subject.length > 100) {
      return Result.fail<EmailSubject>(
        `Email subject ${subject} must be greater than 2 chars and less than 100.`,
      );
    } else {
      return Result.ok<EmailSubject>(new EmailSubject({ value: subject }));
    }
  }

  get value(): string {
    return this.props.value;
  }
}

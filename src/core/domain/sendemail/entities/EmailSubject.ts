import Result from "@utils/monad/Result";
import ValueObject from "@core/entities/ValueObject";

interface EmailSubjectProps {
    value: string
}

export default class EmailSubject extends ValueObject<EmailSubjectProps> {
    // Can't use the `new` keyword from outside the scope of the class.
    private constructor(props: EmailSubjectProps) {
        super(props);
    }
    
    get value (): string {
        return this.props.value;
    }
    
    public static create (name: string): Result<EmailSubject> {
        if (name === undefined || name === null || name.length <= 2 || name.length > 100) {
            return Result.fail<EmailSubject>('Email subject must be greater than 2 chars and less than 100.')
        } else {
            return Result.ok<EmailSubject>(new EmailSubject({ value: name }));
        }
    }
}

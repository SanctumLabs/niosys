import Result from "@utils/monad/Result";
import ValueObject from "@core/entities/ValueObject";

interface EmailMessageProps {
    value: string
}

export default class EmailMessage extends ValueObject<EmailMessageProps> {
    // Can't use the `new` keyword from outside the scope of the class.
    private constructor(props: EmailMessageProps) {
        super(props);
    }
    
    get value (): string {
        return this.props.value;
    }
    
    public static create (name: string): Result<EmailMessage> {
        if (name === undefined || name === null || name.length <= 2 || name.length > 100) {
            return Result.fail<EmailMessage>('Email message must be greater than 2 chars and less than 100.')
        } else {
            return Result.ok<EmailMessage>(new EmailMessage({ value: name }));
        }
    }
}

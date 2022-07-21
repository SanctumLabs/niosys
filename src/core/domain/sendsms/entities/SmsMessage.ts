import Result from "@utils/monad/Result";
import ValueObject from "@core/entities/ValueObject";

interface SmsMessageProps {
    value: string
}

export default class SmsMessage extends ValueObject<SmsMessageProps> {
    // Can't use the `new` keyword from outside the scope of the class.
    private constructor(props: SmsMessageProps) {
        super(props);
    }
    
    get value (): string {
        return this.props.value;
    }
    
    public static create (message: string): Result<SmsMessage> {
        if (message === undefined || message === null || message.length <= 2 || message.length > 100) {
            return Result.fail<SmsMessage>('SMS message must be greater than 2 chars and less than 100.')
        } else {
            return Result.ok<SmsMessage>(new SmsMessage({ value: message }));
        }
    }
}

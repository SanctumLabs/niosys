import Result from "@utils/monad/Result";
import ValueObject from "@core/entities/ValueObject";

interface SmsParticipantProps {
    value: string;
}

export default class SmsParticipant extends ValueObject<SmsParticipantProps> {
    
    private constructor (props: SmsParticipantProps) {
      super(props);
    }
      
    get number() : string {
        return this.props.value;
    }
    
    public static create (number: string): Result<SmsParticipant> {
        if (number === undefined || number === null) {
            return Result.fail<SmsParticipant>(`Phone number ${number} must be valid`)
        } else {
            return Result.ok<SmsParticipant>(new SmsParticipant({ value: number }));
        }
    }
}


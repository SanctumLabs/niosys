import Result from "@utils/monad/Result";
import ValueObject from "@core/entities/ValueObject";
import { UserEmail } from "@core/domain/entities";
import Name from "@core/entities/Name";

interface EmailParticipantProps {
    email: string;
    name?: string;
}

export default class EmailParticipant extends ValueObject<EmailParticipantProps> {
    
    private constructor (props: EmailParticipantProps) {
      super(props);
    }
      
    get email() : string {
        return this.props.email;
    }
  
    get name() : string | null {
        return this.props.name;
    }
    
    public static create ({ email, name }: { email: string, name?: string}): Result<EmailParticipant> {
        const userEmailOrError = UserEmail.create(email)
        
        if (userEmailOrError.isFailure) {
            return Result.fail<EmailParticipant>(`Email address ${email} is not valid`);
        }

        if (name) {
            const nameOrError = Name.create(name)

            if (nameOrError.isFailure) {
                return Result.fail<EmailParticipant>(`Name ${name} is not valid`);
            }
        }

        return Result.ok<EmailParticipant>(
            new EmailParticipant({ email: userEmailOrError.getValue().value, name })
        );
    }
}


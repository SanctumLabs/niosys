import Result from '@core/utils/monad/Result';
import ValueObject from '@core/domain/entities/ValueObject';
import { isPhoneValid } from '@utils/utils';

interface SmsParticipantProps {
  value: string;
}

export default class SmsParticipant extends ValueObject<SmsParticipantProps> {
  private constructor(props: SmsParticipantProps) {
    super(props);
  }

  public static create(number: string): Result<SmsParticipant> {
    if (!isPhoneValid(number)) {
      return Result.fail<SmsParticipant>(`Phone number ${number} must be valid`);
    }
    return Result.ok<SmsParticipant>(new SmsParticipant({ value: number }));
  }

  get number(): string {
    return this.props.value;
  }
}

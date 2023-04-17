import { ValueObject } from '@entities';
import { isPhoneValid } from '@utils';

interface SmsParticipantProps {
  value: string;
}

export default class SmsParticipant extends ValueObject<SmsParticipantProps> {
  private constructor(props: SmsParticipantProps) {
    super(props);
  }

  public static create(number: string): SmsParticipant {
    if (!isPhoneValid(number)) {
      throw new Error(`Phone number ${number} must be valid`);
    }
    return new SmsParticipant({ value: number });
  }

  get number(): string {
    return this.props.value;
  }
}

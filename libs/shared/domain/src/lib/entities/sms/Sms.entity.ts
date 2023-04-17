import { Entity, UniqueEntityId } from '@entities';
import SmsParticipant from './SmsParticipant';
import SmsMessage from './SmsMessage';

type SmsProps = {
  sender: SmsParticipant;
  recipients: SmsParticipant[];
  message: SmsMessage;
};

export default class Sms extends Entity<SmsProps> {
  private constructor(props: SmsProps, id?: UniqueEntityId) {
    super(props, id);
  }

  public static create(props: SmsProps): Sms {
    const { sender, recipients, message } = props;
    return new Sms({ sender, recipients, message });
  }

  get sender(): string {
    return this.entity.sender.number;
  }

  get recipients(): string[] {
    return this.entity.recipients.map((recipient) => recipient.number);
  }

  get message(): string {
    return this.entity.message.value;
  }
}

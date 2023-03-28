import { Entity, UniqueEntityId } from '@entities';
import SmsParticipant from './SmsParticipant';
import SmsMessage from './SmsMessage';

type SmsProps = {
  sender: SmsParticipant;
  recipient: SmsParticipant;
  message: SmsMessage;
};

export default class Sms extends Entity<SmsProps> {
  private constructor(props: SmsProps, id?: UniqueEntityId) {
    super(props, id);
  }

  public static create(props: SmsProps): Sms {
    const { sender, recipient, message } = props;
    return new Sms({ sender, recipient, message });
  }

  get sender(): string {
    return this.entity.sender.number;
  }

  get recipient(): string {
    return this.entity.recipient.number;
  }

  get message(): string {
    return this.entity.message.value;
  }
}

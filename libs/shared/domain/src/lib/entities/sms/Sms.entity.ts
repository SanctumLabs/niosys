import { Entity, UniqueEntityId } from '@entities';
import SmsParticipant from './SmsParticipant';
import SmsMessage from './SmsMessage';

type SmsProps = {
  sender: SmsParticipant;
  recipient: SmsParticipant;
  message: SmsMessage;
  createdOn?: Date;
  updatedOn?: Date;
};

export default class Sms extends Entity<SmsProps> {
  private constructor(props: SmsProps, id?: UniqueEntityId) {
    super(props, id);
  }

  public static create(props: SmsProps, id?: UniqueEntityId): Sms {
    const { sender, recipient, message, createdOn, updatedOn } = props;
    return new Sms(
      {
        sender,
        recipient,
        message,
        createdOn: createdOn || new Date(),
        updatedOn: updatedOn || new Date(),
      },
      id,
    );
  }

  get id(): string {
    return this._id.toValue();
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

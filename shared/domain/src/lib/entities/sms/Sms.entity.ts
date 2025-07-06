import { Entity, UniqueEntityId } from '@entities';
import SmsParticipant from './SmsParticipant';
import SmsMessage from './SmsMessage';
import { DeliveryStatus } from '../notification';

type SmsProps = {
  sender: SmsParticipant;
  recipient: SmsParticipant;
  message: SmsMessage;
  createdOn?: Date;
  updatedOn?: Date;
  status?: DeliveryStatus;
};

export default class Sms extends Entity<SmsProps> {
  private constructor(props: SmsProps, id?: UniqueEntityId) {
    super(props, id);
  }

  public static create(props: SmsProps, id?: UniqueEntityId): Sms {
    const { sender, recipient, message, createdOn, updatedOn, status } = props;
    return new Sms(
      {
        sender,
        recipient,
        message,
        status: status || DeliveryStatus.UNKNOWN,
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
    return this.props.sender.number;
  }

  get recipient(): string {
    return this.props.recipient.number;
  }

  get message(): string {
    return this.props.message.value;
  }

  get createdOn(): Date | undefined {
    return this.props.createdOn;
  }

  get updatedOn(): Date | undefined {
    return this.props.updatedOn;
  }

  get status(): DeliveryStatus {
    return this.props.status || DeliveryStatus.UNKNOWN;
  }
}

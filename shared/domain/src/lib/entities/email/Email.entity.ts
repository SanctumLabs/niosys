import { Entity, UniqueEntityId } from '@entities';
import EmailParticipant from './EmailParticipant';
import EmailMessage from './EmailMessage';
import EmailAttachment from './EmailAttachment';
import EmailSubject from './EmailSubject';
import { DeliveryStatus } from '../notification';

type EmailProps = {
  sender?: EmailParticipant;
  recipient: EmailParticipant;
  subject: EmailSubject;
  message: EmailMessage;
  attachments?: EmailAttachment[];
  createdOn?: Date;
  updatedOn?: Date;
  status?: DeliveryStatus;
};

export default class Email extends Entity<EmailProps> {
  private constructor(props: EmailProps, id?: UniqueEntityId) {
    super(props, id);
  }

  public static create(props: EmailProps, id?: UniqueEntityId): Email {
    const { sender, recipient, subject, message, attachments, createdOn, updatedOn, status } =
      props;

    return new Email(
      {
        sender,
        recipient,
        subject,
        message,
        attachments,
        createdOn: createdOn || new Date(),
        updatedOn,
        status: status || DeliveryStatus.UNKNOWN,
      },
      id,
    );
  }

  get id(): string {
    return this._id.toValue();
  }

  get senderName(): string | undefined {
    return this.entity.sender?.name;
  }

  get senderEmail(): string | undefined {
    return this.entity.sender?.email;
  }

  get recipientName(): string | undefined {
    return this.entity.recipient.name;
  }

  get recipientEmail(): string {
    return this.entity.recipient.email;
  }

  get subject(): string {
    return this.entity.subject.value;
  }

  get message(): string {
    return this.entity.message.value;
  }

  get attachments(): EmailAttachment[] | undefined {
    return this.entity.attachments;
  }

  get status(): DeliveryStatus {
    return this.entity.status || DeliveryStatus.UNKNOWN;
  }

  get createdOn(): Date | undefined {
    return this.entity.createdOn;
  }

  get updatedOn(): Date | undefined {
    return this.entity.updatedOn;
  }
}

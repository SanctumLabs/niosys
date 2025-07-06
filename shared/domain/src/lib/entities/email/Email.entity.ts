import { UniqueEntityId } from '@entities';
import EmailParticipant from './EmailParticipant';
import EmailMessage from './EmailMessage';
import EmailAttachment from './EmailAttachment';
import EmailSubject from './EmailSubject';
import { NotificationEntity, NotificationEntityProps } from '../notification';

type EmailProps = {
  sender?: EmailParticipant;
  cc?: EmailParticipant;
  bcc?: EmailParticipant;
  recipient: EmailParticipant;
  subject: EmailSubject;
  message: EmailMessage;
  attachments?: EmailAttachment[];
} & NotificationEntityProps;

export default class Email extends NotificationEntity {
  private constructor(props: EmailProps, id?: UniqueEntityId) {
    super(props, id);
  }

  public static override create(props: EmailProps, id?: UniqueEntityId): Email {
    const { sender, recipient, subject, message, attachments, status } = props;

    super.create(props, id);

    return new Email(
      {
        sender,
        recipient,
        subject,
        message,
        attachments,
        status: status || DeliveryStatus.UNKNOWN,
        ...props,
      },
      id,
    );
  }

  get id(): string {
    return this._id.toValue();
  }

  get senderName(): string | undefined {
    return this.props.sender?.name;
  }

  get senderEmail(): string | undefined {
    return this.props.sender?.email;
  }

  get recipientName(): string | undefined {
    return this.props.recipient.name;
  }

  get recipientEmail(): string {
    return this.props.recipient.email;
  }

  get subject(): string {
    return this.props.subject.value;
  }

  get message(): string {
    return this.props.message.value;
  }

  get attachments(): EmailAttachment[] | undefined {
    return this.props.attachments;
  }

  get status(): DeliveryStatus {
    return this.props.status || DeliveryStatus.UNKNOWN;
  }

  get createdOn(): Date | undefined {
    return this.props.createdOn;
  }

  get updatedOn(): Date | undefined {
    return this.props.updatedOn;
  }
}

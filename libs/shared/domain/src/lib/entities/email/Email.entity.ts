import { Entity, UniqueEntityId } from '@entities';
import EmailParticipant from './EmailParticipant';
import EmailMessage from './EmailMessage';
import EmailAttachment from './EmailAttachment';
import EmailSubject from './EmailSubject';

type EmailProps = {
  sender?: EmailParticipant;
  recipient: EmailParticipant;
  subject: EmailSubject;
  message: EmailMessage;
  attachments?: EmailAttachment[];
  createdOn?: Date;
  updatedOn?: Date;
};

export default class Email extends Entity<EmailProps> {
  private constructor(props: EmailProps, id?: UniqueEntityId) {
    super(props, id);
  }

  public static create(props: EmailProps, id?: UniqueEntityId): Email {
    const { sender, recipient, subject, message, attachments, createdOn, updatedOn } = props;
    return new Email(
      {
        sender,
        recipient,
        subject,
        message,
        attachments,
        createdOn: createdOn || new Date(),
        updatedOn: updatedOn || updatedOn,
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
}

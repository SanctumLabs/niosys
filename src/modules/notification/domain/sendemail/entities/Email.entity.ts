import Result from '@core/utils/monad/Result';
import Entity from '@core/domain/entities/Entity';
import UniqueEntityId from '@core/domain/entities/UniqueEntityId';
import EmailParticipant from './EmailParticipant';
import EmailMessage from './EmailMessage';
import EmailAttachment from './EmailAttachment';
import EmailSubject from './EmailSubject';

type EmailProps = {
  recipient: EmailParticipant;
  subject: EmailSubject;
  message: EmailMessage;
  attachments?: EmailAttachment[];
};

export default class Email extends Entity<EmailProps> {
  private constructor(props: EmailProps, id?: UniqueEntityId) {
    super(props, id);
  }

  public static create(props: EmailProps): Result<Email> {
    const { recipient, subject, message, attachments } = props;
    return Result.ok<Email>(new Email({ recipient, subject, message, attachments }));
  }

  get id(): string {
    return this._id.toValue();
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

import Result from '@core/utils/monad/Result';
import ValueObject from '@core/domain/entities/ValueObject';

type EmailAttachmentProps = {
  filename: string;
  content: string;
  type: string;
};

export default class EmailAttachment extends ValueObject<EmailAttachmentProps> {
  private constructor(props: EmailAttachmentProps) {
    super(props);
  }

  public static create({ filename, content, type }: EmailAttachmentProps): Result<EmailAttachment> {
    if (filename.length === 0) {
      return Result.fail<EmailAttachment>(`Email Attachment file name ${filename} is not valid`);
    }

    if (content.length === 0) {
      return Result.fail<EmailAttachment>(`Email Attachment content ${content} is not valid`);
    }

    if (type.length === 0) {
      return Result.fail<EmailAttachment>(`Email Attachment type ${type} is not valid`);
    }

    return Result.ok<EmailAttachment>(new EmailAttachment({ filename, content, type }));
  }

  get filename(): string {
    return this.props.filename;
  }

  get content(): string {
    return this.props.content;
  }

  get type(): string {
    return this.props.type;
  }
}

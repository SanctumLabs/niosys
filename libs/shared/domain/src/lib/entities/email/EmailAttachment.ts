import { ValueObject } from '@entities';

type EmailAttachmentProps = {
  filename: string;
  content: string;
  type: string;
};

export default class EmailAttachment extends ValueObject<EmailAttachmentProps> {
  private constructor(props: EmailAttachmentProps) {
    super(props);
  }

  public static create({ filename, content, type }: EmailAttachmentProps): EmailAttachment {
    if (filename.length === 0) {
      throw new Error(`Email Attachment file name ${filename} is not valid`);
    }

    if (content.length === 0) {
      throw new Error(`Email Attachment content ${content} is not valid`);
    }

    if (type.length === 0) {
      throw new Error(`Email Attachment type ${type} is not valid`);
    }

    return new EmailAttachment({ filename, content, type });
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

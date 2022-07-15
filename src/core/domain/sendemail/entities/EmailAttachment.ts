import Result from "@utils/monad/Result";
import ValueObject from "@core/entities/ValueObject";

interface EmailAttachmentProps {
    filename: string;
    content: string;
}

export default class EmailAttachment extends ValueObject<EmailAttachmentProps> {
    
    private constructor (props: EmailAttachmentProps) {
      super(props);
    }
      
    get filename() : string {
        return this.props.filename;
    }
  
    get content() : string {
        return this.props.content;
    }

    public static create ({ filename, content }: { filename: string, content: string}): Result<EmailAttachment> {
        if (filename.length === 0) {
            return Result.fail<EmailAttachment>(`Email Attachment file name ${filename} is not valid`);
        }

        if (content.length === 0) {
            return Result.fail<EmailAttachment>(`Email Attachment content ${content} is not valid`);
        }

        return Result.ok<EmailAttachment>(
            new EmailAttachment({ filename, content })
        );
    }
}


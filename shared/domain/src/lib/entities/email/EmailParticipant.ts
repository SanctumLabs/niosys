import { ValueObject, Name } from '@entities';
import { isEmailValid } from '@utils';

type EmailParticipantProps = {
  email: string;
  name?: string;
};

export default class EmailParticipant extends ValueObject<EmailParticipantProps> {
  constructor(props: EmailParticipantProps) {
    super(props);
  }

  public static create({ email, name }: EmailParticipantProps): EmailParticipant {
    if (!isEmailValid(email)) {
      throw new Error(`Email address ${email} is not valid`);
    }

    if (name) {
      try {
        const validName = Name.create(name || '');
        return new EmailParticipant({ email, name: validName.value });
      } catch (error) {
        throw new Error(`Name ${name} is not valid. ${error}`);
      }
    }
    return new EmailParticipant({ email });
  }

  get email(): string {
    return this.props.email;
  }

  get name(): string | undefined {
    return this.props.name;
  }
}

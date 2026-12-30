import { isPhoneValid } from '@utils';

type SendSmsRequestProps = {
  /** Optional: when omitted the SMS gateway uses its default sender. */
  sender?: string;
  recipient: string;
  message: string;
};

export default class SendSmsRequest {
  sender?: string;
  recipient: string;
  message: string;

  constructor(props: SendSmsRequestProps) {
    const { sender, recipient, message } = props;

    if (sender !== undefined && !isPhoneValid(sender)) {
      throw new Error(`Sender ${sender} is invalid`);
    }

    if (!isPhoneValid(recipient)) {
      throw new Error(`Recipient ${recipient} is invalid`);
    }

    if (!message) {
      throw new Error(`Message is invalid`);
    }

    this.sender = sender;
    this.recipient = recipient;
    this.message = message;
  }
}

import { isPhoneValid } from '@utils';

type SendSmsRequestProps = {
  sender: string;
  recipients: string[];
  message: string;
};

export default class SendSmsRequest {
  sender: string;
  recipients: string[];
  message: string;

  constructor(props: SendSmsRequestProps) {
    const { sender, recipients, message } = props;

    if (!isPhoneValid(sender)) {
      throw new Error(`Sender ${sender} is invalid`);
    }

    recipients.forEach((recipient) => {
      if (!isPhoneValid(recipient)) {
        throw new Error(`Recipient ${recipient} is invalid`);
      }
    });

    if (!message) {
      throw new Error(`Message is invalid`);
    }

    this.sender = sender;
    this.recipients = recipients;
    this.message = message;
  }
}

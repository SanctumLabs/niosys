type SendSmsCommandRequest = {
  sender: string;
  recipients: string[];
  message: string;
};

type SendSmsCommandResponse = {
  status: boolean;
  message: string;
};

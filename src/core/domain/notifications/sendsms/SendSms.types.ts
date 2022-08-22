export type SendSmsRequest = {
  sender: string;
  recipients: string[];
  message: string;
};

export type SendSmsResponse = {
  status: boolean;
  message: string;
};

export type SmsRequestParam = {
  /** Omitted to let ujumbe use its default sender */
  sender?: string;
  recipient: string;
  message: string;
};

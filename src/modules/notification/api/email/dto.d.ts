declare type EmailApiAttachmentDto = {
  filename: string;
  content: string;
  type: string;
};

declare type EmailApiRequestDto = {
  userId: string;
  subject: string;
  message: string;
  attachments?: EmailApiAttachmentDto[];
};

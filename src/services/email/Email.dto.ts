export type EmailParticipantDto = {
  email: string;
  name?: string;
};

export type EmailAttachmentDto = {
  filename: string;
  content: string;
};

export type EmailRequestDto = {
  attachments?: EmailAttachmentDto[];
  subject: string;
  message: string;
};

export type EmailResponseDto = {
  status: number;
  message: string;
};

export type EmailParticipantDto = {
  email: string;
  name?: string;
};

export type EmailAttachmentDto = {
  filename: string;
  content: string;
  type: string;
};

export type EmailRequestDto = {
  from: EmailParticipantDto;
  to: EmailParticipantDto[];
  attachments?: EmailAttachmentDto[];
  subject: string;
  message: string;
};

export type EmailResponseDto = {
  status: number;
  message: string;
};

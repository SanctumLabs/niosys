type EmailAttachmentParam = {
  filename: string;
  content: string;
  type: string;
};

export type EmailRequestParam = {
  from?: {
    email: string;
    name?: string;
  };
  email: string;
  name?: string;
  subject: string;
  message: string;
  attachments?: EmailAttachmentParam[] | null | undefined;
};

type EmailParticipantDto = {
  email: string;
  name?: string;
};

type EmailAttachmentDto = {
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

export type EmailParticipantDto = {
    email: string;
    name?: string;
}

export type EmailAttachmentDto = {
    filename: string;
    content: string;
}

export type EmailRequestDto = {
    from: EmailParticipantDto;
    to: EmailParticipantDto[];
    cc?: EmailParticipantDto[];
    bcc?: EmailParticipantDto[];
    attachments?: EmailAttachmentDto[];
    subject: string;
    message: string;
}

export type EmailResponseDto = {
    status: number;
    message: string;
}

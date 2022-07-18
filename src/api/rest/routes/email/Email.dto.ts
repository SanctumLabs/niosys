import Joi from '@hapi/joi';

type EmailParticipantDto = {
    email: string;
    name?: string
}

type EmailAttachmentDto = {
    filename: string;
    content: string;
}

export type EmailRequestDto = {
    from: EmailParticipantDto;
    to: EmailParticipantDto[];
    cc?: EmailParticipantDto[];
    bcc?: EmailParticipantDto[];
    subject: string;
    message: string;
    attachments?: EmailAttachmentDto[];
  };

  const emailParticipantSchema = Joi.object().keys({
    email: Joi.string().email().required(),
    name: Joi.string().optional()
  })

  const emailAttachmentSchema = Joi.object().keys({
    filename: Joi.string().required(),
    content: Joi.string().required(),
  })

  export const emailRequestSchema = Joi.object().keys({
    from: emailParticipantSchema,
    to: Joi.array().min(1).items(emailParticipantSchema),
    cc: Joi.array().optional().min(1).items(emailParticipantSchema),
    bcc: Joi.array().optional().min(1).items(emailParticipantSchema),
    subject: Joi.string().required(),
    message: Joi.string().required(),
    attachments: Joi.array().optional().min(1).items(emailAttachmentSchema)
  });
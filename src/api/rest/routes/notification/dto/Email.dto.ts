import Joi from '@hapi/joi';

type EmailAttachmentDto = {
  filename: string;
  content: string;
  type: string;
};

export type EmailRequestDto = {
  from?: {
    email: string;
    name?: string;
  };
  subject: string;
  message: string;
  attachments?: EmailAttachmentDto[];
};

const emailAttachmentSchema = Joi.object().keys({
  filename: Joi.string().required(),
  content: Joi.string().required(),
  type: Joi.string().required(),
});

export const emailRequestSchema = Joi.object().keys({
  from: Joi.object().keys({
    email: Joi.string().email().required(),
    name: Joi.string(),
  }),
  subject: Joi.string().required(),
  message: Joi.string().required(),
  attachments: Joi.array().optional().min(1).items(emailAttachmentSchema),
});

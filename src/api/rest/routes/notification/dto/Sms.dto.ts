import Joi from '@hapi/joi';

export type SmsRequestDto = {
  message: string;
};

export const smsRequestSchema = Joi.object().keys({
  message: Joi.string().required(),
});

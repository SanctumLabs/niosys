import Joi from '@hapi/joi';

export const smsRequestSchema = Joi.object().keys({
  message: Joi.string().required(),
});

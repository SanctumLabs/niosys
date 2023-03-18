import Joi from '@hapi/joi';

export const deviceRegistrationRequestSchema = Joi.object().keys({
  token: Joi.string().required(),
  type: Joi.string().required(),
  userId: Joi.string().required(),
});

import Joi from '@hapi/joi';

const userDeviceSchema = Joi.object().keys({
  token: Joi.string().required(),
  type: Joi.string().optional(),
});

export const userRegistrationRequestSchema = Joi.object().keys({
  email: Joi.string().email().required(),
  phoneNumber: Joi.string(),
  firstName: Joi.string().required(),
  middleName: Joi.string(),
  lastName: Joi.string().required(),
  devices: Joi.array().optional().min(1).items(userDeviceSchema),
});

import Joi from '@hapi/joi';

const userDeviceSchema = Joi.object().keys({
  token: Joi.string().required(),
  type: Joi.string().optional(),
});

export const userRegistrationRequestSchema = Joi.object().keys({
  userId: Joi.string().required(),
  email: Joi.string().email().required(),
  phoneNumber: Joi.string(),
  firstName: Joi.string().required(),
  middleName: Joi.string(),
  lastName: Joi.string().required(),
  devices: Joi.array().optional().min(1).items(userDeviceSchema),
});

const preference = {
  notificationType: Joi.string().required(),
  enabled: Joi.boolean().required(),
};

/**
 * Body of PUT /api/users/:id/preferences. Each address, phone number and device token must be the user's own,
 * and may appear once per channel: preferences are stored keyed by it, so it holds one notificationType.
 */
export const userPreferencesRequestSchema = Joi.object().keys({
  email: Joi.array()
    .items(Joi.object().keys({ email: Joi.string().email().required(), ...preference }))
    .unique('email')
    .required(),
  sms: Joi.array()
    .items(Joi.object().keys({ phoneNumber: Joi.string().required(), ...preference }))
    .unique('phoneNumber'),
  push: Joi.array()
    .items(Joi.object().keys({ deviceToken: Joi.string().required(), ...preference }))
    .unique('deviceToken'),
});

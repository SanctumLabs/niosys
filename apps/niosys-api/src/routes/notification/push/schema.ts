import Joi from '@hapi/joi';

export const pushNotificationSchema = Joi.object().keys({
  title: Joi.string().required(),
  message: Joi.string().required(),
});

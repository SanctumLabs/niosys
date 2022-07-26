import Joi from '@hapi/joi';

export type PushRequestDto = {
  title: string;
  message: string;
};

export const pushNotificationSchema = Joi.object().keys({
  title: Joi.string().required(),
  body: Joi.string().required(),
});

import Joi from '@hapi/joi';

export default Joi.object().keys({
  device_tokens: Joi.array().items(Joi.string().required().min(5)),
  message: Joi.object().keys({
    title: Joi.string().required(),
    body: Joi.string().required(),
  }),
});

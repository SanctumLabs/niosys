import Joi from '@hapi/joi';
import { emailRequestSchema } from './email/schema';
import { pushNotificationSchema } from './push/schema';
import { smsRequestSchema } from './sms/schema';

export default Joi.object().keys({
  userId: Joi.string().required(),
  notificationType: Joi.string().required(),
  channels: Joi.object()
    .keys({
      // userId is given at the top level of a notification request, not per channel
      email: emailRequestSchema.fork(['userId'], (schema) => schema.optional()),
      sms: smsRequestSchema,
      push: pushNotificationSchema,
    })
    .required(),
});

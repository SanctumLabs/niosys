import Joi from '@hapi/joi';
import { emailRequestSchema } from './email/schema';
import { pushNotificationSchema } from './push/schema';
import { smsRequestSchema } from './sms/schema';

export default Joi.object().keys({
  userId: Joi.string().required(),
  notificationType: Joi.string(),
  channels: Joi.object()
    .keys({
      email: emailRequestSchema,
      sms: smsRequestSchema,
      push: pushNotificationSchema,
    })
    .required(),
});

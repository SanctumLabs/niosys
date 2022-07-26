import Joi from '@hapi/joi';
import { EmailRequestDto, emailRequestSchema } from './Email.dto';
import { SmsRequestDto, smsRequestSchema } from './Sms.dto';
import { pushNotificationSchema, PushRequestDto } from './Push.dto';

export {
  EmailRequestDto,
  emailRequestSchema,
  SmsRequestDto,
  smsRequestSchema,
  pushNotificationSchema,
  PushRequestDto,
};

export type NotificationRequestDto = {
  userId: string;
  channels: {
    email: EmailRequestDto;
    sms: SmsRequestDto;
    push: PushRequestDto;
  };
};

export default Joi.object().keys({
  userId: Joi.string().required(),
  title: Joi.string().required(),
  channels: Joi.object()
    .keys({
      email: emailRequestSchema,
      sms: smsRequestSchema,
      push: pushNotificationSchema,
    })
    .required(),
});

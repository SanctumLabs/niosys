import Joi from '@hapi/joi';

export type DeviceRegistrationRequestDto = {
  userId: string;
  token: string;
  type: string;
};

export type DeviceResponseDto = {
  id: string;
  userId: string;
  token: string;
  type: string;
};

export const deviceRegistrationRequestSchema = Joi.object().keys({
  token: Joi.string().required(),
  type: Joi.string().required(),
  userId: Joi.string().required(),
});

import Joi from '@hapi/joi';

export type UserDeviceDto = {
  token: string;
  type: string;
};

export type UserRegistrationRequestDto = {
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  devices?: UserDeviceDto[];
};

export type UserResponseDto = {
  id: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  createdOn?: Date;
  updatedOn?: Date;
  devices?: UserDeviceDto[];
};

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

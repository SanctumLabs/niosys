export type UserDeviceRequest = {
  token: string;
  type: string;
};

export type RegisterUserRequest = {
  userId: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  countryCode?: string;
  deviceTokens?: UserDeviceRequest[];
};

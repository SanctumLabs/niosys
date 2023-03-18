declare type UserDeviceRequest = {
  token: string;
  type: string;
};

declare type RegisterUserRequest = {
  userId: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  countryCode?: string;
  deviceTokens?: UserDeviceRequest[];
};

declare type UserDeviceDto = {
  token: string;
  type: string;
};

declare type UserRegistrationRequestDto = {
  userId: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  devices?: UserDeviceDto[];
};

declare type UserResponseDto = {
  id: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  emails: string[];
  phoneNumbers?: string[];
  createdOn?: Date;
  updatedOn?: Date;
  devices?: UserDeviceDto[];
};

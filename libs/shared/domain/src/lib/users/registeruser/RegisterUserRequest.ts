import { isEmailValid, isPhoneValid } from '@utils';

type UserDeviceRequest = {
  token: string;
  type: string;
};

type RegisterUserRequestProps = {
  userId: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  countryCode?: string;
  deviceTokens?: UserDeviceRequest[];
};

export default class RegisterUserRequest {
  userId: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  countryCode?: string;
  deviceTokens?: UserDeviceRequest[];

  constructor(props: RegisterUserRequestProps) {
    const {
      userId,
      firstName,
      middleName,
      lastName,
      email,
      phoneNumber,
      countryCode,
      deviceTokens,
    } = props;

    if (!userId) {
      throw new Error(`User ID ${userId} is invalid`);
    }

    if (!firstName) {
      throw new Error(`First name ${firstName} is invalid`);
    }

    if (!lastName) {
      throw new Error(`Last name ${lastName} is invalid`);
    }

    if (!email || !isEmailValid(email)) {
      throw new Error(`Email ${email} is invalid`);
    }

    if (phoneNumber || phoneNumber === '') {
      if (!isPhoneValid(phoneNumber)) {
        throw new Error(`Phone number ${phoneNumber} is invalid`);
      }
    }

    this.userId = userId;
    this.firstName = firstName;
    this.lastName = lastName;
    this.email = email;
    this.middleName = middleName;
    this.email = email;
    this.phoneNumber = phoneNumber;
    this.countryCode = countryCode;
    this.deviceTokens = deviceTokens;
  }
}
